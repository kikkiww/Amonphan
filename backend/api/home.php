<?php

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Routing\RouteCollectorProxy;
use Psr\Http\Message\ResponseInterface as Res;
use Psr\Http\Message\ServerRequestInterface as Req;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

require_once __DIR__ . '/utils/response.php';
require_once __DIR__ . '/../api/middlewares/checkAuth.php';
return function (RouteCollectorProxy $group) {

    // all-worksheet (เฉพาะที่อนุมัติแล้ว)
    // $group->get('/works', function (Request $req, Response $res) {
    //     $conn = $GLOBALS['conn'];

    //     $query = "
    //        SELECT w.worksheet_id, w.worksheet_name, w.price, w.file_name, w.sample_files AS sample_image,w.preview_image,
    //               s.subject_name, g.grade_name, t.topic_name
    //         FROM worksheet w
    //         JOIN subject s ON w.subject_id = s.subject_id
    //         JOIN gradelevel g ON w.grade_id = g.grade_id
    //         JOIN topic t ON w.topic_id = t.topic_id
    //         WHERE w.status = 'approved'  AND w.is_active = 1
    //         ORDER BY w.upload_at DESC;
    //     ";

    //     $result = $conn->query($query);
    //     return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    // });
    // $group->get('/works', function (Request $req, Response $res) {
    //     $conn = $GLOBALS['conn'];

    //     $email = $req->getAttribute('email');

    //     if ($email) {

    //         $query = "
    //         SELECT 
    //             w.worksheet_id, 
    //             w.worksheet_name, 
    //             w.price, 
    //             w.file_name, 
    //             w.sample_files AS sample_image,
    //             w.preview_image,
    //             s.subject_name, 
    //             g.grade_name, 
    //             t.topic_name
    //         FROM worksheet w
    //         JOIN subject s ON w.subject_id = s.subject_id
    //         JOIN gradelevel g ON w.grade_id = g.grade_id
    //         JOIN topic t ON w.topic_id = t.topic_id
    //         JOIN shop sh ON w.shop_id = sh.shop_id
    //         WHERE w.status = 'approved' 
    //           AND w.is_active = 1
    //           AND sh.member_email != ?
    //         ORDER BY w.upload_at DESC
    //     ";

    //         $stmt = $conn->prepare($query);
    //         $stmt->bind_param("s", $email);
    //         $stmt->execute();
    //         $result = $stmt->get_result();

    //         return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    //     } else {
    //         // 🔹 ถ้ายังไม่ล็อกอิน → แสดงทั้งหมด
    //         $query = "
    //         SELECT 
    //             w.worksheet_id, 
    //             w.worksheet_name, 
    //             w.price, 
    //             w.file_name, 
    //             w.sample_files AS sample_image,
    //             w.preview_image,
    //             s.subject_name, 
    //             g.grade_name, 
    //             t.topic_name
    //         FROM worksheet w
    //         JOIN subject s ON w.subject_id = s.subject_id
    //         JOIN gradelevel g ON w.grade_id = g.grade_id
    //         JOIN topic t ON w.topic_id = t.topic_id
    //         WHERE w.status = 'approved' 
    //           AND w.is_active = 1
    //         ORDER BY w.upload_at DESC
    //     ";
    //         $result = $conn->query($query);

    //         return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    //     }
    // })->add(new checkAuth());

    $group->get('/works', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];

        $authHeader = $req->getHeaderLine('Authorization');
        $email = null;

        if ($authHeader && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            $token = $matches[1];
            try {
                $decoded = JWT::decode($token, new Key($_ENV['JWT_SECRET'], 'HS256'));
                $email = $decoded->data->email ?? null;
            } catch (Exception $e) {
                $email = null;
            }
        }

        // ล็อกอิน ให้ซ่อนสินค้าของร้านตัวเอง
        if ($email) {
            $query = "SELECT w.worksheet_id, w.worksheet_name, w.price, w.preview_image,
                s.subject_name, g.grade_name, t.topic_name, sh.shop_name
            FROM worksheet w
            JOIN subject s ON w.subject_id = s.subject_id
            JOIN gradelevel g ON w.grade_id = g.grade_id
            JOIN topic t ON w.topic_id = t.topic_id
            JOIN shop sh ON w.shop_id = sh.shop_id
            WHERE w.status = 'approved' 
            AND w.is_active = 1
            AND (sh.member_email != ? OR sh.member_email IS NULL)
            ORDER BY w.upload_at DESC;
            ";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("s", $email);
            $stmt->execute();
            $result = $stmt->get_result();
            return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
        }
        $query = "
            SELECT w.worksheet_id, w.worksheet_name, w.price, w.preview_image,
                   s.subject_name, g.grade_name, t.topic_name
            FROM worksheet w
            JOIN subject s ON w.subject_id = s.subject_id
            JOIN gradelevel g ON w.grade_id = g.grade_id
            JOIN topic t ON w.topic_id = t.topic_id
            WHERE w.status = 'approved' AND w.is_active = 1
            ORDER BY w.upload_at DESC
        ";
        $result = $conn->query($query);
        return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    });



    // ดึงรายละเอียดใบงาน (เมื่อผู้ใช้กดดูรายละเอียด)
    $group->get('/work/{id}', function (Request $req, Response $res, array $args) {
        $id = $args['id'];
        $conn = $GLOBALS['conn'];

        $stmt = $conn->prepare("
            SELECT w.*, 
                   s.subject_name, g.grade_name, t.topic_name , sh.shop_name ,sh.shop_image
            FROM worksheet w
            JOIN subject s ON w.subject_id = s.subject_id
            JOIN gradelevel g ON w.grade_id = g.grade_id
            JOIN topic t ON w.topic_id = t.topic_id
            JOIN shop sh ON w.shop_id = sh.shop_id
            WHERE w.worksheet_id = ? AND w.status = 'approved'
        ");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        $data = $result->fetch_assoc();

        if (!$data) {
            return jsonError($res, "Worksheet not found", 404);
        }

        return jsonSuccess($res, $data);
    });

    // grades
    $group->get('/grades', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];

        try {
            $sql = "SELECT grade_id AS id, grade_name AS name FROM gradelevel";
            $result = $conn->query($sql);

            if (!$result) {
                return jsonError($res, "ไม่สามารถดึงข้อมูล grade ได้", 500);
            }

            $grades = $result->fetch_all(MYSQLI_ASSOC);

            return jsonSuccess($res, $grades);
        } catch (Exception $e) {
            return jsonError($res, "เกิดข้อผิดพลาด: " . $e->getMessage(), 500);
        }
    });

    // subject
    $group->get('/subjects', function (Request $req, Response $res) {
        $result = $GLOBALS['conn']->query("
        SELECT subject.subject_id AS subject_id,
                subject.subject_name AS subject_name,
                topic.topic_name AS topic_name
                FROM subject
                LEFT JOIN topic ON topic.subject_id = subject.subject_id
                ORDER BY subject.subject_id;");
        return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    });



    // topic
    $group->get('/topics', function (Request $req, Response $res) {
        $params = $req->getQueryParams();
        $keyword = '%' . ($params['q'] ?? '') . '%';

        $stmt = $GLOBALS['conn']->prepare(" SELECT w.worksheet_id, w.worksheet_name, w.price, w.sample_files, w.preview_image,
               s.subject_name, g.grade_name, tp.topic_name
        FROM worksheet w
        JOIN subject s ON w.subject_id = s.subject_id
        JOIN gradelevel g ON w.grade_id = g.grade_id
        JOIN topic tp ON w.topic_id = tp.topic_id
        WHERE w.status = 'approved' AND (
            w.worksheet_name LIKE ? OR
            s.subject_name LIKE ? OR
            g.grade_name LIKE ? OR
            tp.topic_name LIKE ?
        )
        ORDER BY w.upload_at DESC
    ");
        $stmt->bind_param("ssss", $keyword, $keyword, $keyword, $keyword);
        $stmt->execute();
        $result = $stmt->get_result();
        return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    });

    //  search
    $group->get('/search', function (Request $req, Response $res) {
        $params = $req->getQueryParams();
        $keyword = '%' . ($params['q'] ?? '') . '%';

        $stmt = $GLOBALS['conn']->prepare("SELECT w.worksheet_id, w.worksheet_name, w.price, w.sample_files,w.preview_image,
                   s.subject_name, g.grade_name, t.topic_name
            FROM worksheet w
            JOIN subject s ON w.subject_id = s.subject_id
            JOIN gradelevel g ON w.grade_id = g.grade_id
            JOIN topic t ON w.topic_id = t.topic_id
            WHERE w.status = 'approved' AND (
            w.worksheet_name LIKE ? OR
            s.subject_name LIKE ? OR
            g.grade_name LIKE ? OR
            t.topic_name LIKE ?
            )
            ORDER BY w.upload_at DESC
        ");
        $stmt->bind_param("ssss", $keyword, $keyword, $keyword, $keyword);
        $stmt->execute();
        $result = $stmt->get_result();
        return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    });

    $group->get('/subject', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];
        $gradeId = $req->getQueryParams()['grade_id'] ?? null;

        if (!$gradeId) {
            return jsonError($res, "กรุณาระบุ grade_id", 400);
        }

        $stmt = $conn->prepare("SELECT subject_id, subject_name 
                            FROM subject 
                            WHERE grade_id = ?");
        $stmt->bind_param("i", $gradeId);
        $stmt->execute();
        $result = $stmt->get_result();

        return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    });
    $group->get('/topic', function (Request $req, Response $res) {
        $conn = $GLOBALS['conn'];
        $subjectId = $req->getQueryParams()['subject_id'] ?? null;

        if (!$subjectId) {
            return jsonError($res, "กรุณาระบุ subject_id", 400);
        }

        $stmt = $conn->prepare("SELECT topic_id, topic_name 
                            FROM topic 
                            WHERE subject_id = ?");
        $stmt->bind_param("i", $subjectId);
        $stmt->execute();
        $result = $stmt->get_result();

        return jsonSuccess($res, $result->fetch_all(MYSQLI_ASSOC));
    });
};
