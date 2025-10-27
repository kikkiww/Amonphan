<?php
$servername = 'localhost';
$username = 'worky';
$password = '821325.Tw';
$dbname = 'worky';

$conn = new mysqli($servername, $username, $password, $dbname);

//check connection
if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}

// $conn->set_charset("utf8");


// echo " Connected to database successfully.";
$GLOBALS['conn'] = $conn;
return $conn;
