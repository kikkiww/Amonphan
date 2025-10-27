<?php

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Slim\Psr7\Response;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function checkAdmin(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
{
    $res = new Response();

    // ✅ ตรวจ header Authorization
    $authHeader = $request->getHeaderLine('Authorization');
    if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
        $token = $matches[1];
    } else {
        $token = $_COOKIE['jwt'] ?? null;
    }


    if (!$token) {
        $res->getBody()->write(json_encode([
            "success" => false,
            "error" => "Missing token"
        ], JSON_UNESCAPED_UNICODE));
        return $res->withStatus(401)->withHeader('Content-Type', 'application/json');
    }

    try {
        $decoded = JWT::decode($token, new Key($_ENV['JWT_SECRET'], 'HS256'));
        $email = $decoded->data->email ?? null;
        $role = $decoded->data->role ?? null; // เปลี่ยนจาก status → role

        if (!$email || $role !== 'admin') {
            $res->getBody()->write(json_encode([
                "success" => false,
                "error" => "Access denied: คุณไม่ใช่ผู้ดูแลระบบ"
            ], JSON_UNESCAPED_UNICODE));
            return $res->withStatus(403)->withHeader('Content-Type', 'application/json');
        }

        // ตรวจสอบว่ามีในตาราง admin จริงไหม
        $conn = $GLOBALS['conn'];
        $stmt = $conn->prepare("SELECT email FROM admin WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();

        if (!$result->fetch_assoc()) {
            $res->getBody()->write(json_encode([
                "success" => false,
                "error" => "Admin not found"
            ], JSON_UNESCAPED_UNICODE));
            return $res->withStatus(403)->withHeader('Content-Type', 'application/json');
        }


        $request = $request->withAttribute('admin', (object)[
            'email' => $email
        ]);

        return $handler->handle($request);
    } catch (\Firebase\JWT\ExpiredException $e) {
        $res->getBody()->write(json_encode([
            "success" => false,
            "error" => "Token expired"
        ], JSON_UNESCAPED_UNICODE));
        return $res->withStatus(401)->withHeader('Content-Type', 'application/json');
    } catch (\Exception $e) {
        $res->getBody()->write(json_encode([
            "success" => false,
            "error" => "Invalid token"
        ], JSON_UNESCAPED_UNICODE));
        return $res->withStatus(401)->withHeader('Content-Type', 'application/json');
    }
}
