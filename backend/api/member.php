<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


use Slim\Routing\RouteCollectorProxy;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use chillerlan\QRCode\QROptions;
use Cloudinary\Api\Upload\UploadApi;



require_once __DIR__ . '/../api/middlewares/checkAuth.php';
require_once __DIR__ . '/../api/cloudinary_config.php';

return function (RouteCollectorProxy $group) {
    $group->group('/member', function (RouteCollectorProxy $member) {

        // เปิดร้านค้า
        $member->post('/open-shop', function (Request $req, Response $res) {
            $data = json_decode($req->getBody()->getContents(), true);

            $shop_name      = $data['shop_name'] ?? '';
            $account_number = $data['account_number'] ?? '';
            $promptpay_type = $data['promptpay_type'] ?? '';
            $account_name   = $data['account_name'] ?? '';
            $member_email   = $req->getAttribute('email');

            if (!$shop_name || !$account_number || !$promptpay_type || !$account_name || !$member_email) {
                return jsonError($res, "กรุณากรอกข้อมูลให้ครบถ้วน", 400);
            }

            $conn = $GLOBALS['conn'];

            // ตรวจสอบว่ามีร้านแล้วหรือยัง
            $stmt = $conn->prepare("SELECT * FROM shop WHERE member_email = ?");
            $stmt->bind_param("s", $member_email);
            $stmt->execute();
            if ($stmt->get_result()->num_rows > 0) {
                return jsonError($res, "คุณมีร้านอยู่แล้ว", 409);
            }

            // บันทึกร้านใหม่
            $stmt = $conn->prepare("INSERT INTO shop (shop_name, account_number, promptpay_type, account_name, member_email) 
                            VALUES (?, ?, ?, ?, ?)");
            $stmt->bind_param("sssss", $shop_name, $account_number, $promptpay_type, $account_name, $member_email);

            if ($stmt->execute()) {

                $update = $conn->prepare("UPDATE member SET seller_status = 1 WHERE email = ?");
                $update->bind_param("s", $member_email);
                $update->execute();

                return jsonSuccess($res, ["message" => "เปิดร้านสำเร็จและอัปเดตสถานะผู้ขายแล้ว"]);
            } else {
                return jsonError($res, "เกิดข้อผิดพลาดในการเปิดร้าน", 500);
            }
        })->add(new checkAuth());

        //สินค้าทั้งหมดของร้านค้า
        $member->get('/my-products', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $member_email = $req->getAttribute('email');

            if (!$member_email) {
                return jsonError($res, "ไม่พบอีเมลผู้ใช้", 400);
            }

            // หา shop_id ของ user
            $stmt = $conn->prepare("SELECT shop_id, shop_name FROM shop WHERE member_email = ?");
            $stmt->bind_param("s", $member_email);
            $stmt->execute();
            $shop = $stmt->get_result()->fetch_assoc();

            if (!$shop) {
                return jsonError($res, "คุณยังไม่มีร้านค้า", 404);
            }

            $shop_id = $shop['shop_id'];


            $stmt = $conn->prepare("SELECT w.worksheet_id,w.worksheet_name,w.price,w.file_name,w.sample_files,w.preview_image,
                                                w.upload_at,w.status,w.grade_id,w.subject_id,w.topic_id,
                                            CASE WHEN w.status = 'approved' AND w.is_active IS NULL THEN 1  -- 
                                            ELSE COALESCE(w.is_active, 0) END AS is_active
                                            FROM worksheet w
                                            WHERE w.shop_id = ?
                                            ORDER BY w.upload_at DESC
                                            ");
            $stmt->bind_param("i", $shop_id);
            $stmt->execute();
            $result = $stmt->get_result();

            $products = [];
            while ($row = $result->fetch_assoc()) {
                // ต้องแปลง is_active จาก string/integer เป็น boolean (0 หรือ 1)
                $row['is_active'] = (int)$row['is_active'];
                $products[] = $row;
            }

            return jsonSuccess($res, [
                "shop" => $shop,
                "products" => $products
            ]);
        })->add(new checkAuth());

        //แก้ไขสินค้า
        $member->post('/my-products/update', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $data = json_decode($req->getBody()->getContents(), true);

            $worksheet_id = $data['worksheet_id'] ?? null;
            $member_email = $req->getAttribute('email');
            $worksheet_name = $data['worksheet_name'] ?? null;
            $price = $data['price'] ?? null;
            $grade_id = $data['grade_id'] ?? null;
            $subject_id = $data['subject_id'] ?? null;
            $topic_id = $data['topic_id'] ?? null;

            if (!$worksheet_id || !$worksheet_name || !$price) {
                return jsonError($res, "กรุณากรอกข้อมูลให้ครบถ้วน", 400);
            }

            // ตรวจสอบว่า worksheet นี้เป็นของร้านที่ผู้ใช้นี้จริงหรือไม่
            $check = $conn->prepare("SELECT w.worksheet_id
                                            FROM worksheet w
                                            JOIN shop s ON w.shop_id = s.shop_id
                                            WHERE w.worksheet_id = ? AND s.member_email = ?
                                            ");
            $check->bind_param("is", $worksheet_id, $member_email);
            $check->execute();
            if ($check->get_result()->num_rows === 0) {
                return jsonError($res, "คุณไม่มีสิทธิ์แก้ไขสินค้านี้", 403);
            }


            $stmt = $conn->prepare("UPDATE worksheet
                                            SET worksheet_name = ?, price = ?, grade_id = ?, subject_id = ?, topic_id = ?
                                            WHERE worksheet_id = ?
                                            ");
            $stmt->bind_param("sdiiii", $worksheet_name, $price, $grade_id, $subject_id, $topic_id, $worksheet_id);
            $stmt->execute();

            return jsonSuccess($res, ["message" => "อัปเดตข้อมูลสินค้าสำเร็จ"]);
        })->add(new checkAuth());

        //จัดการสถานะสินค้า
        $member->post('/my-products/toggle', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $data = json_decode($req->getBody()->getContents(), true);

            $worksheet_id = $data['worksheet_id'] ?? null;
            $is_active = $data['is_active'] ?? null;
            $member_email = $req->getAttribute('email');

            if ($worksheet_id === null || $is_active === null) {
                return jsonError($res, "ข้อมูลไม่ครบถ้วน", 400);
            }

            // ตรวจสอบสิทธิ์ว่าเป็นสินค้าของร้านนี้จริงหรือไม่
            $check = $conn->prepare("SELECT w.worksheet_id FROM worksheet w JOIN shop s ON w.shop_id = s.shop_id
                                            WHERE w.worksheet_id = ? AND s.member_email = ?
                                    ");
            $check->bind_param("is", $worksheet_id, $member_email);
            $check->execute();
            if ($check->get_result()->num_rows === 0) {
                return jsonError($res, "คุณไม่มีสิทธิ์แก้ไขสินค้านี้", 403);
            }

            // อัปเดตสถานะการขาย
            $stmt = $conn->prepare("UPDATE worksheet SET is_active = ? WHERE worksheet_id = ?");
            $stmt->bind_param("ii", $is_active, $worksheet_id);
            $stmt->execute();

            $msg = $is_active ? "เปิดการขายสินค้าแล้ว" : "ปิดการขายสินค้าแล้ว";
            return jsonSuccess($res, ["message" => $msg]);
        })->add(new checkAuth());



        $member->get('/my-shop', function (Request $req, Response $res) {
            $queryParams = $req->getQueryParams();
            $member_email = $queryParams['member_email'] ?? '';

            if (!$member_email) {
                return jsonError($res, "กรุณาระบุอีเมลสมาชิก", 400);
            }

            $conn = $GLOBALS['conn'];
            $stmt = $conn->prepare("SELECT * FROM shop WHERE member_email = ?");
            $stmt->bind_param("s", $member_email);
            $stmt->execute();
            $result = $stmt->get_result();
            $shop = $result->fetch_assoc();

            if (!$shop) {
                return jsonError($res, "คุณยังไม่ได้เปิดร้าน", 404);
            }

            return jsonSuccess($res, ["shop" => $shop]);
        });

        $member->get('/shop/profile', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $member_email = $req->getAttribute('email');

            if (!$member_email) {
                return jsonError($res, "ไม่พบอีเมลสมาชิก", 400);
            }

            $stmt = $conn->prepare("SELECT shop_id, shop_name, shop_image
                            FROM shop 
                            WHERE member_email = ?");
            $stmt->bind_param("s", $member_email);
            $stmt->execute();
            $result = $stmt->get_result();
            $shop = $result->fetch_assoc();

            if (!$shop) {
                return jsonError($res, "คุณยังไม่ได้เปิดร้าน", 404);
            }

            return jsonSuccess($res, $shop);
        })->add(new checkAuth());

        //shop image
        $member->post('/shop/update-image', function ($req, $res) {
            $conn = $GLOBALS['conn'];
            $member_email = $req->getAttribute('email');

            // ดึง shop_id จาก email
            $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
            $stmt->bind_param("s", $member_email);
            $stmt->execute();
            $shop = $stmt->get_result()->fetch_assoc();

            if (!$shop) {
                return jsonError($res, "ไม่พบข้อมูลร้านค้าของผู้ใช้", 404);
            }

            $shop_id = $shop['shop_id'];

            //  รับไฟล์
            $uploadedFiles = $req->getUploadedFiles();
            if (empty($uploadedFiles['shop_image'])) {
                return jsonError($res, "กรุณาเลือกรูปภาพร้านก่อนอัปโหลด", 400);
            }

            $image = $uploadedFiles['shop_image'];

            //  ตรวจชนิดไฟล์
            $allowed = ['image/jpeg', 'image/png', 'image/jpg'];
            if (!in_array($image->getClientMediaType(), $allowed)) {
                return jsonError($res, "อนุญาตเฉพาะไฟล์ JPG และ PNG เท่านั้น", 400);
            }



            try {
                //  อัปโหลดไปยัง Cloudinary (แยกโฟลเดอร์แต่ละร้าน)
                $result = (new UploadApi())->upload(
                    $image->getStream()->getMetadata('uri'),
                    ['folder' => "worky/shops/$shop_id/"]
                );


                $shopImageUrl = $result['secure_url'];

                // ✅ อัปเดต URL ในฐานข้อมูล
                $update = $conn->prepare("UPDATE shop SET shop_image = ? WHERE shop_id = ?");
                $update->bind_param("si", $shopImageUrl, $shop_id);
                $update->execute();

                return jsonSuccess($res, [
                    "message" => "อัปเดตรูปร้านค้าสำเร็จ!",
                    "shop_image_url" => $shopImageUrl
                ]);
            } catch (Exception $e) {
                error_log("Upload error: " . $e->getMessage());
                return jsonError($res, "เกิดข้อผิดพลาดในการอัปโหลด: " . $e->getMessage(), 500);
            }
        })->add(new checkAuth());


        $member->put('/shop-account/{email}', function (Request $req, Response $res, $args) {
            $member_email = $args['email'];
            $body = json_decode($req->getBody()->getContents(), true);

            // ดึงค่าที่แก้ไขจาก request body
            $shop_name = $body['shop_name'] ?? null;
            $bank_name = $body['bank_name'] ?? null;
            $account_number = $body['account_number'] ?? null;
            $account_name = $body['account_name'] ?? null;

            // ตรวจสอบค่าบังคับ
            if (!$shop_name || !$bank_name || !$account_number || !$account_name) {
                return jsonError($res, "กรุณากรอกข้อมูลให้ครบถ้วน", 400);
            }

            $conn = $GLOBALS['conn'];
            $stmt = $conn->prepare("UPDATE shop SET shop_name = ?, bank_name = ?, account_number = ?, account_name = ? WHERE member_email = ?");

            if (!$stmt) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเตรียมคำสั่ง SQL", 500);
            }

            $stmt->bind_param("sssss", $shop_name, $bank_name, $account_number, $account_name, $member_email);

            if (!$stmt->execute()) {
                return jsonError($res, "เกิดข้อผิดพลาดในการอัปเดตข้อมูล", 500);
            }

            if ($stmt->affected_rows === 0) {
                return jsonError($res, "ไม่พบผู้ใช้ หรือข้อมูลเหมือนเดิม", 404);
            }

            return jsonSuccess($res, ["message" => "อัปเดตข้อมูลผู้ใช้สำเร็จ"]);
        });

        // upload-worksheet
        $member->post('/upload-worksheet', function (Request $req, Response $res) {
            $parsedBody = $req->getParsedBody();
            $uploadedFiles = $req->getUploadedFiles();
            $email = $req->getAttribute('email');

            // รับค่าจาก form-data
            $worksheet_name = $parsedBody['worksheet_name'] ?? '';
            $description = $parsedBody['description'] ?? '';
            $price = $parsedBody['price'] ?? 0;
            $grade_id = $parsedBody['grade_id'] ?? null;
            $topic_id = $parsedBody['topic_id'] ?? null;
            $subject_id = $parsedBody['subject_id'] ?? null;

            // รับไฟล์
            $mainFile = $uploadedFiles['file_name'] ?? null;
            $sampleFile = $uploadedFiles['sample_files'] ?? null;

            if (
                !$worksheet_name || !$mainFile || !$sampleFile ||
                !is_numeric($price) ||
                $grade_id === null || $topic_id === null || $subject_id === null
            ) {
                return jsonError($res, "กรุณากรอกข้อมูลให้ครบถ้วนและแนบไฟล์", 400);
            }

            if (!$email) {
                return jsonError($res, "ไม่ได้รับ email จาก token", 400);
            }

            // ตรวจสอบ error จากไฟล์
            if ($mainFile->getError() !== UPLOAD_ERR_OK || $sampleFile->getError() !== UPLOAD_ERR_OK) {
                return jsonError($res, "เกิดข้อผิดพลาดในการอัปโหลดไฟล์", 400);
            }

            // ตรวจสอบประเภทและขนาดไฟล์
            $allowedType = 'application/pdf';
            $maxSize = 10 * 1024 * 1024; // 10MB

            if ($mainFile->getClientMediaType() !== $allowedType || $mainFile->getSize() > $maxSize) {
                return jsonError($res, "ไฟล์หลักต้องเป็น PDF และมีขนาดไม่เกิน 10MB", 400);
            }

            if ($sampleFile->getClientMediaType() !== $allowedType || $sampleFile->getSize() > $maxSize) {
                return jsonError($res, "ไฟล์ตัวอย่างต้องเป็น PDF และมีขนาดไม่เกิน 10MB", 400);
            }

            // ตรวจสอบร้านค้า
            $conn = $GLOBALS['conn'];
            $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
            $stmt->bind_param("s", $email);
            $stmt->execute();
            $result = $stmt->get_result();
            $shop = $result->fetch_assoc();

            if (!$shop) {
                return jsonError($res, "ไม่พบร้านค้าสำหรับ email นี้", 404);
            }

            $shop_id = $shop['shop_id'];

            // เตรียม path
            $baseUploadPath = 'uploads/worksheets/';
            $uploadDir = __DIR__ . '/../public/' . $baseUploadPath;

            if (!file_exists($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            error_log("Upload path: $uploadDir");


            // อัปโหลด main file
            $mainFileName = uniqid() . '_' . $mainFile->getClientFilename();
            $mainFilePath = $uploadDir . $mainFileName;
            if (!is_writable($uploadDir)) {
                return jsonError($res, "Upload directory is not writable: $uploadDir", 500);
            }

            $mainFile->moveTo($mainFilePath);

            // อัปโหลด sample file
            $ext = pathinfo($sampleFile->getClientFilename(), PATHINFO_EXTENSION) ?: 'pdf';
            $sampleFileName = uniqid('sample_', true) . '.' . $ext;
            $sampleFilePath = $uploadDir . $sampleFileName;
            $sampleFile->moveTo($sampleFilePath);


            // สร้าง preview จาก sample ด้วย Poppler
            $previewFileName = pathinfo($sampleFileName, PATHINFO_FILENAME) . '.jpg';
            $previewFileName = $uploadDir . $previewFileName;

            try {
                $pdftoppmPath = 'C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe';

                if (!is_executable($pdftoppmPath)) {
                    return jsonError($res, "ไม่พบหรือไม่สามารถเรียกใช้โปรแกรม pdftoppm", 500);
                }

                $outputBase = $uploadDir . pathinfo($sampleFileName, PATHINFO_FILENAME);
                $cmd = "\"$pdftoppmPath\" -jpeg  \"$sampleFilePath\" \"$outputBase\"";
                exec($cmd, $output, $returnCode);


                if ($returnCode !== 0) {
                    return jsonError($res, "ไม่สามารถสร้าง preview ด้วย Poppler ได้", 500);
                }

                // แก้ชื่อจาก -01.jpg → -1.jpg
                $generatedImageWithZero = $outputBase . '-01.jpg';
                $generatedImage = $outputBase . '-1.jpg';

                if (file_exists($generatedImageWithZero)) {
                    rename($generatedImageWithZero, $generatedImage);
                } elseif (!file_exists($generatedImage)) {
                    return jsonError($res, "ไม่พบไฟล์ preview ที่สร้าง", 500);
                }

                // อัปเดตชื่อและ path สำหรับบันทึกหรือใช้ต่อ
                $previewFileName = basename($generatedImage);
                $previewFilePath = $generatedImage;
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาดขณะใช้ Poppler: " . $e->getMessage(), 500);
            }

            // save DB
            $status = 'pending';
            $stmt = $conn->prepare("INSERT INTO worksheet (worksheet_name, description, file_name, price, sample_files, preview_image, status, grade_id, topic_id, shop_id, subject_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("sssdsssiiii", $worksheet_name, $description, $mainFileName, $price, $sampleFileName, $previewFileName, $status, $grade_id, $topic_id, $shop_id, $subject_id);

            $stmt->execute();

            // สร้าง URL สำหรับ sample preview
            $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost/worky/public';
            $sampleImageUrl = $baseUrl . '/' . $baseUploadPath . $previewFileName;


            return jsonSuccess($res, [
                'worksheet_name' => $worksheet_name,
                'file_name' => $mainFileName,
                'sample_image_url' => $sampleImageUrl,
                'price' => $price,
                'grade_id' => $grade_id,
                'topic_id' => $topic_id,
                'subject_id' => $subject_id
            ]);
        })->add(new checkAuth());
        // $member->post('/upload-worksheet', function (Request $req, Response $res) {
        //     $parsedBody = $req->getParsedBody();
        //     $uploadedFiles = $req->getUploadedFiles();
        //     $email = $req->getAttribute('email');

        //     // ✅ รับค่าจาก form-data
        //     $worksheet_name = $parsedBody['worksheet_name'] ?? '';
        //     $description = $parsedBody['description'] ?? ''; // ✅ เพิ่มคำอธิบาย
        //     $price = $parsedBody['price'] ?? 0;
        //     $grade_id = $parsedBody['grade_id'] ?? null;
        //     $topic_id = $parsedBody['topic_id'] ?? null;
        //     $subject_id = $parsedBody['subject_id'] ?? null;

        //     // ✅ รับไฟล์
        //     $mainFile = $uploadedFiles['file_name'] ?? null;
        //     $sampleFile = $uploadedFiles['sample_files'] ?? null;

        //     if (
        //         !$worksheet_name || !$mainFile || !$sampleFile ||
        //         !is_numeric($price) ||
        //         $grade_id === null || $topic_id === null || $subject_id === null
        //     ) {
        //         return jsonError($res, "กรุณากรอกข้อมูลให้ครบถ้วนและแนบไฟล์", 400);
        //     }

        //     if (!$email) {
        //         return jsonError($res, "ไม่ได้รับ email จาก token", 400);
        //     }

        //     // ✅ ตรวจสอบ error จากไฟล์
        //     if ($mainFile->getError() !== UPLOAD_ERR_OK || $sampleFile->getError() !== UPLOAD_ERR_OK) {
        //         return jsonError($res, "เกิดข้อผิดพลาดในการอัปโหลดไฟล์", 400);
        //     }

        //     // ✅ ตรวจสอบประเภทและขนาดไฟล์
        //     $allowedType = 'application/pdf';
        //     $maxSize = 10 * 1024 * 1024; // 10MB

        //     if ($mainFile->getClientMediaType() !== $allowedType || $mainFile->getSize() > $maxSize) {
        //         return jsonError($res, "ไฟล์หลักต้องเป็น PDF และมีขนาดไม่เกิน 10MB", 400);
        //     }

        //     if ($sampleFile->getClientMediaType() !== $allowedType || $sampleFile->getSize() > $maxSize) {
        //         return jsonError($res, "ไฟล์ตัวอย่างต้องเป็น PDF และมีขนาดไม่เกิน 10MB", 400);
        //     }

        //     // ✅ ตรวจสอบร้านค้า
        //     $conn = $GLOBALS['conn'];
        //     $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
        //     $stmt->bind_param("s", $email);
        //     $stmt->execute();
        //     $shop = $stmt->get_result()->fetch_assoc();

        //     if (!$shop) {
        //         return jsonError($res, "ไม่พบร้านค้าสำหรับ email นี้", 404);
        //     }

        //     $shop_id = $shop['shop_id'];

        //     // ✅ เตรียม path สำหรับไฟล์
        //     $baseUploadPath = 'uploads/worksheets/';
        //     $uploadDir = __DIR__ . '/../public/' . $baseUploadPath;

        //     if (!file_exists($uploadDir)) {
        //         mkdir($uploadDir, 0777, true);
        //     }

        //     // ✅ อัปโหลดไฟล์หลัก
        //     $mainFileName = uniqid() . '_' . $mainFile->getClientFilename();
        //     $mainFile->moveTo($uploadDir . $mainFileName);

        //     // ✅ อัปโหลดไฟล์ตัวอย่าง
        //     $ext = pathinfo($sampleFile->getClientFilename(), PATHINFO_EXTENSION) ?: 'pdf';
        //     $sampleFileName = uniqid('sample_', true) . '.' . $ext;
        //     $sampleFile->moveTo($uploadDir . $sampleFileName);

        //     // ✅ สร้างภาพ preview
        //     $pdftoppmPath = 'C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe';
        //     $outputBase = $uploadDir . pathinfo($sampleFileName, PATHINFO_FILENAME);
        //     $cmd = "\"$pdftoppmPath\" -jpeg \"$uploadDir$sampleFileName\" \"$outputBase\"";
        //     exec($cmd, $output, $returnCode);

        //     if ($returnCode !== 0) {
        //         return jsonError($res, "ไม่สามารถสร้าง preview ด้วย Poppler ได้", 500);
        //     }

        //     $generatedImage = $outputBase . '-1.jpg';
        //     if (!file_exists($generatedImage)) {
        //         $generatedImageZero = $outputBase . '-01.jpg';
        //         if (file_exists($generatedImageZero)) {
        //             rename($generatedImageZero, $generatedImage);
        //         } else {
        //             return jsonError($res, "ไม่พบไฟล์ preview ที่สร้าง", 500);
        //         }
        //     }

        //     $previewFileName = basename($generatedImage);

        //     // ✅ บันทึกลงฐานข้อมูล (เพิ่ม description)
        //     $status = 'pending';
        //     $stmt = $conn->prepare("INSERT INTO worksheet (worksheet_name, description, file_name, price, sample_files, preview_image, status, grade_id, topic_id, shop_id, subject_id) 
        // VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        //     $stmt->bind_param(
        //         "sss d sss iiii",
        //         $worksheet_name,
        //         $description,
        //         $mainFileName,
        //         $price,
        //         $sampleFileName,
        //         $previewFileName,
        //         $status,
        //         $grade_id,
        //         $topic_id,
        //         $shop_id,
        //         $subject_id
        //     );
        //     $stmt->execute();

        //     // ✅ สร้าง URL สำหรับ preview
        //     $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost/worky/public';
        //     $sampleImageUrl = $baseUrl . '/' . $baseUploadPath . $previewFileName;

        //     return jsonSuccess($res, [
        //         'worksheet_name' => $worksheet_name,
        //         'description' => $description,
        //         'price' => $price,
        //         'grade_id' => $grade_id,
        //         'topic_id' => $topic_id,
        //         'subject_id' => $subject_id,
        //         'sample_image_url' => $sampleImageUrl
        //     ]);
        // })->add(new checkAuth());



        // เพิ่มสินค้าในรถเข็น
        $member->post('/cart/add', function (Request $req, Response $res) {
            try {
                $member_email = $req->getAttribute("email");
                if (!$member_email) {
                    return jsonError($res, "ไม่พบ email จาก token");
                }

                $data = $req->getParsedBody();
                error_log("BODY: " . print_r($data, true));

                $worksheet_id = $data['worksheet_id'] ?? null;

                if (!$worksheet_id) {
                    return jsonError($res->withStatus(400), "กรุณาระบุ worksheet_id");
                }

                $conn = $GLOBALS['conn'];

                // ตรวจสอบว่าซ้ำหรือไม่
                $checkStmt = $conn->prepare("SELECT * FROM cart WHERE member_email = ? AND worksheet_id = ?");
                $checkStmt->bind_param("si", $member_email, $worksheet_id);
                $checkStmt->execute();
                $result = $checkStmt->get_result();

                if ($result->num_rows > 0) {
                    return jsonSuccess($res, ["message" => "มีในรถเข็นแล้วอยู่แล้ว"]);
                }

                // เพิ่มใน cart
                $stmt = $conn->prepare("INSERT INTO cart (member_email, worksheet_id) VALUES (?, ?)");
                $stmt->bind_param("si", $member_email, $worksheet_id);
                $stmt->execute();

                return jsonSuccess($res, ["message" => "เพิ่มในรถเข็นแล้ว"]);
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเพิ่มรายการโปรด: " . $e->getMessage());
            }
        })->add(new checkAuth);

        // get cart
        $member->get('/cart', function (Request $req, Response $res) {
            try {
                $member_email = $req->getAttribute("email");

                $conn = $GLOBALS['conn'];
                $stmt = $conn->prepare("SELECT c.cart_id,c.worksheet_id, w.worksheet_name, w.price, w.preview_image, s.shop_name
            FROM cart c
            JOIN worksheet w ON c.worksheet_id = w.worksheet_id
            JOIN shop s ON w.shop_id = s.shop_id
            WHERE c.member_email = ?
        ");
                $stmt->bind_param("s", $member_email);
                $stmt->execute();
                $result = $stmt->get_result();

                $cart = [];
                while ($row = $result->fetch_assoc()) {
                    $img = $row['preview_image'];

                    // ตรวจสอบว่าเป็น JSON array หรือไม่
                    $decoded = json_decode($img, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $row['preview_image'] = $decoded;
                    } else {
                        $row['preview_image'] = [$img];
                    }

                    $cart[] = $row;
                }

                return jsonSuccess($res, ['cart' => $cart]);
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาด: " . $e->getMessage());
            }
        })->add(new checkAuth);

        // cart Buy now 
        $member->post('/cart/buynow', function (Request $req, Response $res) {
            try {
                $conn = $GLOBALS['conn'];
                $data = $req->getParsedBody();

                if (!isset($data['worksheet_id'])) {
                    return jsonError($res, "กรุณาส่ง worksheet_id");
                }

                $worksheet_id = $data['worksheet_id'];

                // ดึงข้อมูลสินค้าเดียวจาก worksheet + shop
                $stmt = $conn->prepare("SELECT w.worksheet_id, w.worksheet_name, w.price, w.preview_image, s.shop_name
                                                FROM worksheet w
                                                JOIN shop s ON w.shop_id = s.shop_id
                                                WHERE w.worksheet_id = ?
                                                                        ");
                $stmt->bind_param("i", $worksheet_id);
                $stmt->execute();
                $result = $stmt->get_result();

                if ($row = $result->fetch_assoc()) {
                    $img = $row['preview_image'];

                    // ตรวจสอบว่าเป็น JSON array หรือไม่
                    $decoded = json_decode($img, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $row['preview_image'] = $decoded;
                    } else {
                        $row['preview_image'] = [$img];
                    }

                    return jsonSuccess($res, ['cart' => [$row], 'mode' => 'buy-now']);
                } else {
                    return jsonError($res, "ไม่พบสินค้า");
                }
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาด: " . $e->getMessage());
            }
        })->add(new checkAuth);

        // remove cart
        $member->delete('/cart/{id}', function (Request $req, Response $res, array $args) {
            try {
                $member_email = $req->getAttribute("email"); // ดึง email จาก token
                $worksheet_id = $args['id']; // ดึง id จาก URL

                if (!$member_email || !$worksheet_id) {
                    return jsonError($res, "ไม่พบข้อมูลที่ต้องการลบ");
                }

                $conn = $GLOBALS['conn'];

                // เตรียม statement สำหรับลบ
                $stmt = $conn->prepare("DELETE FROM cart WHERE member_email = ? AND worksheet_id = ?");
                $stmt->bind_param("si", $member_email, $worksheet_id);
                $stmt->execute();

                if ($stmt->affected_rows > 0) {
                    return jsonSuccess($res, ["message" => "ลบจากรถเข็น"]);
                } else {
                    return jsonError($res, "ไม่พบรายการที่ต้องการลบ");
                }
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาดในการลบ: " . $e->getMessage());
            }
        })->add(new checkAuth);


        // เพิ่มรายการโปรด
        $member->post('/favorite/add', function (Request $req, Response $res) {
            try {
                $email = $req->getAttribute("email");
                if (!$email) {
                    return jsonError($res, "ไม่พบ email จาก token");
                }

                $data = $req->getParsedBody();
                error_log("BODY: " . print_r($data, true));

                $worksheet_id = $data['worksheet_id'] ?? null;

                if (!$worksheet_id) {
                    return jsonError($res->withStatus(400), "กรุณาระบุ worksheet_id");
                }

                $conn = $GLOBALS['conn'];

                // ตรวจสอบว่าซ้ำหรือไม่
                $checkStmt = $conn->prepare("SELECT * FROM favorites WHERE email = ? AND worksheet_id = ?");
                $checkStmt->bind_param("si", $email, $worksheet_id);
                $checkStmt->execute();
                $result = $checkStmt->get_result();

                if ($result->num_rows > 0) {
                    return jsonSuccess($res, ["message" => "มีในรายการโปรดอยู่แล้ว"]);
                }

                // เพิ่มใน favorites
                $stmt = $conn->prepare("INSERT INTO favorites (email, worksheet_id) VALUES (?, ?)");
                $stmt->bind_param("si", $email, $worksheet_id);
                $stmt->execute();

                return jsonSuccess($res, ["message" => "เพิ่มในรายการโปรดแล้ว"]);
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเพิ่มรายการโปรด: " . $e->getMessage());
            }
        })->add(new checkAuth);

        // get favorites
        $member->get('/favorite', function (Request $req, Response $res) {
            try {
                $email = $req->getAttribute("email");

                $conn = $GLOBALS['conn'];
                $stmt = $conn->prepare("SELECT f.worksheet_id, w.worksheet_name, w.price, w.preview_image, s.shop_name
            FROM favorites f
            JOIN worksheet w ON f.worksheet_id = w.worksheet_id
            JOIN shop s ON w.shop_id = s.shop_id
            WHERE f.email = ?
        ");
                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result();

                $favorites = [];
                while ($row = $result->fetch_assoc()) {
                    $img = $row['preview_image'];

                    // ตรวจสอบว่าเป็น JSON array หรือไม่
                    $decoded = json_decode($img, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $row['preview_image'] = $decoded;
                    } else {
                        $row['preview_image'] = $img; // เป็นชื่อไฟล์เดียว
                    }

                    $favorites[] = $row;
                }

                return jsonSuccess($res, ['favorites' => $favorites]);
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาด: " . $e->getMessage());
            }
        })->add(new checkAuth);

        // remove favorite
        $member->delete('/favorite/{id}', function (Request $req, Response $res, array $args) {
            try {
                $email = $req->getAttribute("email");
                $worksheet_id = $args['id'];

                if (!$email || !$worksheet_id) {
                    return jsonError($res, "ไม่พบข้อมูลที่ต้องการลบ");
                }

                $conn = $GLOBALS['conn'];

                // เตรียม statement สำหรับลบ
                $stmt = $conn->prepare("DELETE FROM favorites WHERE email = ? AND worksheet_id = ?");
                $stmt->bind_param("si", $email, $worksheet_id);
                $stmt->execute();

                if ($stmt->affected_rows > 0) {
                    return jsonSuccess($res, ["message" => "ลบรายการโปรดสำเร็จ"]);
                } else {
                    return jsonError($res, "ไม่พบรายการโปรดที่ต้องการลบ");
                }
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาดในการลบ: " . $e->getMessage());
            }
        })->add(new checkAuth);


        // ดูบัญชีตัวเอง
        $member->get('/profile/{email}', function (Request $req, Response $res, $args) {
            $email = $args['email'];
            $conn = $GLOBALS['conn'];

            $stmt = $conn->prepare("SELECT email, firstname, lastname,  nickname, phone ,profile_image FROM member WHERE email = ?");
            if (!$stmt) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเตรียมคำสั่ง SQL", 500);
            }

            $stmt->bind_param("s", $email);

            if (!$stmt->execute()) {
                return jsonError($res, "เกิดข้อผิดพลาดในการดึงข้อมูล", 500);
            }

            $result = $stmt->get_result()->fetch_assoc();

            if (!$result) {
                return jsonError($res, "ไม่พบข้อมูลผู้ใช้", 404);
            }


            return jsonSuccess($res, $result);
        });


        // แก้ไขบัญชี
        $member->put('/profile/{email}', function (Request $req, Response $res, $args) {
            $email = $args['email'];
            $body = $req->getParsedBody();
            $body = json_decode($req->getBody()->getContents(), true);

            // ดึงค่าที่แก้ไขจาก request body
            $firstname = $body['firstname'] ?? null;
            $lastname = $body['lastname'] ?? null;
            $nickname = $body['nickname'] ?? null;
            $phone = $body['phone'] ?? null;

            // ตรวจสอบค่าบังคับ
            if (!$firstname || !$lastname || !$nickname) {
                return jsonError($res, "กรุณากรอกชื่อ นามสกุล และชื่อเล่นให้ครบถ้วน", 400);
            }

            $conn = $GLOBALS['conn'];
            $stmt = $conn->prepare("UPDATE member SET firstname = ?, lastname = ?, nickname = ?, phone = ? WHERE email = ?");

            if (!$stmt) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเตรียมคำสั่ง SQL", 500);
            }

            $stmt->bind_param("sssss", $firstname, $lastname, $nickname, $phone, $email);

            if (!$stmt->execute()) {
                return jsonError($res, "เกิดข้อผิดพลาดในการอัปเดตข้อมูล", 500);
            }

            if ($stmt->affected_rows === 0) {
                return jsonError($res, "ไม่พบผู้ใช้ หรือข้อมูลเหมือนเดิม", 404);
            }

            return jsonSuccess($res, ["message" => "อัปเดตข้อมูลผู้ใช้สำเร็จ"]);
        });

        // profile image
        $member->post('/update-profile-image', function ($req, $res) {


            $conn = $GLOBALS['conn'];
            $email = $req->getAttribute('email'); // จาก token (middleware checkAuth)
            $uploadedFiles = $req->getUploadedFiles();

            if (empty($uploadedFiles['profile_image'])) {
                return jsonError($res, "กรุณาเลือกรูปภาพก่อนอัปโหลด", 400);
            }

            $file = $uploadedFiles['profile_image'];
            if ($file->getError() !== UPLOAD_ERR_OK) {
                return jsonError($res, "อัปโหลดล้มเหลว", 400);
            }

            // ✅ อัปโหลดขึ้น Cloudinary
            $upload = new UploadApi();
            $result = $upload->upload($file->getStream(), [
                'folder' => 'worky/profiles',  // เก็บในโฟลเดอร์ profiles
                'use_filename' => true,
                'unique_filename' => true,
                'resource_type' => 'image'
            ]);

            $imageUrl = $result['secure_url'];

            // ✅ อัปเดต URL ลงฐานข้อมูล
            $stmt = $conn->prepare("UPDATE member SET profile_image = ? WHERE email = ?");
            $stmt->bind_param("ss", $imageUrl, $email);
            $stmt->execute();

            return jsonSuccess($res, [
                "message" => "อัปเดตรูปโปรไฟล์สำเร็จ",
                "image_url" => $imageUrl
            ]);
        })->add(new checkAuth());


        $member->get('/orders/history/{email}', function (Request $req, Response $res, $args) {
            $conn = $GLOBALS['conn'];
            $email = $args['email'];

            try {
                $sql = "SELECT o.order_id, o.order_at, o.price_product AS total, o.status_id,
                       s.shop_id, s.shop_name, i.worksheet_id,
                       w.worksheet_name, w.price AS worksheet_price, w.preview_image
                FROM orders o
                JOIN shop s ON o.shop_id = s.shop_id
                JOIN order_items i ON o.order_id = i.order_id
                JOIN worksheet w ON i.worksheet_id = w.worksheet_id
                WHERE o.member_email = ? AND o.status_id = 3
                ORDER BY o.order_at DESC";

                $stmt = $conn->prepare($sql);
                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result();

                $orders = [];
                while ($row = $result->fetch_assoc()) {
                    $orderId = $row['order_id'];
                    if (!isset($orders[$orderId])) {
                        $orders[$orderId] = [
                            "order_id"   => $row['order_id'],
                            "order_at"   => $row['order_at'],
                            "total"      => $row['total'],
                            "status_id"  => (int)$row['status_id'],
                            "shop"       => [
                                "shop_id"   => $row['shop_id'],
                                "shop_name" => $row['shop_name'],
                            ],
                            "items"      => [],
                        ];
                    }

                    $orders[$orderId]["items"][] = [
                        "worksheet_id"   => $row['worksheet_id'],
                        "worksheet_name" => $row['worksheet_name'],
                        "worksheet_price" => $row['worksheet_price'],
                        "preview_image"  => $row['preview_image']
                    ];
                }

                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "orders" => array_values($orders)
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json');
            } catch (Exception $e) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(500);
            }
        })->add(new checkAuth);
        //อัปโหลดสลิป
        $member->post('/upload-slip', function (Request $request, Response $response) {
            $conn = $GLOBALS['conn'];

            try {
                $parsedBody = $request->getParsedBody();
                $uploadedFiles = $request->getUploadedFiles();

                $order_id = $parsedBody['order_id'] ?? null;
                $price = $parsedBody['price'] ?? null;

                if (!$order_id || !isset($uploadedFiles['slip_image']) || !$price) {
                    $response->getBody()->write(json_encode([
                        "error" => "กรุณาระบุ order_id, จำนวนเงินที่โอน และแนบไฟล์ slip"
                    ], JSON_UNESCAPED_UNICODE));
                    return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
                }

                $slip_image = $uploadedFiles['slip_image'];

                if ($slip_image->getError() === UPLOAD_ERR_OK) {

                    $uploadDir = __DIR__ . '/../public/uploads/slips';
                    if (!is_dir($uploadDir)) {
                        mkdir($uploadDir, 0777, true);
                    }

                    $ext = pathinfo($slip_image->getClientFilename(), PATHINFO_EXTENSION);
                    $filename = uniqid("slip_") . "." . $ext;


                    $slip_image->moveTo($uploadDir . DIRECTORY_SEPARATOR . $filename);


                    $stmt = $conn->prepare("INSERT INTO receipt (order_id, price, slip_image, status, upload_at, admin_email)
                        VALUES (?, ?, ?, 'pending', NOW(), NULL)");
                    $stmt->bind_param("ids", $order_id, $price, $filename);


                    if ($stmt->execute()) {
                        $receipt_id = $conn->insert_id;

                        $stmt2 = $conn->prepare("UPDATE orders SET status_id = 2, receipt_id = ? WHERE order_id = ?");
                        $stmt2->bind_param("ii", $receipt_id, $order_id);

                        $stmt2->execute();

                        $response->getBody()->write(json_encode([
                            "success" => true,
                            "message" => "อัปโหลดสลิปเรียบร้อย รอการตรวจสอบ",
                            "order_id" => $order_id,
                            "receipt_id" => $receipt_id,
                            "slip_image" => $filename,
                            "price" => $price
                        ], JSON_UNESCAPED_UNICODE));
                        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
                    } else {
                        throw new Exception("ไม่สามารถบันทึกสลิปลงฐานข้อมูลได้");
                    }
                }

                $response->getBody()->write(json_encode([
                    "error" => "อัปโหลดสลิปไม่สำเร็จ"
                ], JSON_UNESCAPED_UNICODE));
                return $response->withHeader('Content-Type', 'application/json')->withStatus(500);
            } catch (Exception $e) {
                $response->getBody()->write(json_encode([
                    "error" => $e->getMessage(),
                    "mysql_error" => $conn->error
                ], JSON_UNESCAPED_UNICODE));
                return $response->withHeader('Content-Type', 'application/json')->withStatus(500);
            }
        });

        $member->get('/orders/{email}', function (Request $request, Response $response, $args) {
            $conn = $GLOBALS['conn'];
            $email = $args['email'];

            try {
                $sql = "SELECT o.order_id,o.order_at,o.price_product AS total,o.status_id,s.shop_id,s.shop_name,i.worksheet_id,
                w.worksheet_name,  w.price AS worksheet_price,w.preview_image,s.account_number,s.promptpay_type
            FROM orders o
            JOIN shop s ON o.shop_id = s.shop_id
            JOIN order_items i ON o.order_id = i.order_id
            JOIN worksheet w ON i.worksheet_id = w.worksheet_id
            WHERE o.member_email = ?
            ORDER BY o.order_at DESC
        ";

                $stmt = $conn->prepare($sql);
                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result();

                $orders = [];
                while ($row = $result->fetch_assoc()) {
                    $orderId = $row['order_id'];
                    if (!isset($orders[$orderId])) {
                        $orders[$orderId] = [
                            "order_id"   => $row['order_id'],
                            "order_at"   => $row['order_at'],
                            "total"      => $row['total'],
                            "status_id"  => (int)$row['status_id'],
                            "promptpay_id" => $row['account_number'],
                            "promptpay_type" => $row['promptpay_type'],
                            "preview_image"  => $row['preview_image'],
                            "shop"       => [
                                "shop_id"   => $row['shop_id'],
                                "shop_name" => $row['shop_name'],
                            ],
                            "items"      => [],
                        ];
                    }

                    $orders[$orderId]["items"][] = [
                        "worksheet_id"   => $row['worksheet_id'],
                        "worksheet_name" => $row['worksheet_name'],
                        "worksheet_price" => $row['worksheet_price'],
                        "preview_image"  => $row['preview_image']
                    ];
                }

                $response->getBody()->write(json_encode([
                    "status" => "success",
                    "orders" => array_values($orders)
                ], JSON_UNESCAPED_UNICODE));
                return $response->withHeader('Content-Type', 'application/json');
            } catch (Exception $e) {
                $response->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $response->withHeader('Content-Type', 'application/json')->withStatus(500);
            }
        })->add(new checkAuth);


        // ดาวน์โหลดใบงานที่ซื้อ (จำกัด 5 ครั้ง)
        $member->get('/download/{worksheet_id}/{email}', function (Request $req, Response $res, $args) {
            $conn = $GLOBALS['conn'];
            $worksheet_id = $args['worksheet_id'];
            $email = $args['email'];

            try {
                // ✅ ตรวจสอบว่าผู้ใช้ซื้อสินค้านี้สำเร็จหรือยัง
                $sqlCheck = "SELECT o.order_id, w.file_name
            FROM orders o
            JOIN order_items i ON o.order_id = i.order_id
            JOIN worksheet w ON i.worksheet_id = w.worksheet_id
            WHERE o.member_email = ? 
              AND i.worksheet_id = ? 
              AND o.status_id = 3
            LIMIT 1";
                $stmt = $conn->prepare($sqlCheck);
                $stmt->bind_param("si", $email, $worksheet_id);
                $stmt->execute();
                $result = $stmt->get_result();

                if ($result->num_rows === 0) {
                    $res->getBody()->write(json_encode([
                        "status" => "error",
                        "message" => "คุณยังไม่ได้ซื้อสินค้านี้ หรือยังไม่ชำระเงินสำเร็จ"
                    ], JSON_UNESCAPED_UNICODE));
                    return $res->withHeader("Content-Type", "application/json")->withStatus(403);
                }

                $row = $result->fetch_assoc();
                $order_id = $row['order_id'];
                $file_name = $row['file_name'];

                // ✅ ตรวจสอบว่าไฟล์จริงมีอยู่หรือไม่
                $filePath = __DIR__ . "/../public/uploads/worksheets/" . $file_name;
                if (!file_exists($filePath)) {
                    $res->getBody()->write(json_encode([
                        "status" => "error",
                        "message" => "ไม่พบไฟล์ในระบบ"
                    ], JSON_UNESCAPED_UNICODE));
                    return $res->withHeader("Content-Type", "application/json")->withStatus(404);
                }

                // ✅ ตรวจสอบสิทธิ์ดาวน์โหลดในตาราง download_limit
                $sqlLimit = "SELECT id, remaining_downloads 
                            FROM download_limit 
                            WHERE order_id = ? AND worksheet_id = ? AND member_email = ?";
                $stmt = $conn->prepare($sqlLimit);
                $stmt->bind_param("iis", $order_id, $worksheet_id, $email);
                $stmt->execute();
                $limitRes = $stmt->get_result();

                $remaining = 5;

                if ($limitRes->num_rows === 0) {
                    //  ยังไม่เคยดาวน์โหลด -> สร้าง record ใหม่ เหลือ 4 ครั้ง (เพราะนับครั้งนี้แล้ว)
                    $insert = $conn->prepare("INSERT INTO download_limit (order_id, worksheet_id, member_email, remaining_downloads, last_download_at)
                VALUES (?, ?, ?, 4, NOW())");
                    $insert->bind_param("iis", $order_id, $worksheet_id, $email);
                    $insert->execute();
                    $remaining = 4;
                } else {
                    $limit = $limitRes->fetch_assoc();
                    if ($limit['remaining_downloads'] <= 0) {
                        $res->getBody()->write(json_encode([
                            "status" => "error",
                            "message" => "คุณได้ดาวน์โหลดครบ 5 ครั้งแล้ว"
                        ], JSON_UNESCAPED_UNICODE));
                        return $res->withHeader("Content-Type", "application/json")->withStatus(403);
                    }


                    $update = $conn->prepare("UPDATE download_limit 
                SET remaining_downloads = remaining_downloads - 1, 
                    last_download_at = NOW() 
                WHERE id = ?");
                    $update->bind_param("i", $limit['id']);
                    $update->execute();

                    $remaining = $limit['remaining_downloads'] - 1; // คำนวณค่าที่เหลือหลังอัปเดต
                }


                $stream = new \Slim\Psr7\Stream(fopen($filePath, 'rb'));
                return $res
                    ->withBody($stream)
                    ->withHeader('Content-Type', 'application/octet-stream')
                    ->withHeader('Content-Disposition', 'attachment; filename="' . basename($file_name) . '"')
                    ->withHeader('X-Remaining-Downloads', $remaining)
                    ->withStatus(200);
            } catch (Exception $e) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")->withStatus(500);
            }
        })->add(new checkAuth);

        $member->get('/download-info/{worksheet_id}/{email}', function (Request $req, Response $res, $args) {
            $conn = $GLOBALS['conn'];
            $worksheet_id = $args['worksheet_id'];
            $email = $args['email'];

            try {
                $sql = "SELECT remaining_downloads 
                FROM download_limit 
                WHERE worksheet_id = ? AND member_email = ?";
                $stmt = $conn->prepare($sql);
                $stmt->bind_param("is", $worksheet_id, $email);
                $stmt->execute();
                $result = $stmt->get_result();

                if ($result->num_rows > 0) {
                    $row = $result->fetch_assoc();
                    $remaining = $row['remaining_downloads'];
                } else {
                    $remaining = 5;
                }

                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "remaining_downloads" => $remaining
                ], JSON_UNESCAPED_UNICODE));

                return $res->withHeader("Content-Type", "application/json")->withStatus(200);
            } catch (Exception $e) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")->withStatus(500);
            }
        })->add(new checkAuth);
    });
};
