<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);

require 'dbconnect.php';

$email = "admin@gmail.com";
$firstname = "admin";
$lastname = "admin";
$password_plain = "123456";
$password_hashed = password_hash($password_plain, PASSWORD_DEFAULT);


$adminShopName = 'Worky Official';
$accountName = 'ระบบ Worky';
$promptpayType = 'mobile';


$check = $conn->prepare("SELECT shop_id FROM shop WHERE shop_name = ?");
$check->bind_param("s", $adminShopName);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    echo "✅ ร้านของระบบมีอยู่แล้ว: shop_id = " . $row['shop_id'];
} else {
    // ✅ ถ้ายังไม่มี — สร้างร้าน Worky Official
    $stmt = $conn->prepare("
        INSERT INTO shop (shop_name, account_number, promptpay_type, account_name, member_email)
        VALUES (?, NULL, ?, ?, NULL)
    ");
    $stmt->bind_param("sss", $adminShopName, $promptpayType, $accountName);

    if ($stmt->execute()) {
        echo "🎉 สร้างร้านของระบบเรียบร้อยแล้ว! shop_id = " . $stmt->insert_id;
    } else {
        echo "❌ ไม่สามารถสร้างร้านของระบบได้: " . $stmt->error;
    }
}

$check->close();
$conn->close();
