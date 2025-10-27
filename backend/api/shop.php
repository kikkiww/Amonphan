<?php

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Routing\RouteCollectorProxy;

require_once __DIR__ . '/../api/middlewares/checkAuth.php';

$app->group('/api/shop', function (RouteCollectorProxy $shop) {

    // 1. ดึงคำสั่งซื้อที่รอการตรวจสอบ
    $shop->get('/orders/pending', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];
        $member_email = $req->getAttribute('email');

        if (!$member_email) {
            return jsonError($res, "ไม่พบข้อมูลผู้ใช้หรือ token ไม่ถูกต้อง", 401);
        }

        //  ดึง shop_id ของสมาชิกที่เปิดร้าน
        $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
        $stmt->bind_param("s", $member_email);
        $stmt->execute();
        $shopData = $stmt->get_result()->fetch_assoc();

        if (!$shopData) {
            return jsonError($res, "คุณยังไม่มีร้านค้า", 403);
        }

        $shop_id = $shopData['shop_id'];

        //  ดึงคำสั่งซื้อที่รอตรวจสอบ
        $sql = "SELECT o.order_id,o.order_at, o.member_email, o.price_product, 
                   r.slip_image, r.upload_at, r.status AS receipt_status
            FROM orders o
            JOIN receipt r ON o.receipt_id = r.receipt_id
            WHERE o.shop_id = ? AND r.status = 'pending'
            ORDER BY r.upload_at DESC";

        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $shop_id);
        $stmt->execute();
        $orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

        return jsonSuccess($res, $orders);
    });



    // ดูรายละเอียดคำสั่งซื้อ
    $shop->get('/order/{id}', function (Request $req, Response $res, array $args) {
        $order_id = $args['id'];
        $conn = $GLOBALS['conn'];

        $sql = "SELECT 
            o.order_id,
            o.member_email,
            m.firstname,
            m.lastname,
            m.phone,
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
        WHERE o.order_id = ?";


        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $order_id);
        $stmt->execute();
        $data = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

        if (!$data) {
            return jsonError($res, "ไม่พบคำสั่งซื้อ", 404);
        }

        return jsonSuccess($res, $data);
    });


    $shop->post('/order/{id}/status', function (Request $req, Response $res, array $args) {
        $order_id = $args['id'];
        $conn = $GLOBALS['conn'];

        // รับค่าจาก body
        $data = json_decode($req->getBody()->getContents(), true);
        $status = $data['status'] ?? '';
        $reason = $data['reason'] ?? null; // optional เหตุผลการปฏิเสธ

        // ตรวจสอบสถานะ
        if (!in_array($status, ['approved', 'rejected'])) {
            return jsonError($res, "สถานะไม่ถูกต้อง (ต้องเป็น approved หรือ rejected)", 400);
        }

        // ดึงข้อมูล order + shop
        $check = $conn->prepare("SELECT o.member_email, s.shop_name
                             FROM orders o
                             JOIN shop s ON o.shop_id = s.shop_id
                             WHERE o.order_id = ?");
        $check->bind_param("i", $order_id);
        $check->execute();
        $order = $check->get_result()->fetch_assoc();

        if (!$order) {
            return jsonError($res, "ไม่พบคำสั่งซื้อ", 404);
        }

        $member_email = $order['member_email'];
        $shop_name = $order['shop_name'];

        // กำหนดค่า status_id
        $status_id = ($status === 'approved') ? 3 : 5;


        if ($status === 'rejected') {

            $stmt = $conn->prepare("
            UPDATE receipt r 
            JOIN orders o ON o.receipt_id = r.receipt_id
            SET r.status = ?, 
                o.status_id = ?, 
                o.people_cancel = 'shop', 
                o.cancel_at = NOW()
            WHERE o.order_id = ?
        ");
            $stmt->bind_param("sii", $status, $status_id,   $order_id);
            $stmt->execute();
        } else {
            // ✅ ถ้าอนุมัติ
            $stmt = $conn->prepare("
            UPDATE receipt r 
            JOIN orders o ON o.receipt_id = r.receipt_id
            SET r.status = ?, o.status_id = ?
            WHERE o.order_id = ?
        ");
            $stmt->bind_param("sii", $status, $status_id, $order_id);
            $stmt->execute();

            // สร้างสิทธิ์ดาวน์โหลด
            $q = $conn->prepare("SELECT worksheet_id FROM order_items WHERE order_id = ?");
            $q->bind_param("i", $order_id);
            $q->execute();
            $worksheets = $q->get_result()->fetch_all(MYSQLI_ASSOC);

            foreach ($worksheets as $item) {
                $worksheet_id = $item['worksheet_id'];
                $checkLimit = $conn->prepare("
                SELECT id FROM download_limit WHERE member_email = ? AND worksheet_id = ?
            ");
                $checkLimit->bind_param("si", $member_email, $worksheet_id);
                $checkLimit->execute();

                if ($checkLimit->get_result()->num_rows === 0) {
                    $insert = $conn->prepare("
                    INSERT INTO download_limit 
                    (member_email, order_id, worksheet_id, remaining_downloads, last_download_at)
                    VALUES (?, ?, ?, 5, NULL)
                ");
                    $insert->bind_param("sii", $member_email, $order_id, $worksheet_id);
                    $insert->execute();
                } else {
                    $update = $conn->prepare("
                    UPDATE download_limit 
                    SET remaining_downloads = 5
                    WHERE member_email = ? AND worksheet_id = ?
                ");
                    $update->bind_param("si", $member_email, $worksheet_id);
                    $update->execute();
                }
            }
        }

        $msg = $status === 'approved'
            ? "อนุมัติคำสั่งซื้อและให้สิทธิ์ดาวน์โหลดแล้ว"
            : "ปฏิเสธคำสั่งซื้อเรียบร้อยแล้ว ";

        return jsonSuccess($res, ["message" => $msg]);
    });

    $shop->get('/dashboard/summary', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];

        // ดึง email จาก token
        $email = $req->getAttribute('email');

        // ตรวจสอบว่ามีร้านค้าไหม
        $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $shopData = $stmt->get_result()->fetch_assoc();

        if (!$shopData) {
            return jsonError($res, "ไม่พบร้านค้าของคุณ", 403);
        }

        $shop_id = $shopData['shop_id'];

        //  ยอดขายรวมทั้งหมด (เฉพาะออเดอร์ที่อนุมัติแล้ว)
        $q1 = $conn->prepare("
        SELECT COALESCE(SUM(price_product), 0) AS total_sales
        FROM orders 
        WHERE shop_id = ? 
        AND status_id = 3
    ");
        $q1->bind_param("i", $shop_id);
        $q1->execute();
        $total_sales = $q1->get_result()->fetch_assoc()['total_sales'];

        //  รายได้วันนี้
        $q2 = $conn->prepare("
        SELECT COALESCE(SUM(price_product), 0) AS today_sales
        FROM orders 
        WHERE shop_id = ? 
        AND status_id = 3
        AND DATE(order_at) = CURDATE()
    ");
        $q2->bind_param("i", $shop_id);
        $q2->execute();
        $today_sales = $q2->get_result()->fetch_assoc()['today_sales'];

        //  รายได้เมื่อวาน
        $q3 = $conn->prepare("
        SELECT COALESCE(SUM(price_product), 0) AS yesterday_sales
        FROM orders 
        WHERE shop_id = ? 
        AND status_id = 3
        AND DATE(order_at) = CURDATE() - INTERVAL 1 DAY
    ");
        $q3->bind_param("i", $shop_id);
        $q3->execute();
        $yesterday_sales = $q3->get_result()->fetch_assoc()['yesterday_sales'];

        //  รายได้สัปดาห์ก่อน
        $q4 = $conn->prepare("
        SELECT COALESCE(SUM(price_product), 0) AS last_week_sales
        FROM orders 
        WHERE shop_id = ? 
        AND status_id = 3
        AND YEARWEEK(order_at, 1) = YEARWEEK(CURDATE() - INTERVAL 7 DAY, 1)
    ");
        $q4->bind_param("i", $shop_id);
        $q4->execute();
        $last_week_sales = $q4->get_result()->fetch_assoc()['last_week_sales'];

        //  จำนวนคำสั่งซื้อทั้งหมดของร้าน
        $q5 = $conn->prepare("
        SELECT COUNT(*) AS total_orders
        FROM orders 
        WHERE shop_id = ?
    ");
        $q5->bind_param("i", $shop_id);
        $q5->execute();
        $total_orders = $q5->get_result()->fetch_assoc()['total_orders'];

        //  จำนวนสินค้าทั้งหมดของร้าน
        $q6 = $conn->prepare("
        SELECT COUNT(*) AS total_products
        FROM worksheet 
        WHERE shop_id = ?
    ");
        $q6->bind_param("i", $shop_id);
        $q6->execute();
        $total_products = $q6->get_result()->fetch_assoc()['total_products'];

        // รวมข้อมูลทั้งหมด
        $summary = [
            "shop_id" => $shop_id,
            "total_sales" => (float) $total_sales,
            "today_sales" => (float) $today_sales,
            "yesterday_sales" => (float) $yesterday_sales,
            "last_week_sales" => (float) $last_week_sales,
            "total_orders" => (int) $total_orders,
            "total_products" => (int) $total_products
        ];

        return jsonSuccess($res, $summary);
    });



    $shop->get('/dashboard/chart', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];
        $email = $req->getAttribute('email');
        $period = $_GET['period'] ?? '7d'; // ค่าเริ่มต้น = 7 วัน

        // ✅ ตรวจสอบร้านค้า
        $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $shopData = $stmt->get_result()->fetch_assoc();

        if (!$shopData) {
            return jsonError($res, "ไม่พบร้านค้าของคุณ", 403);
        }

        $shop_id = $shopData['shop_id'];

        // ✅ เงื่อนไขช่วงเวลา
        switch ($period) {
            case '1m': // 1 เดือน
                $interval = 'INTERVAL 1 MONTH';
                $groupBy = 'DATE(order_at)';
                $format = '%d/%m/%Y';
                break;
            case '6m': // 6 เดือน
                $interval = 'INTERVAL 6 MONTH';
                $groupBy = 'DATE_FORMAT(order_at, "%Y-%m")';
                $format = '%m/%Y';
                break;
            case '1y': // 1 ปี
                $interval = 'INTERVAL 1 YEAR';
                $groupBy = 'DATE_FORMAT(order_at, "%Y-%m")';
                $format = '%m/%Y';
                break;
            default: // 7 วัน
                $interval = 'INTERVAL 7 DAY';
                $groupBy = 'DATE(order_at)';
                $format = '%d/%m/%Y';
        }

        //  ดึงยอดขายตามช่วงเวลา
        $sql = "
        SELECT DATE_FORMAT(order_at, '$format') AS date_label,
               COALESCE(SUM(price_product), 0) AS total_sales
        FROM orders
        WHERE shop_id = ?
          AND status_id = 3
          AND order_at >= (CURDATE() - $interval)
        GROUP BY $groupBy
        ORDER BY MIN(order_at)
    ";

        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $shop_id);
        $stmt->execute();
        $result = $stmt->get_result();

        $chartData = [];
        while ($row = $result->fetch_assoc()) {
            $chartData[] = [
                "date" => $row['date_label'],
                "total_sales" => (float)$row['total_sales']
            ];
        }

        return jsonSuccess($res, $chartData);
    });

    $shop->post('/update-shop', function ($req, $res) {
        $conn = $GLOBALS['conn'];
        $email = $req->getAttribute('email'); // มาจาก token ของสมาชิก
        $data = $req->getParsedBody();

        $shop_name      = trim($data['shop_name'] ?? '');
        $account_name   = trim($data['account_name'] ?? '');
        $account_number = trim($data['account_number'] ?? '');

        if (!$shop_name || !$account_name || !$account_number) {
            return jsonError($res, "กรุณากรอกข้อมูลให้ครบทุกช่อง", 400);
        }

        // ตรวจสอบว่าร้านนี้มีอยู่จริง
        $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();
        $shop = $result->fetch_assoc();

        if (!$shop) {
            return jsonError($res, "ไม่พบร้านค้าของคุณในระบบ", 404);
        }

        $shop_id = $shop['shop_id'];

        // อัปเดตข้อมูลร้านค้า
        $stmt = $conn->prepare("UPDATE shop 
        SET shop_name = ?, account_name = ?, account_number = ? 
        WHERE shop_id = ?");
        $stmt->bind_param("sssi", $shop_name, $account_name, $account_number, $shop_id);

        if ($stmt->execute()) {
            return jsonSuccess($res, [
                "message" => "อัปเดตรายละเอียดร้านค้าเรียบร้อยแล้ว",
                "data" => [
                    "shop_id" => $shop_id,
                    "shop_name" => $shop_name,
                    "account_name" => $account_name,
                    "account_number" => $account_number
                ]
            ]);
        } else {
            return jsonError($res, "ไม่สามารถอัปเดตข้อมูลร้านค้าได้", 500);
        }
    });
    $shop->put('/shop-account/{member_email}', function ($req, $res, $args) {
        $conn = $GLOBALS['conn'];
        $tokenEmail = $req->getAttribute('email'); // email จาก token
        $member_email = $args['member_email'];

        // ตรวจสอบว่า token ตรงกับ email ที่ส่งมา
        if ($tokenEmail !== $member_email) {
            return jsonError($res, "สิทธิ์ไม่ถูกต้อง (Token ไม่ตรงกับ Email)", 403);
        }

        // รับข้อมูลจาก body
        $data = json_decode($req->getBody()->getContents(), true);
        $shop_name      = trim($data['shop_name'] ?? '');
        $account_name   = trim($data['account_name'] ?? '');
        $account_number = trim($data['account_number'] ?? '');

        // ตรวจสอบข้อมูล
        if (!$shop_name && !$account_name && !$account_number) {
            return jsonError($res, "กรุณากรอกข้อมูลอย่างน้อย 1 ช่อง", 400);
        }

        // ตรวจสอบว่ามีร้านอยู่จริงไหม
        $stmt = $conn->prepare("SELECT shop_id FROM shop WHERE member_email = ?");
        $stmt->bind_param("s", $member_email);
        $stmt->execute();
        $result = $stmt->get_result();
        $shop = $result->fetch_assoc();

        if (!$shop) {
            return jsonError($res, "ไม่พบร้านค้าของคุณในระบบ", 404);
        }

        // เตรียม SQL dynamic เฉพาะค่าที่มี
        $fields = [];
        $params = [];
        $types = "";

        if ($shop_name) {
            $fields[] = "shop_name = ?";
            $params[] = $shop_name;
            $types .= "s";
        }
        if ($account_name) {
            $fields[] = "account_name = ?";
            $params[] = $account_name;
            $types .= "s";
        }
        if ($account_number) {
            $fields[] = "account_number = ?";
            $params[] = $account_number;
            $types .= "s";
        }

        $params[] = $member_email;
        $types .= "s";

        $sql = "UPDATE shop SET " . implode(", ", $fields) . " WHERE member_email = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();

        if ($stmt->affected_rows > 0) {
            return jsonSuccess($res, [
                "message" => "อัปเดตรายละเอียดร้านค้าเรียบร้อยแล้ว",
                "data" => [
                    "shop_name" => $shop_name,
                    "account_name" => $account_name,
                    "account_number" => $account_number
                ]
            ]);
        } else {
            return jsonError($res, "ไม่มีการเปลี่ยนแปลงข้อมูล หรืออัปเดตไม่สำเร็จ", 400);
        }
    })->add(new checkAuth());
})->add('checkAuth');
