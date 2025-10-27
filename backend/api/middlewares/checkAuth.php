<?php

use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface as Handler;
use Psr\Http\Message\ResponseInterface as Response;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class checkAuth
{
    public function __invoke(Request $request, Handler $handler): Response
    {
        $response = new \Slim\Psr7\Response();

        // ตรวจสอบ header Authorization
        $authHeader = $request->getHeaderLine('Authorization');
        if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            $response->getBody()->write(json_encode([
                "error" => "Unauthorized: Token missing"
            ]));
            return $response->withHeader("Content-Type", "application/json")
                ->withStatus(401);
        }

        $token = $matches[1];

        try {
            // Decode JWT
            $decoded = JWT::decode($token, new Key($_ENV['JWT_SECRET'], 'HS256'));


            // ตรวจสอบ expired
            if (isset($decoded->exp) && $decoded->exp < time()) {
                $response->getBody()->write(json_encode([
                    "error" => "Unauthorized: Expired token"
                ]));
                return $response->withHeader("Content-Type", "application/json")
                    ->withStatus(401);
            }

            // ดึง email จาก payload
            $email = $decoded->data->email ?? null;
            if (!$email) {
                throw new Exception("Invalid token payload: email missing");
            }

            // แนบ email ไว้ใน request attribute
            $request = $request->withAttribute('email', $email);
        } catch (Exception $e) {
            $response->getBody()->write(json_encode([
                "error" => "Unauthorized: " . $e->getMessage()
            ]));
            return $response->withHeader("Content-Type", "application/json")
                ->withStatus(401);
        }


        return $handler->handle($request);
    }
}
