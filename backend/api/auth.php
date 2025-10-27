<?php

use Psr\Http\Message\ResponseInterface as Res;
use Psr\Http\Message\ServerRequestInterface as Req;
use Firebase\JWT\JWT;


require_once __DIR__ . '/utils/response.php';
function registerAuthRoutes($app)
{
    $app->post("/api/auth/signup", function (Req $req, Res $res) {
        $body = json_decode($req->getBody()->getContents(), true);
        if (!$body) {
            return jsonError($res, "Invalid JSON", 400);
        }

        $conn = $GLOBALS['conn'];
        $hashedPassword = password_hash($body['password'], PASSWORD_DEFAULT);


        try {
            $stmt = $conn->prepare(
                "INSERT INTO member (email, firstname, lastname, nickname, phone, password) VALUES (?, ?, ?, ?, ?, ?)"
            );
            $stmt->bind_param("ssssss", $body['email'], $body['firstname'], $body['lastname'], $body['nickname'], $body['phone'], $hashedPassword);
            $stmt->execute();

            if ($stmt->affected_rows > 0) {
                return jsonSuccess($res, ["message" => "User registration successful"], 201);
            } else {
                return jsonError($res, "Registration failed", 500);
            }
        } catch (mysqli_sql_exception $e) {
            if ($e->getCode() == 1062) {
                return jsonError($res, "User already exists", 400);
            } else {
                throw $e;
            }
        }
    });

    $app->post("/api/auth/login", function (Req $req, Res $res) {
        $raw = $req->getBody()->getContents();
        $body = is_string($raw) ? json_decode($raw, true) : $raw;

        $conn = $GLOBALS['conn'];

        $stmt = $conn->prepare("SELECT * FROM member WHERE email = ?");
        $stmt->bind_param("s", $body['email']);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            $errMsg = ["error" => "Incorrect email or password"];
            $res->getBody()->write(json_encode($errMsg));
            return $res->withStatus(400)->withHeader("Content-Type", "application/json");
        }

        $member = $result->fetch_assoc();
        $isPasswordCorrect = password_verify($body['password'], $member['password']);

        if (!password_verify($body['password'], $member['password'])) {
            $errMsg = ['error' => "Incorrect email or password"];
            $res->getBody()->write(json_encode($errMsg));
            return $res->withStatus(400)->withHeader("Content-Type", "application/json");
        }

        $key = $_ENV['JWT_SECRET'];
        $payload = [
            'iat' => time(),
            'exp' => time() + 5400,
            'data' => ['email' => $member['email']]
        ];
        $token = JWT::encode($payload, $key, 'HS256');
        setcookie('jwt', $token, time() + 5400, "/", "", false, true);

        unset($member["password"]);
        return jsonSuccess($res,  [
            "user" => $member,
            "token" => $token
        ]);
    });

    $app->get("/api/auth/logout", function (Req $req, Res $res) {
        setcookie("jwt", "", time() - 5400, "/", "", false, true);

        $resMsg = ["message" => "logged out"];
        $res->getBody()->write(json_encode($resMsg));
        return $res
            ->withHeader("Content-Type", "application/json")->withStatus(200);
    });
}
