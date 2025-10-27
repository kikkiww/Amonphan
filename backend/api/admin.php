<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


use Slim\Routing\RouteCollectorProxy;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;


$checkAdmin = require_once __DIR__ . '/../api/middlewares/checkAdmin.php';


return function (RouteCollectorProxy $group) {

    // --- Login ---
    $group->post('/login', function (Request $req, Response $res) {

        $data = json_decode($req->getBody()->getContents(), true);

        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';


        if (empty($email) || empty($password)) {
            return jsonError($res, "Email and password are required", 400);
        }

        $conn = $GLOBALS['conn'];

        $stmt = $conn->prepare("SELECT * FROM admin WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();
        $admin = $result->fetch_assoc();


        if (!$admin || !isset($admin['password']) || !password_verify($password, $admin['password'])) {
            return jsonError($res, "Invalid email or password", 401);
        }

        if ($admin['status'] !== 'active') {
            return jsonError($res, "Your account is inactive", 403);
        }
        $payload = [
            "iss" => "worky",
            "iat" => time(),
            "exp" => time() + 3600,
            "data" => [
                "email" => $admin['email'],
                "status" => 'admin',
                'role' => 'admin'
            ]
        ];
        $token = JWT::encode($payload, $_ENV['JWT_SECRET'], 'HS256');

        setcookie("jwt", $token, [
            'expires' => time() + 3600,
            'path' => '/',
            'httponly' => true,
            'secure' => isset($_SERVER['HTTPS']),
            'samesite' => 'Lax'
        ]);

        return jsonSuccess($res, [
            'message' => 'Login',
            'token' => $token,
            'role' => 'admin',
            'email' => $admin['email']
        ]);
    });

    // --- Logout ---
    $group->group('', function (RouteCollectorProxy $auth) {

        $auth->post('/logout', function (Request $req, Response $res) {
            // เคลียร์ cookie jwt
            setcookie("jwt", "", time() - 3600, "/");

            return jsonSuccess($res, ["message" => "Logged out"]);
        });
    });

    // --- Auth middleware protected ---
    $group->group('', function (RouteCollectorProxy $auth) {

        // Approve or Reject work
        $auth->post('/worksheet/{id}/status', function (Request $req, Response $res, array $args) {
            $id = $args['id'];
            $body = $req->getBody()->getContents(); // รับ raw JSON
            // $data = json_decode($body, true);
            $data  = $req->getParsedBody();

            $status = trim($data['status'] ?? '');

            $admin = $req->getAttribute('admin');
            $admin_email = $admin->email;

            // $admin_email = $data['admin_email'] ?? ''; // หรือดึงจาก JWT ก็ได้

            if (!in_array($status, ['approved', 'rejected'], true)) {
                return jsonError($res, "สถานะไม่ถูกต้อง", 400);
            }

            $conn = $GLOBALS['conn'];
            // ตรวจสอบก่อน update
            $check = $conn->prepare("SELECT * FROM worksheet WHERE worksheet_id = ?");
            $check->bind_param("i", $id);
            $check->execute();
            if ($check->get_result()->num_rows == 0) {
                return jsonError($res, "ไม่พบใบงาน", 404);
            }

            $stmt = $conn->prepare("UPDATE worksheet SET status = ?, admin_email = ?, approved_at = NOW() WHERE worksheet_id = ?");
            $stmt->bind_param("ssi", $status, $admin_email, $id);
            $stmt->execute();

            return jsonSuccess($res, ["message" => "อัปเดตสถานะใบงานเรียบร้อย"]);
        })->add('checkAdmin');

        $auth->get('/profile', function (Request $req, Response $res) {
            $authHeader = $req->getHeaderLine('Authorization');
            if (!$authHeader || !preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
                $res->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "Missing or invalid token"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(401);
            }

            $jwt = $matches[1];

            try {

                $decoded = JWT::decode($jwt, new Key($_ENV['JWT_SECRET'], 'HS256'));
                $email = $decoded->data->email ?? null;

                if (!$email) {
                    $res->getBody()->write(json_encode([
                        "success" => false,
                        "message" => "Invalid token data"
                    ], JSON_UNESCAPED_UNICODE));
                    return $res->withHeader('Content-Type', 'application/json')->withStatus(401);
                }


                $conn = $GLOBALS['conn'];
                $stmt = $conn->prepare("SELECT email, firstname, lastname, status FROM admin WHERE email = ?");
                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result()->fetch_assoc();

                if (!$result) {
                    $res->getBody()->write(json_encode([
                        "success" => false,
                        "message" => "ไม่พบข้อมูลผู้ใช้"
                    ], JSON_UNESCAPED_UNICODE));
                    return $res->withHeader('Content-Type', 'application/json')->withStatus(404);
                }

                $res->getBody()->write(json_encode([
                    "success" => true,
                    "data" => $result
                ], JSON_UNESCAPED_UNICODE));

                return $res->withHeader('Content-Type', 'application/json');
            } catch (Exception $e) {
                $res->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "Token invalid: " . $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(401);
            }
        });


        $auth->get('/pending-products', function (Request $request, Response $response) {
            $conn = $GLOBALS['conn'];

            $sql = "SELECT w.worksheet_id, w.worksheet_name, w.price, w.upload_at, w.status, s.shop_name
                FROM worksheet w
                INNER JOIN shop s ON w.shop_id = s.shop_id
                   
                WHERE w.status = 'pending'
                ORDER BY w.upload_at DESC";

            $result = $conn->query($sql);

            $products = [];
            if ($result && $result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $products[] = [
                        "worksheet_id"   => $row['worksheet_id'],
                        "worksheet_name" => $row['worksheet_name'],
                        "price"          => $row['price'],
                        "upload_at"      => $row['upload_at'],
                        "status"         => $row['status'],
                        "shop_name"      => $row['shop_name'],

                    ];
                }
            }

            return jsonSuccess($response, $products);
        });

        $auth->get('/dashboard', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            try {
                // ยอดคำสั่งซื้อทั้งหมด
                $sqlTotalOrders = "SELECT COUNT(*) AS total_orders FROM orders WHERE status_id IN (1, 2,3)";
                $totalOrders = $conn->query($sqlTotalOrders)->fetch_assoc()['total_orders'] ?? 0;

                //  ร้านค้าทั้งหมด
                $sqlTotalShops = "SELECT COUNT(*) AS total_shops FROM shop";
                $totalShops = $conn->query($sqlTotalShops)->fetch_assoc()['total_shops'] ?? 0;

                //  คำสั่งซื้อระหว่างดำเนินการ (status_id = 1 หรือ 2)
                $sqlPending = "SELECT COUNT(*) AS pending_orders FROM orders WHERE status_id IN (1, 2)";
                $pendingOrders = $conn->query($sqlPending)->fetch_assoc()['pending_orders'] ?? 0;

                // คำสั่งซื้อที่เสร็จสมบูรณ์ (status_id = 3)
                $sqlCompleted = "SELECT COUNT(*) AS completed_orders FROM orders WHERE status_id = 3";
                $completedOrders = $conn->query($sqlCompleted)->fetch_assoc()['completed_orders'] ?? 0;

                //  รวมข้อมูลทั้งหมดส่งกลับ
                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "data" => [
                        "total_orders"     => (int)$totalOrders,
                        "total_shops"      => (int)$totalShops,
                        "pending_orders"   => (int)$pendingOrders,
                        "completed_orders" => (int)$completedOrders
                    ]
                ], JSON_UNESCAPED_UNICODE));

                return $res->withHeader("Content-Type", "application/json")->withStatus(200);
            } catch (Exception $e) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")->withStatus(500);
            }
        });

        $auth->get('/dashboard/chart', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $period = $_GET['period'] ?? '7d'; // ค่าเริ่มต้น: 7 วัน

            try {

                switch ($period) {
                    case '1m':
                        $interval = "INTERVAL 1 MONTH";
                        $groupBy = "%Y-%m-%d"; // รายวัน
                        break;
                    case '6m':
                        $interval = "INTERVAL 6 MONTH";
                        $groupBy = "%Y-%m"; // รายเดือน
                        break;
                    case '1y':
                        $interval = "INTERVAL 1 YEAR";
                        $groupBy = "%Y-%m"; // รายเดือน
                        break;
                    default:
                        $interval = "INTERVAL 7 DAY";
                        $groupBy = "%Y-%m-%d"; // รายวัน
                        break;
                }
                $sql = "SELECT DATE_FORMAT(order_at, '$groupBy') AS date,COUNT(order_id) AS total_orders,
                SUM(price_product) AS total_sales
            FROM orders
            WHERE order_at >= DATE_SUB(NOW(), $interval)
              AND status_id = 3
            GROUP BY DATE_FORMAT(order_at, '$groupBy')
            ORDER BY date ASC
        ";

                $result = $conn->query($sql);
                $chartData = [];

                while ($row = $result->fetch_assoc()) {
                    $chartData[] = [
                        "date" => $row['date'],
                        "total_orders" => (int)$row['total_orders'],
                        "total_sales" => (float)$row['total_sales'],
                    ];
                }

                // ✅ ส่งข้อมูล JSON
                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "data" => $chartData
                ], JSON_UNESCAPED_UNICODE));

                return $res->withHeader("Content-Type", "application/json")->withStatus(200);
            } catch (Exception $e) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => $e->getMessage()
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")->withStatus(500);
            }
        });

        $auth->get('/shop-products', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            $shop_id = $_GET['shop_id'] ?? 21;
            $stmt = $conn->prepare("SELECT w.worksheet_id, 
            w.worksheet_name,
            w.price, 
            w.status,
            w.is_active,
            w.upload_at,
            g.grade_name,
            s.subject_name,
            t.topic_name,
            w.preview_image
        FROM worksheet w
        LEFT JOIN gradelevel g ON w.grade_id = g.grade_id
        LEFT JOIN subject s ON w.subject_id = s.subject_id
        LEFT JOIN topic t ON w.topic_id = t.topic_id
        WHERE w.shop_id = ?
        ORDER BY w.upload_at DESC
     ");
            $stmt->bind_param("i", $shop_id);
            $stmt->execute();
            $result = $stmt->get_result();

            $data = [];
            while ($row = $result->fetch_assoc()) {
                $data[] = $row;
            }

            return jsonSuccess($res, $data);
        });

        $auth->post('/shop-products/update', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $data = json_decode($req->getBody()->getContents(), true);

            $worksheet_id = $data['worksheet_id'] ?? null;
            $name = $data['worksheet_name'] ?? null;
            $price = $data['price'] ?? null;
            $grade_id = $data['grade_id'] ?? null;
            $subject_id = $data['subject_id'] ?? null;
            $topic_id = $data['topic_id'] ?? null;

            if (!$worksheet_id || !$name || !$price) {
                return jsonError($res, "กรุณากรอกข้อมูลให้ครบ", 400);
            }

            $stmt = $conn->prepare("
        UPDATE worksheet
        SET worksheet_name = ?, price = ?, grade_id = ?, subject_id = ?, topic_id = ?
        WHERE worksheet_id = ?
        ");
            $stmt->bind_param("sdiiii", $name, $price, $grade_id, $subject_id, $topic_id, $worksheet_id);

            if ($stmt->execute()) {
                return jsonSuccess($res, ["message" => "อัปเดตสินค้าสำเร็จ"]);
            } else {
                return jsonError($res, "ไม่สามารถอัปเดตสินค้าได้: " . $stmt->error, 500);
            }
        });

        $auth->post('/shop-products/toggle', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $data = json_decode($req->getBody()->getContents(), true);

            $worksheet_id = $data['worksheet_id'] ?? null;
            $is_active = $data['is_active'] ?? null;

            if (!$worksheet_id || !isset($is_active)) {
                return jsonError($res, "ข้อมูลไม่ครบ", 400);
            }

            $stmt = $conn->prepare("UPDATE worksheet SET is_active = ? WHERE worksheet_id = ?");
            $stmt->bind_param("ii", $is_active, $worksheet_id);

            if ($stmt->execute()) {
                return jsonSuccess($res, [
                    "message" => $is_active ? "เปิดการขายแล้ว" : "ปิดการขายแล้ว",
                    "worksheet_id" => $worksheet_id,
                    "is_active" => $is_active
                ]);
            } else {
                return jsonError($res, "ไม่สามารถเปลี่ยนสถานะสินค้าได้", 500);
            }
        });


        //product/{id}
        $auth->get('/product/{id}', function (Request $req, Response $res, $args) {
            $worksheet_id = $args['id'];
            $conn = $GLOBALS['conn'];

            $sql = "SELECT w.worksheet_id, w.worksheet_name, w.price, w.upload_at, 
                   w.status, w.file_name, w.preview_image ,g.grade_name,su.subject_name,t.topic_name,
                   s.shop_name, m.email AS seller_email
            FROM worksheet w
            JOIN shop s ON w.shop_id = s.shop_id
            JOIN gradelevel g ON w.grade_id = g.grade_id
            JOIN subject su ON w.subject_id = su.subject_id
            JOIN topic t ON w.topic_id = t.topic_id
            JOIN member m ON s.member_email = m.email
            WHERE w.worksheet_id = ?";

            $stmt = $conn->prepare($sql);
            $stmt->bind_param("i", $worksheet_id);
            $stmt->execute();
            $result = $stmt->get_result()->fetch_assoc();

            if (!$result) {
                return jsonError($res, "ไม่พบสินค้า", 404);
            }

            return jsonSuccess($res, $result);
        });

        // Upload new worksheet
        $auth->post('/upload-worksheet', function (Request $req, Response $res) {
            $parsedBody = $req->getParsedBody();
            $uploadedFiles = $req->getUploadedFiles();
            $admin = $req->getAttribute('admin');
            $email = $admin->email ?? null;


            if ($email !== 'admin@gmail.com') {
                return jsonError($res, "คุณไม่มีสิทธิ์เพิ่มสินค้า", 403);
            }



            // ✅ ข้อมูลจาก form-data
            $worksheet_name = $parsedBody['worksheet_name'] ?? '';
            $description = $parsedBody['description'] ?? '';
            $price = $parsedBody['price'] ?? 0;
            $grade_id = $parsedBody['grade_id'] ?? null;
            $topic_id = $parsedBody['topic_id'] ?? null;
            $subject_id = $parsedBody['subject_id'] ?? null;

            // ✅ รับไฟล์
            $mainFile = $uploadedFiles['file_name'] ?? null;
            $sampleFile = $uploadedFiles['sample_files'] ?? null;

            if (
                !$worksheet_name || !$mainFile || !$sampleFile ||
                !is_numeric($price) ||
                $grade_id === null || $topic_id === null || $subject_id === null
            ) {
                return jsonError($res, "กรุณากรอกข้อมูลให้ครบถ้วนและแนบไฟล์", 400);
            }

            // ✅ ตรวจสอบ error จากไฟล์
            if ($mainFile->getError() !== UPLOAD_ERR_OK || $sampleFile->getError() !== UPLOAD_ERR_OK) {
                return jsonError($res, "เกิดข้อผิดพลาดในการอัปโหลดไฟล์", 400);
            }

            // ✅ ตรวจสอบประเภทไฟล์
            $allowedType = 'application/pdf';
            $maxSize = 10 * 1024 * 1024; // 10MB

            if ($mainFile->getClientMediaType() !== $allowedType || $mainFile->getSize() > $maxSize) {
                return jsonError($res, "ไฟล์หลักต้องเป็น PDF และมีขนาดไม่เกิน 10MB", 400);
            }

            if ($sampleFile->getClientMediaType() !== $allowedType || $sampleFile->getSize() > $maxSize) {
                return jsonError($res, "ไฟล์ตัวอย่างต้องเป็น PDF และมีขนาดไม่เกิน 10MB", 400);
            }

            // ✅ ใช้ร้าน “Worky Official” ของระบบ
            $conn = $GLOBALS['conn'];
            $shop_id = 21; // shop_id ของ Worky Official

            // ✅ เตรียมโฟลเดอร์ uploads
            $baseUploadPath = 'uploads/worksheets/';
            $uploadDir = __DIR__ . '/../public/' . $baseUploadPath;

            if (!file_exists($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }

            // ✅ อัปโหลดไฟล์จริง
            $mainFileName = uniqid() . '_' . $mainFile->getClientFilename();
            $mainFilePath = $uploadDir . $mainFileName;
            $mainFile->moveTo($mainFilePath);

            $ext = pathinfo($sampleFile->getClientFilename(), PATHINFO_EXTENSION) ?: 'pdf';
            $sampleFileName = uniqid('sample_', true) . '.' . $ext;
            $sampleFilePath = $uploadDir . $sampleFileName;
            $sampleFile->moveTo($sampleFilePath);

            // ✅ สร้าง preview ด้วย Poppler
            $previewFileName = pathinfo($sampleFileName, PATHINFO_FILENAME) . '.jpg';
            $previewFileName = $uploadDir . $previewFileName;

            try {
                $pdftoppmPath = 'C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe';
                if (!is_executable($pdftoppmPath)) {
                    return jsonError($res, "ไม่พบหรือไม่สามารถเรียกใช้ Poppler", 500);
                }

                $outputBase = $uploadDir . pathinfo($sampleFileName, PATHINFO_FILENAME);
                $cmd = "\"$pdftoppmPath\" -jpeg \"$sampleFilePath\" \"$outputBase\"";
                exec($cmd, $output, $returnCode);

                if ($returnCode !== 0) {
                    return jsonError($res, "ไม่สามารถสร้าง preview ด้วย Poppler ได้", 500);
                }

                $generatedImageWithZero = $outputBase . '-01.jpg';
                $generatedImage = $outputBase . '-1.jpg';

                if (file_exists($generatedImageWithZero)) {
                    rename($generatedImageWithZero, $generatedImage);
                } elseif (!file_exists($generatedImage)) {
                    return jsonError($res, "ไม่พบไฟล์ preview ที่สร้าง", 500);
                }

                $previewFileName = basename($generatedImage);
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาดขณะสร้าง preview: " . $e->getMessage(), 500);
            }

            // ✅ บันทึกฐานข้อมูล (สินค้าอนุมัติขายได้เลย)
            $status = 'approved';
            $stmt = $conn->prepare("INSERT INTO worksheet (worksheet_name,description, file_name, price, sample_files, preview_image, status, grade_id, topic_id, subject_id, shop_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)");
            $stmt->bind_param(
                "sssdsssiiii",
                $worksheet_name,
                $description,
                $mainFileName,
                $price,
                $sampleFileName,
                $previewFileName,
                $status,
                $grade_id,
                $topic_id,
                $subject_id,
                $shop_id
            );

            if (!$stmt->execute()) {
                return jsonError($res, "เพิ่มสินค้าไม่สำเร็จ: " . $stmt->error, 500);
            }

            // ✅ สร้าง URL สำหรับ preview
            $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost/worky/public';
            $sampleImageUrl = $baseUrl . '/' . $baseUploadPath . $previewFileName;

            return jsonSuccess($res, [
                "message" => "เพิ่มสินค้าเรียบร้อยแล้ว",
                "status" => "approved",
                "shop_id" => $shop_id,
                "worksheet_name" => $worksheet_name,
                "price" => $price,
                "sample_image_url" => $sampleImageUrl
            ]);
        });


        // Edit worksheet
        $auth->put('/work/edit/{id}', function (Request $req, Response $res, array $args) {
            $id = $args['id'];
            $data = $req->getParsedBody();
            $title = $data['title'];
            $price = $data['price'];

            $stmt = $GLOBALS['conn']->prepare("UPDATE worksheets SET title = ?, price = ? WHERE id = ?");
            $stmt->bind_param("sii", $title, $price, $id);
            $stmt->execute();

            return jsonSuccess($res, ["message" => "Worksheet updated"]);
        });

        // Grades
        $auth->post('/grade/add', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $data = json_decode($req->getBody()->getContents(), true);
            $grade_name = trim($data['grade_name'] ?? '');

            if ($grade_name === '') {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "กรุณาระบุชื่อระดับชั้น"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(400);
            }

            $stmt = $conn->prepare("INSERT INTO gradelevel (grade_name) VALUES (?)");
            $stmt->bind_param("s", $grade_name);

            if ($stmt->execute()) {
                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "message" => "เพิ่มระดับชั้นสำเร็จ"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
            } else {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "ไม่สามารถเพิ่มข้อมูลได้"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(500);
            }
        });

        $auth->post('/subject/add', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $data = json_decode($req->getBody()->getContents(), true);
            $subject_name = trim($data['subject_name'] ?? '');
            $grade_id = $data['grade_id'] ?? null;

            if ($subject_name === '' || !$grade_id) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "กรุณาระบุชื่อรายวิชาและระดับชั้น"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(400);
            }

            $stmt = $conn->prepare("INSERT INTO subject (subject_name, grade_id) VALUES (?, ?)");
            $stmt->bind_param("si", $subject_name, $grade_id);

            if ($stmt->execute()) {
                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "message" => "เพิ่มรายวิชาสำเร็จ"
                ], JSON_UNESCAPED_UNICODE));
            } else {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "ไม่สามารถเพิ่มรายวิชาได้"
                ], JSON_UNESCAPED_UNICODE));
            }

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });

        $auth->post('/topic/add', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            // ✅ อ่าน JSON จาก React
            $data = json_decode($req->getBody()->getContents(), true);

            $topic_name = trim($data['topic_name'] ?? '');
            $subject_id = isset($data['subject_id']) ? intval($data['subject_id']) : 0;
            $grade_id   = isset($data['grade_id']) ? intval($data['grade_id']) : 0;

            // ✅ ตรวจสอบค่าที่ส่งมา
            if ($topic_name === '' || $subject_id <= 0 || $grade_id <= 0) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "กรุณาระบุชื่อหัวข้อ ระดับชั้น และรายวิชา"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")
                    ->withStatus(400);
            }

            // ✅ ตรวจสอบว่า grade_id และ subject_id มีอยู่จริง
            $stmtCheck = $conn->prepare("SELECT s.subject_id 
                                                FROM subject s
                                                JOIN gradelevel g ON s.grade_id = g.grade_id
                                                WHERE s.subject_id = ? AND g.grade_id = ?
                                                ");
            $stmtCheck->bind_param("ii", $subject_id, $grade_id);
            $stmtCheck->execute();
            $result = $stmtCheck->get_result();

            if ($result->num_rows === 0) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "ไม่พบข้อมูลระดับชั้นหรือรายวิชานี้ในระบบ"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")
                    ->withStatus(400);
            }

            // ✅ เพิ่มข้อมูลหัวข้อใหม่
            $stmt = $conn->prepare("INSERT INTO topic (topic_name, subject_id, grade_id) VALUES (?, ?, ?)");
            $stmt->bind_param("sii", $topic_name, $subject_id, $grade_id);

            if ($stmt->execute()) {
                $res->getBody()->write(json_encode([
                    "status" => "success",
                    "message" => "เพิ่มหัวข้อสำเร็จ"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")
                    ->withStatus(200);
            } else {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "ไม่สามารถเพิ่มหัวข้อได้"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader("Content-Type", "application/json")
                    ->withStatus(500);
            }
        });

        // API สำหรับดึงรายการระดับชั้นทั้งหมด
        $auth->get('/grade/list', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            $sql = "SELECT grade_id, grade_name FROM gradelevel ORDER BY grade_id ASC";
            $result = $conn->query($sql);

            $grades = [];
            if ($result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $grades[] = $row;
                }
            }

            $res->getBody()->write(json_encode([
                "status" => "success",
                "message" => "ดึงข้อมูลระดับชั้นสำเร็จ",
                "data" => $grades
            ], JSON_UNESCAPED_UNICODE));

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });
        $auth->get('/subject/list', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            $sql = "SELECT subject_id,subject_name,grade_name
                    FROM subject s
                    LEFT JOIN gradelevel g ON s.grade_id = g.grade_id
                    ORDER BY s.subject_id ASC ";
            $result = $conn->query($sql);

            $grades = [];
            if ($result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $grades[] = $row;
                }
            }

            $res->getBody()->write(json_encode([
                "status" => "success",
                "message" => "ดึงข้อมูลรายวิชาสำเร็จ",
                "data" => $grades
            ], JSON_UNESCAPED_UNICODE));

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });
        $auth->get('/topic/list', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            $sql = "SELECT t.topic_id, t.topic_name,s.subject_name,g.grade_name
                    FROM topic t
                    LEFT JOIN subject s ON t.subject_id = s.subject_id
                    LEFT JOIN gradelevel g ON t.grade_id = g.grade_id
                    ORDER BY t.topic_id ASC
                    ";
            $result = $conn->query($sql);

            $grades = [];
            if ($result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $grades[] = $row;
                }
            }

            $res->getBody()->write(json_encode([
                "status" => "success",
                "message" => "ดึงข้อมูลหัวข้อสำเร็จ",
                "data" => $grades
            ], JSON_UNESCAPED_UNICODE));

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });

        $auth->get('/subject/{grade_id}', function (Request $req, Response $res, array $args) {
            $conn = $GLOBALS['conn'];
            $grade_id = (int)$args['grade_id'];

            if (!$grade_id) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "กรุณาระบุ ID ระดับชั้น"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(400);
            }

            $stmt = $conn->prepare("SELECT subject_id, subject_name FROM subject WHERE grade_id = ? ORDER BY subject_id ASC");
            $stmt->bind_param("i", $grade_id);
            $stmt->execute();
            $result = $stmt->get_result();

            $subjects = [];
            while ($row = $result->fetch_assoc()) {
                $subjects[] = $row;
            }

            $res->getBody()->write(json_encode([
                "status" => "success",
                "message" => "ดึงข้อมูลรายวิชาสำเร็จ",
                "data" => $subjects
            ], JSON_UNESCAPED_UNICODE));

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });

        $auth->get('/topic/{subject_id}', function (Request $req, Response $res, array $args) {
            $conn = $GLOBALS['conn'];
            $subject_id = (int)$args['subject_id'];

            if (!$subject_id) {
                $res->getBody()->write(json_encode([
                    "status" => "error",
                    "message" => "กรุณาระบุ ID รายวิชา"
                ], JSON_UNESCAPED_UNICODE));
                return $res->withHeader('Content-Type', 'application/json')->withStatus(400);
            }

            $stmt = $conn->prepare("SELECT topic_id, topic_name FROM topic WHERE subject_id = ? ORDER BY topic_id ASC");
            $stmt->bind_param("i", $subject_id);
            $stmt->execute();
            $result = $stmt->get_result();

            $topics = [];
            while ($row = $result->fetch_assoc()) {
                $topics[] = $row;
            }

            $res->getBody()->write(json_encode([
                "status" => "success",
                "message" => "ดึงข้อมูลหัวข้อสำเร็จ",
                "data" => $topics
            ], JSON_UNESCAPED_UNICODE));

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });

        $auth->get('/orders/pending', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $admin_shop_id = 21;

            $sql = "SELECT 
                o.order_id,
                o.order_at,
                o.member_email,
                o.price_product,
                r.slip_image,
                r.upload_at,
                r.status AS receipt_status,
                s.shop_name
            FROM orders o
            JOIN receipt r ON o.receipt_id = r.receipt_id
            JOIN shop s ON o.shop_id = s.shop_id
            WHERE o.shop_id = ? AND r.status = 'pending'
            ORDER BY r.upload_at DESC";

            $stmt = $conn->prepare($sql);
            $stmt->bind_param("i", $admin_shop_id);
            $stmt->execute();
            $orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

            return jsonSuccess($res, $orders);
        });

        $auth->get('/order/{id}', function (Request $req, Response $res, array $args) {
            $order_id = $args['id'];
            $conn = $GLOBALS['conn'];
            $admin_shop_id = 21;

            $sql = "SELECT 
                o.order_id,
                o.member_email,
                m.firstname,
                m.lastname,
                m.phone,
                s.shop_name,
                o.price_product,
                r.slip_image,
                r.upload_at,
                r.price AS paid_amount,
                oi.worksheet_id,
                w.worksheet_name,
                w.price AS worksheet_price,
                w.preview_image
            FROM orders o
            JOIN receipt r ON o.receipt_id = r.receipt_id
            JOIN order_items oi ON o.order_id = oi.order_id
            JOIN worksheet w ON oi.worksheet_id = w.worksheet_id
            JOIN member m ON o.member_email = m.email
            JOIN shop s ON o.shop_id = s.shop_id
            WHERE o.order_id = ? AND o.shop_id = ?";

            $stmt = $conn->prepare($sql);
            $stmt->bind_param("ii", $order_id, $admin_shop_id);
            $stmt->execute();
            $data = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

            if (!$data) {
                return jsonError($res, "ไม่พบคำสั่งซื้อ หรือไม่ใช่ของร้านแอดมิน", 404);
            }

            return jsonSuccess($res, $data);
        });


        // อัปเดตสถานะคำสั่งซื้อ (อนุมัติ / ปฏิเสธ)

        $auth->post('/order/{id}/status', function (Request $req, Response $res, array $args) {
            $order_id = $args['id'];
            $conn = $GLOBALS['conn'];
            $admin_shop_id = 21;

            // รับข้อมูลจาก body
            $data = json_decode($req->getBody()->getContents(), true);
            $status = $data['status'] ?? '';
            $reason = $data['reason'] ?? null;

            if (!in_array($status, ['approved', 'rejected'])) {
                return jsonError($res, "สถานะไม่ถูกต้อง (ต้องเป็น approved หรือ rejected)", 400);
            }

            // ตรวจสอบว่าคำสั่งซื้อนี้เป็นของร้าน admin จริงหรือไม่
            $check = $conn->prepare("SELECT o.member_email, s.shop_name, o.shop_id
                                            FROM orders o
                                            JOIN shop s ON o.shop_id = s.shop_id
                                            WHERE o.order_id = ?
                                    ");
            $check->bind_param("i", $order_id);
            $check->execute();
            $order = $check->get_result()->fetch_assoc();

            if (!$order) {
                return jsonError($res, "ไม่พบคำสั่งซื้อ", 404);
            }

            if ($order['shop_id'] != $admin_shop_id) {
                return jsonError($res, "คำสั่งซื้อนี้ไม่ใช่ของร้านแอดมิน", 403);
            }

            $member_email = $order['member_email'];
            $shop_name = $order['shop_name'];
            $status_id = ($status === 'approved') ? 3 : 5;

            // ถ้าปฏิเสธ
            if ($status === 'rejected') {
                $stmt = $conn->prepare("UPDATE receipt r JOIN orders o ON o.receipt_id = r.receipt_id
                                                SET r.status = ?, o.status_id = ?, o.people_cancel = 'admin', o.cancel_at = NOW()WHERE o.order_id = ? AND o.shop_id = ?
                                                ");
                $stmt->bind_param("siii", $status, $status_id, $order_id, $admin_shop_id);
                $stmt->execute();
            } else {
                // ถ้าอนุมัติ
                $stmt = $conn->prepare("UPDATE receipt r JOIN orders o ON o.receipt_id = r.receipt_id
                                                        SET r.status = ?, o.status_id = ?
                                                        WHERE o.order_id = ? AND o.shop_id = ?
                                                        ");
                $stmt->bind_param("siii", $status, $status_id, $order_id, $admin_shop_id);
                $stmt->execute();

                // สร้างสิทธิ์ดาวน์โหลด
                $q = $conn->prepare("SELECT worksheet_id FROM order_items WHERE order_id = ?");
                $q->bind_param("i", $order_id);
                $q->execute();
                $worksheets = $q->get_result()->fetch_all(MYSQLI_ASSOC);

                foreach ($worksheets as $item) {
                    $worksheet_id = $item['worksheet_id'];

                    $checkLimit = $conn->prepare("SELECT id FROM download_limit WHERE member_email = ? AND worksheet_id = ?
            ");
                    $checkLimit->bind_param("si", $member_email, $worksheet_id);
                    $checkLimit->execute();

                    if ($checkLimit->get_result()->num_rows === 0) {
                        $insert = $conn->prepare("INSERT INTO download_limit 
                    (member_email, order_id, worksheet_id, remaining_downloads, last_download_at)
                    VALUES (?, ?, ?, 5, NULL)
                ");
                        $insert->bind_param("sii", $member_email, $order_id, $worksheet_id);
                        $insert->execute();
                    } else {
                        $update = $conn->prepare("UPDATE download_limit 
                    SET remaining_downloads = 5
                    WHERE member_email = ? AND worksheet_id = ?
                ");
                        $update->bind_param("si", $member_email, $worksheet_id);
                        $update->execute();
                    }
                }
            }

            $msg = $status === 'approved'
                ? "แอดมินอนุมัติคำสั่งซื้อของร้าน Worky Official สำเร็จ"
                : "แอดมินปฏิเสธคำสั่งซื้อของร้าน Worky Official แล้ว";

            return jsonSuccess($res, ["message" => $msg]);
        });

        $auth->get('/profile/{email}', function (Request $req, Response $res, $args) {
            $email = $args['email'];
            $conn = $GLOBALS['conn'];

            $stmt = $conn->prepare("SELECT email, firstname, lastname FROM admin WHERE email = ?");
            if (!$stmt) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเตรียมคำสั่ง SQL", 500);
            }

            $stmt->bind_param("s", $email);
            if (!$stmt->execute()) {
                return jsonError($res, "เกิดข้อผิดพลาดในการดึงข้อมูล", 500);
            }

            $result = $stmt->get_result()->fetch_assoc();
            if (!$result) {
                return jsonError($res, "ไม่พบข้อมูลผู้ดูแลระบบ", 404);
            }

            return jsonSuccess($res, $result);
        });


        $auth->put('/profile/{email}', function (Request $req, Response $res, $args) {
            $email = $args['email'];
            $body = json_decode($req->getBody()->getContents(), true);

            $firstname = $body['firstname'] ?? null;
            $lastname  = $body['lastname'] ?? null;

            if (!$firstname || !$lastname) {
                return jsonError($res, "กรุณากรอกชื่อและนามสกุลให้ครบถ้วน", 400);
            }

            $conn = $GLOBALS['conn'];
            $stmt = $conn->prepare("UPDATE admin SET firstname = ?, lastname = ? WHERE email = ?");

            if (!$stmt) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเตรียมคำสั่ง SQL", 500);
            }

            $stmt->bind_param("sss", $firstname, $lastname, $email);

            if (!$stmt->execute()) {
                return jsonError($res, "เกิดข้อผิดพลาดในการอัปเดตข้อมูล", 500);
            }

            if ($stmt->affected_rows === 0) {
                return jsonError($res, "ไม่พบผู้ดูแลระบบ หรือข้อมูลเหมือนเดิม", 404);
            }

            return jsonSuccess($res, ["message" => "อัปเดตข้อมูลผู้ดูแลระบบสำเร็จ"]);
        });
        $auth->get('/my-shop', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];

            $shop_id = 21;

            $stmt = $conn->prepare("SELECT * FROM shop WHERE shop_id = ?");
            if (!$stmt) {
                return jsonError($res, "เกิดข้อผิดพลาดในการเตรียมคำสั่ง SQL", 500);
            }

            $stmt->bind_param("i", $shop_id);
            $stmt->execute();
            $result = $stmt->get_result();
            $shop = $result->fetch_assoc();

            if (!$shop) {
                return jsonError($res, "ไม่พบข้อมูลร้านของผู้ดูแลระบบ", 404);
            }

            return jsonSuccess($res, ["shop" => $shop]);
        });
        //ลบระดับชั้น รายวิชา หัวข้อ
        $auth->delete('/{type}/delete/{id}', function (Request $request, Response $response, array $args) {
            $conn = $GLOBALS['conn'];
            $type = $args['type']; // grade, subject, topic
            $id   = (int)$args['id'];

            // ตรวจสิทธิ์
            $admin = $request->getAttribute('admin');
            if (!$admin) {
                $response->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "Unauthorized: คุณไม่มีสิทธิ์ผู้ดูแลระบบ"
                ], JSON_UNESCAPED_UNICODE));
                return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
            }

            $validTables = [
                "grade"   => ["table" => "gradelevel", "key" => "grade_id"],
                "subject" => ["table" => "subject", "key" => "subject_id"],
                "topic"   => ["table" => "topic", "key" => "topic_id"]
            ];

            if (!isset($validTables[$type])) {
                $response->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "Invalid type: $type"
                ], JSON_UNESCAPED_UNICODE));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            $table = $validTables[$type]['table'];
            $key   = $validTables[$type]['key'];

            $check = $conn->prepare("SELECT * FROM $table WHERE $key = ?");
            $check->bind_param("i", $id);
            $check->execute();
            $result = $check->get_result();

            if ($result->num_rows === 0) {
                $response->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "ไม่พบข้อมูลที่ต้องการลบ"
                ], JSON_UNESCAPED_UNICODE));
                return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
            }

            $stmt = $conn->prepare("DELETE FROM $table WHERE $key = ?");
            $stmt->bind_param("i", $id);

            if ($stmt->execute()) {
                $response->getBody()->write(json_encode([
                    "success" => true,
                    "message" => "ลบข้อมูลสำเร็จ"
                ], JSON_UNESCAPED_UNICODE));
                return $response->withStatus(200)->withHeader('Content-Type', 'application/json');
            } else {
                $response->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "ไม่สามารถลบข้อมูลได้: " . $stmt->error
                ], JSON_UNESCAPED_UNICODE));
                return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
            }
        });


        $auth->put('/{type}/update/{id}', function (Request $request, Response $response, $args) {
            $conn = $GLOBALS['conn'];
            $type = $args['type'];
            $id = (int)$args['id'];
            $data = json_decode($request->getBody()->getContents(), true);

            $admin = $request->getAttribute('admin');
            if (!$admin) {
                $response->getBody()->write(json_encode([
                    "success" => false,
                    "message" => "Unauthorized: คุณไม่มีสิทธิ์ผู้ดูแลระบบ"
                ], JSON_UNESCAPED_UNICODE));
                return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
            }

            switch ($type) {
                case 'grade':
                    $stmt = $conn->prepare("UPDATE gradelevel SET grade_name = ? WHERE grade_id = ?");
                    $stmt->bind_param("si", $data['grade_name'], $id);
                    break;

                case 'subject':
                    $stmt = $conn->prepare("UPDATE subject SET subject_name = ?, grade_id = ? WHERE subject_id = ?");
                    $stmt->bind_param("sii", $data['subject_name'], $data['grade_id'], $id);
                    break;

                case 'topic':
                    $stmt = $conn->prepare("UPDATE topic SET topic_name = ?, subject_id = ?, grade_id = ? WHERE topic_id = ?");
                    $stmt->bind_param("siii", $data['topic_name'], $data['subject_id'], $data['grade_id'], $id);
                    break;

                default:
                    $response->getBody()->write(json_encode([
                        'success' => false,
                        'message' => 'Invalid type'
                    ], JSON_UNESCAPED_UNICODE));
                    return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
            }

            if ($stmt->execute()) {
                $response->getBody()->write(json_encode([
                    'success' => true,
                    'message' => 'แก้ไขข้อมูลสำเร็จ'
                ], JSON_UNESCAPED_UNICODE));
            } else {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'ไม่สามารถแก้ไขข้อมูลได้'
                ], JSON_UNESCAPED_UNICODE));
            }

            return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
        });

        //ข้อมูลร้านค้าของแอดมิน
        $auth->get('/dashboard/summary', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $admin_shop_id = 21; // รหัสร้านของแอดมิน (Worky Official)

            try {
                // ตรวจสอบสิทธิ์จาก middleware
                $admin = $req->getAttribute('admin');
                if (!$admin) {
                    return jsonError($res, "Unauthorized: ไม่พบสิทธิ์ผู้ดูแลระบบ", 401);
                }

                // ยอดขายรวมทั้งหมด (เฉพาะออเดอร์ที่สำเร็จ)
                $q1 = $conn->prepare("
            SELECT COALESCE(SUM(price_product), 0) AS total_sales
            FROM orders 
            WHERE shop_id = ? 
            AND status_id = 3
        ");
                $q1->bind_param("i", $admin_shop_id);
                $q1->execute();
                $total_sales = (float) $q1->get_result()->fetch_assoc()['total_sales'];

                //  รายได้วันนี้
                $q2 = $conn->prepare("
            SELECT COALESCE(SUM(price_product), 0) AS today_sales
            FROM orders 
            WHERE shop_id = ? 
            AND status_id = 3
            AND DATE(order_at) = CURDATE()
        ");
                $q2->bind_param("i", $admin_shop_id);
                $q2->execute();
                $today_sales = (float) $q2->get_result()->fetch_assoc()['today_sales'];

                // จำนวนคำสั่งซื้อทั้งหมดของร้านแอดมิน
                $q3 = $conn->prepare("
            SELECT COUNT(*) AS total_orders
            FROM orders 
            WHERE shop_id = ?
        ");
                $q3->bind_param("i", $admin_shop_id);
                $q3->execute();
                $total_orders = (int) $q3->get_result()->fetch_assoc()['total_orders'];

                //  จำนวนสินค้าในร้านแอดมิน
                $q4 = $conn->prepare("
            SELECT COUNT(*) AS total_products
            FROM worksheet 
            WHERE shop_id = ?
        ");
                $q4->bind_param("i", $admin_shop_id);
                $q4->execute();
                $total_products = (int) $q4->get_result()->fetch_assoc()['total_products'];

                // สรุปข้อมูลทั้งหมด
                $summary = [
                    "shop_id"        => $admin_shop_id,
                    "total_sales"    => $total_sales,
                    "today_sales"    => $today_sales,
                    "total_orders"   => $total_orders,
                    "total_products" => $total_products
                ];

                return jsonSuccess($res, $summary);
            } catch (Exception $e) {
                return jsonError($res, "เกิดข้อผิดพลาด: " . $e->getMessage(), 500);
            }
        });
        //ยอดขายย้อนหลัง
        $auth->get('/dashboard/chart-admin', function (Request $req, Response $res) {
            $conn = $GLOBALS['conn'];
            $admin_shop_id = 21;

            $period = $_GET['period'] ?? '7d';

            switch ($period) {
                case '1m': // 1 เดือน
                    $interval = "INTERVAL 1 MONTH";
                    $groupFormat = "%Y-%m-%d"; // แสดงรายวัน
                    break;
                case '6m': // 6 เดือน
                    $interval = "INTERVAL 6 MONTH";
                    $groupFormat = "%Y-%m"; // แสดงรายเดือน
                    break;
                case '1y': // 1 ปี
                    $interval = "INTERVAL 1 YEAR";
                    $groupFormat = "%Y-%m"; // แสดงรายเดือน
                    break;
                default: // 7 วัน (ค่าเริ่มต้น)
                    $interval = "INTERVAL 7 DAY";
                    $groupFormat = "%Y-%m-%d"; // รายวัน
                    break;
            }

            $sql = "SELECT DATE_FORMAT(order_at, '$groupFormat') AS date,COUNT(order_id) AS total_orders,
            COALESCE(SUM(price_product), 0) AS total_sales
            FROM orders
            WHERE shop_id = ?
            AND status_id = 3
            AND order_at >= DATE_SUB(NOW(), $interval)
            GROUP BY DATE_FORMAT(order_at, '$groupFormat')
            ORDER BY date ASC
            ";

            $stmt = $conn->prepare($sql);
            $stmt->bind_param("i", $admin_shop_id);
            $stmt->execute();
            $result = $stmt->get_result();

            $chartData = [];
            while ($row = $result->fetch_assoc()) {
                $chartData[] = [
                    "date" => $row['date'],
                    "total_orders" => (int)$row['total_orders'],
                    "total_sales" => (float)$row['total_sales']
                ];
            }

            $res->getBody()->write(json_encode([
                "success" => true,
                "period" => $period,
                "data" => $chartData
            ], JSON_UNESCAPED_UNICODE));

            return $res->withHeader('Content-Type', 'application/json')->withStatus(200);
        });
    })->add(checkAdmin(...));
};
