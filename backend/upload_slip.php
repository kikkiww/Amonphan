<?php
$conn = new mysqli("localhost", "root", "", "worky");

$order_id = $_POST['order_id'];
$targetDir = "uploads/slips/";
$filename = time() . "_" . basename($_FILES["slip"]["name"]);
$targetFile = $targetDir . $filename;

if (move_uploaded_file($_FILES["slip"]["tmp_name"], $targetFile)) {
    $stmt = $conn->prepare("INSERT INTO receipt (order_id, slip_image) VALUES (?, ?)");
    $stmt->bind_param("is", $order_id, $filename);
    $stmt->execute();

    // อัปเดต order → status_id = 2 (รอการตรวจสอบ)
    $conn->query("UPDATE orders SET status_id = 2 WHERE order_id = $order_id");

    echo json_encode(["success" => true, "message" => "อัปโหลดสลิปสำเร็จ"]);
} else {
    echo json_encode(["success" => false, "message" => "อัปโหลดสลิปไม่สำเร็จ"]);
}
