<?php
function jsonSuccess($res, $data, $code = 200)
{
    $res->getBody()->write(json_encode([
        'success' => true,
        'data' => $data
    ]));
    return $res->withHeader('Content-Type', 'application/json')->withStatus($code);
}

function jsonError($res, $message, $code = 400)
{
    $res->getBody()->write(json_encode([
        'success' => false,
        'error' => $message
    ]));
    return $res->withHeader('Content-Type', 'application/json')->withStatus($code);
}
