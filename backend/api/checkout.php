<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Routing\RouteCollectorProxy;


require __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../api/middlewares/checkAuth.php';
require_once __DIR__ . '/utils/response.php';

return function (RouteCollectorProxy $group) {

    $group->post('/checkout', function (Request $request, Response $response) {
        $conn = $GLOBALS['conn'];
        $data = json_decode($request->getBody()->getContents(), true);

        $memberEmail = $data['member_email'] ?? null;
        $worksheetId = $data['worksheet_id'] ?? null; // Buy Now
        $cartItems   = $data['cart_items'] ?? [];     // Cart

        if (!$memberEmail || (!$worksheetId && empty($cartItems))) {
            $response->getBody()->write(json_encode([
                'error' => 'ข้อมูลไม่ครบถ้วน'
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader('Content-Type', 'application/json')
                ->withStatus(400);
        }

        $ordersResult = [];

        //  Case 1: Buy Now (1 order, 1 shop)
        if ($worksheetId) {
            $stmt = $conn->prepare("SELECT w.worksheet_id, w.worksheet_name, w.price, w.description,s.shop_id, s.account_number, s.promptpay_type,s.account_name
                                FROM worksheet w
                                JOIN shop s ON w.shop_id = s.shop_id
                                WHERE w.worksheet_id=?");
            $stmt->bind_param("i", $worksheetId);
            $stmt->execute();
            $ws = $stmt->get_result()->fetch_assoc();

            if ($ws) {
                $totalPrice = $ws['price'];
                $shopId = $ws['shop_id'];
                $promptpayId = $ws['account_number'] ?? null;
                $accountName = $ws['account_name'] ?? null;

                if (!$promptpayId) {
                    $response->getBody()->write(json_encode(['error' => 'ร้านค้านี้ยังไม่ได้ตั้งค่า PromptPay']));
                    return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
                }

                // insert order
                date_default_timezone_set('Asia/Bangkok');
                $expireAt = date("Y-m-d H:i:s", strtotime("+1 minutes"));
                $stmt = $conn->prepare("INSERT INTO orders (order_at, price_product, member_email, shop_id, status_id, expire_at) 
                            VALUES (NOW(), ?, ?, ?, 1, ?)");
                $stmt->bind_param("dsis", $totalPrice, $memberEmail, $shopId, $expireAt);
                $stmt->execute();
                $orderId = $conn->insert_id;

                // insert order_items
                $stmt = $conn->prepare("INSERT INTO order_items (order_id, worksheet_id, price, quantity) VALUES (?, ?, ?, 1)");
                $stmt->bind_param("iid", $orderId, $ws['worksheet_id'], $ws['price']);
                $stmt->execute();

                // call Node.js QR service
                $ch = curl_init('http://127.0.0.1:4000/generate-qr');
                curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                    'mobile' => $promptpayId,
                    'amount' => (float)$totalPrice
                ]));
                curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
                $qrResponse = curl_exec($ch);
                curl_close($ch);

                error_log("QR Response BuyNow: " . $qrResponse);
                error_log("=== QR Response Raw ===");
                error_log($qrResponse);
                error_log("=== End QR Response ===");

                $qrData = json_decode($qrResponse, true);

                $ordersResult[] = [
                    "order_id" => $orderId,
                    "shop_id"  => $shopId,
                    "total"    => $totalPrice,
                    "qr_image" => $qrData['qr_image'] ?? null,
                    "account_name" => $accountName,
                    "account_number" => $promptpayId,
                ];
            }
        }
        // Case 2: Cart (หลายร้าน)
        else {
            $worksheets = [];

            foreach ($cartItems as $cartId) {
                $stmt = $conn->prepare("SELECT w.worksheet_id, c.cart_id,w.worksheet_name, w.price, w.description,s.shop_id, s.account_number, s.promptpay_type,s.account_name
                                    FROM cart c
                                    JOIN worksheet w ON c.worksheet_id = w.worksheet_id
                                    JOIN shop s ON w.shop_id = s.shop_id
                                    WHERE c.cart_id=? AND c.member_email=?");
                $stmt->bind_param("is", $cartId, $memberEmail);
                $stmt->execute();
                $result = $stmt->get_result()->fetch_assoc();
                if ($result) {
                    $worksheets[] = $result;
                }
            }

            // group by shop_id
            $grouped = [];
            foreach ($worksheets as $w) {
                $grouped[$w['shop_id']][] = $w;
            }

            foreach ($grouped as $shopId => $items) {
                $totalPrice = array_sum(array_column($items, "price"));
                $promptpayId = $items[0]['account_number'] ?? null;

                if (!$promptpayId) {
                    continue;
                }

                // insert order
                date_default_timezone_set('Asia/Bangkok');

                $expireAt = date('Y-m-d H:i:s', strtotime('+5 minutes'));

                $stmt = $conn->prepare("INSERT INTO orders (order_at, price_product, member_email, shop_id, status_id, expire_at)
                        VALUES (NOW(), ?, ?, ?, 1, ?)");
                $stmt->bind_param("dsis", $totalPrice, $memberEmail, $shopId, $expireAt);
                $stmt->execute();

                $orderId = $conn->insert_id;

                // insert order_items
                foreach ($items as $w) {
                    $stmt = $conn->prepare("INSERT INTO order_items (order_id, worksheet_id, price, quantity) VALUES (?, ?, ?, 1)");
                    $stmt->bind_param("iid", $orderId, $w['worksheet_id'], $w['price']);
                    $stmt->execute();

                    $stmt = $conn->prepare("DELETE FROM cart WHERE cart_id=? AND member_email=?");
                    $stmt->bind_param("is", $w['cart_id'], $memberEmail);
                    $stmt->execute();
                }

                // call Node.js QR service
                $ch = curl_init('http://127.0.0.1:4000/generate-qr');
                curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                    'mobile' => $promptpayId,
                    'amount' => (float)$totalPrice
                ]));
                curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
                $qrResponse = curl_exec($ch);
                curl_close($ch);

                error_log("QR Response Cart: " . $qrResponse);

                $qrData = json_decode($qrResponse, true);

                $ordersResult[] = [
                    "order_id" => $orderId,
                    "shop_id"  => $shopId,
                    "total"    => $totalPrice,
                    "qr_image" => $qrData['qr_image'] ?? null,
                    "items"    => $items
                ];
            }
        }

        $response->getBody()->write(json_encode([
            "status" => "success",
            "orders" => $ordersResult
        ], JSON_UNESCAPED_UNICODE));


        return $response->withHeader('Content-Type', 'application/json');
    });

    //Cron / Job เช็คหมดอายุ
    $group->post('/payment/confirm', function (Request $request, Response $response) {
        $conn = $GLOBALS['conn'];
        $data = json_decode($request->getBody()->getContents(), true);

        $orderId = $data['order_id'] ?? null;

        if (!$orderId) {
            $response->getBody()->write(json_encode([
                "status" => "error",
                "message" => "order_id is required"
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader("Content-Type", "application/json")->withStatus(400);
        }

        // ตรวจสอบว่ามี order จริง และยังไม่ได้หมดอายุ
        $stmt = $conn->prepare("SELECT status_id, expire_at FROM orders WHERE order_id=?");
        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $result = $stmt->get_result()->fetch_assoc();

        if (!$result) {
            $response->getBody()->write(json_encode([
                "status" => "error",
                "message" => "ไม่พบคำสั่งซื้อ"
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader("Content-Type", "application/json")->withStatus(404);
        }

        if ($result['status_id'] == 2) {
            // ถ้าจ่ายแล้ว
            $response->getBody()->write(json_encode([
                "status" => "success",
                "message" => "คำสั่งซื้อนี้ถูกยืนยันการชำระแล้ว"
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader("Content-Type", "application/json");
        }

        if ($result['status_id'] == 3 || strtotime($result['expire_at']) < time()) {
            // ถ้าหมดอายุแล้ว
            $response->getBody()->write(json_encode([
                "status" => "error",
                "message" => "คำสั่งซื้อนี้หมดอายุแล้ว"
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader("Content-Type", "application/json")->withStatus(410);
        }

        // อัปเดตสถานะเป็น ชำระแล้ว (2)
        $stmt = $conn->prepare("UPDATE orders SET status_id=2 WHERE order_id=?");
        $stmt->bind_param("i", $orderId);
        $stmt->execute();

        $response->getBody()->write(json_encode([
            "status" => "success",
            "message" => "ยืนยันการชำระเงินเรียบร้อย",
            "order_id" => $orderId
        ], JSON_UNESCAPED_UNICODE));

        return $response->withHeader("Content-Type", "application/json");
    });
    $group->put('/expire-order', function (Request $request, Response $response) {
        $conn = $GLOBALS['conn'];
        $data = json_decode($request->getBody()->getContents(), true);
        $order_id = $data['order_id'] ?? null;

        if (!$order_id) {
            $response->getBody()->write(json_encode(['error' => 'Missing order_id']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }


        $stmt = $conn->prepare("SELECT status_id FROM orders WHERE order_id = ? AND status_id = 1");
        $stmt->bind_param("s", $order_id);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            $response->getBody()->write(json_encode([
                'status' => 'ignored',
                'message' => 'คำสั่งซื้อนี้ไม่อยู่ในสถานะรอยืนยันหรือหมดเวลาไปแล้ว'
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
        }

        // อัปเดตให้หมดเวลา
        $stmt = $conn->prepare("
        UPDATE orders 
        SET status_id = 4, qr_image = NULL, people_cancel = 'system', cancel_at = NOW()
        WHERE order_id = ?
    ");
        $stmt->bind_param("s", $order_id);
        $stmt->execute();

        $response->getBody()->write(json_encode([
            'status' => 'success',
            'message' => 'คำสั่งซื้อหมดเวลา ระบบได้ยกเลิกและปิด QR แล้ว'
        ], JSON_UNESCAPED_UNICODE));
        return $response->withHeader('Content-Type', 'application/json');
    });

    //orders
    $group->get('/orders/{id}', function (Request $request, Response $response, array $args) {
        $conn = $GLOBALS['conn'];
        $orderId = (int)$args['id'];


        $sql = "SELECT o.order_id, o.order_at, o.price_product, o.status_id, o.cancel_at,
                   s.shop_id, s.shop_name, s.account_number, s.promptpay_type,
                   m.email as member_email
            FROM orders o
            JOIN shop s ON o.shop_id = s.shop_id
            JOIN member m ON o.member_email = m.email
            WHERE o.order_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $order = $stmt->get_result()->fetch_assoc();

        if (!$order) {
            $response->getBody()->write(json_encode([
                "error" => "Order not found"
            ], JSON_UNESCAPED_UNICODE));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(404);
        }

        // ดึงรายการสินค้า
        $sqlItems = "SELECT oi.worksheet_id, w.worksheet_name, oi.price, oi.quantity
                 FROM order_items oi
                 JOIN worksheet w ON oi.worksheet_id = w.worksheet_id
                 WHERE oi.order_id = ?";
        $stmt = $conn->prepare($sqlItems);
        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

        //  response กลับไปยัง frontend
        $response->getBody()->write(json_encode([
            "status" => "success",
            "order" => [
                "id"         => $order['order_id'],
                "status_id"  => $order['status_id'],
                "expire_at"  => $order['cancel_at'], // เวลาหมดอายุ QR
                "total"      => $order['price_product'],
                "shop"       => [
                    "id"   => $order['shop_id'],
                    "name" => $order['shop_name'],
                    "account_number" => $order['account_number'],
                    "promptpay_type" => $order['promptpay_type']
                ],
                "items" => $items
            ]
        ], JSON_UNESCAPED_UNICODE));

        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
    });
};
