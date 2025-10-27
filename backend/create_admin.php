<?php
require 'dbconnect.php';

$email = "admin@gmail.com";
$firstname = "admin";
$lastname = "admin";
$password_plain = "123456";
$password_hashed = password_hash($password_plain, PASSWORD_DEFAULT);


$stmt = $conn->prepare("SELECT email FROM admin WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo "Email already exists. Use update instead.";
} else {
    $stmt = $conn->prepare("INSERT INTO admin (email, firstname, lastname, password, status) VALUES (?, ?, ?, ?, 'active')");
    $stmt->bind_param("ssss", $email, $firstname, $lastname, $password_hashed);

    if ($stmt->execute()) {
        echo "Admin created successfully";
    } else {
        echo "Error: " . $stmt->error;
    }
}
