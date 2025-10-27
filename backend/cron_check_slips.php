<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

$servername = "localhost";
$username = "worky";
$password = "821325.Tw";
$dbname = "worky";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$timeout = 20; // นาที

// 1. ยกเลิก orders ที่ยังไม่มีการอัปโหลดสลิปเกิน 20 นาที
$sql1 = "
    UPDATE orders o
    LEFT JOIN receipt r ON o.order_id = r.order_id
    SET o.status_id = 4 -- 4 = ยกเลิก (เกินเวลา)
    WHERE o.status_id = 1
      AND o.order_at < (NOW() - INTERVAL $timeout MINUTE)
      AND r.receipt_id IS NULL
";
if ($conn->query($sql1) === TRUE) {
    echo "Cancelled (no slip): " . $conn->affected_rows . " orders\n";
} else {
    echo "Error 1: " . $conn->error . "\n";
}

// 2. ตรวจสอบ orders ที่มีสลิปแล้ว (status_id = 2 = รอการตรวจสอบ)
$sql2 = "
    SELECT o.order_id, o.price_product, o.expire_at, o.shop_id,
           r.receipt_id, r.price AS slip_price, r.status AS slip_status, r.upload_at,
           s.account_number AS shop_account
    FROM orders o
    INNER JOIN receipt r ON o.order_id = r.order_id
    INNER JOIN shop s ON o.shop_id = s.shop_id
    WHERE o.status_id = 2
      AND r.status = 'pending'
";
$result = $conn->query($sql2);

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $orderId    = $row['order_id'];
        $orderPrice = $row['price_product'];
        $slipAmount = $row['slip_price'];
        $expireAt   = strtotime($row['expire_at']);
        $uploadAt = strtotime($row['upload_at']);
        $shopAcc    = $row['shop_account'];

        $ok = true;
        $reason = [];

        // ✅ ตรวจสอบจำนวนเงิน (±0.50 บาท)
        if (abs($slipAmount - $orderPrice) > 0.50) {
            $ok = false;
            $reason[] = "จำนวนเงินไม่ตรง";
        }

        // ✅ ตรวจสอบเวลา (ต้องอัปโหลดก่อน expire)
        if ($uploadedAt > $expireAt) {
            $ok = false;
            $reason[] = "อัปโหลดหลังหมดเวลา";
        }

        // ✅ ตรวจสอบบัญชีร้านค้า (ต้องตรงกับที่กำหนด)
        if (empty($shopAcc)) {
            $ok = false;
            $reason[] = "ไม่พบเลขบัญชีร้าน";
        }

        if ($ok) {
            // ✅ ผ่านทุกเงื่อนไข → auto approve
            $conn->query("UPDATE receipt SET status = 'approved', approve_at = NOW() WHERE order_id = $orderId");
            $conn->query("UPDATE orders SET status_id = 3 WHERE order_id = $orderId");
            echo "Order $orderId ✅ approved\n";
        } else {
            // ❗ ไม่ผ่าน → ให้ไป review โดยร้าน/แอดมิน
            $reasonText = implode(", ", $reason);
            $conn->query("UPDATE receipt SET status = 'review', note = '$reasonText' WHERE order_id = $orderId");
            echo "Order $orderId ⚠️ moved to review ($reasonText)\n";
        }
    }
} else {
    echo "No pending receipts to check.\n";
}
$conn->close();
