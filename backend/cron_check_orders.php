<?php
// แสดง error เพื่อ debug ตอนทดสอบ
ini_set('display_errors', 1);
error_reporting(E_ALL);

// เชื่อมต่อฐานข้อมูล
$servername = 'localhost';
$username = 'worky';
$password = '821325.Tw';
$dbname = 'worky';

$conn = new mysqli($servername, $username, $password, $dbname);
if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}


$timeout = 20;


$sql = "
    UPDATE `orders`
    SET status_id = 4
    WHERE status_id = 1 
    AND order_at < (NOW() - INTERVAL $timeout MINUTE)
";

if ($conn->query($sql) === TRUE) {
    echo "Cron updated successfully: " . $conn->affected_rows . " orders set to status_id = 4";
} else {
    echo "Error updating orders: " . $conn->error;
}

$conn->close();
