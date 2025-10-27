<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;
use Dotenv\Dotenv;

require __DIR__ . '/../vendor/autoload.php';

// ✅ โหลด .env ก่อนสิ่งอื่นใด
$dotenv = Dotenv::createImmutable(dirname(__DIR__));
$dotenv->load();

require __DIR__ . '/../dbconnect.php';

$app = AppFactory::create();
$app->setBasePath('/worky/public');
$app->addBodyParsingMiddleware();

// CORS Middleware
$app->add(function ($request, $handler) {
    $response = $handler->handle($request);
    return $response
        ->withHeader('Access-Control-Allow-Origin', "http://localhost:5173")
        ->withHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Accept, Origin, Authorization')
        ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
});

// OPTIONS สำหรับ CORS
$app->options('/{routes:.+}', function ($request, $response, $args) {
    return $response;
});

//  Routes
require __DIR__ . '/../api/auth.php';
require __DIR__ . '/../api/shop.php';
require_once __DIR__ . '/../api/middlewares/checkAdmin.php';
$app->group('/api/admin', require __DIR__ . '/../api/admin.php');
$app->group('/api', require __DIR__ . '/../api/member.php');
$app->group('/api/home', require __DIR__ . '/../api/home.php');
$app->group('/api', require __DIR__ . '/../api/checkout.php');

registerAuthRoutes($app);

$app->run();
