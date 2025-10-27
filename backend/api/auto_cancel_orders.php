<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

// เชื่อมต่อฐานข้อมูล
$servername = 'localhost';
$username = 'worky';
$password = '821325.Tw';
$dbname = 'worky';

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// อัปเดตเฉพาะ order ที่หมดเวลา และยังไม่จ่าย (status_id = 1)
$sql = "UPDATE orders 
        SET status_id = 4, people_cancel = 'system', cancel_at = NOW()
        WHERE expire_at < NOW() AND status_id = 1";

if ($conn->query($sql)) {
    $result = [
        "status" => "success",
        "message" => "อัปเดตคำสั่งซื้อที่หมดเวลาเรียบร้อย",
        "affected_rows" => $conn->affected_rows
    ];
} else {
    $result = [
        "status" => "error",
        "message" => $conn->error
    ];
}

$conn->close();


$logFile = __DIR__ . "/auto_cancel_log.txt";
file_put_contents($logFile, date("Y-m-d H:i:s") . " - " . json_encode($result, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND);
