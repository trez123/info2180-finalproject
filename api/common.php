<?php
session_start();
header('Content-Type: application/json');
require __DIR__ . '/db.php';

function out($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function require_login() {
    if (empty($_SESSION['user_id'])) out(['error' => 'Please log in.'], 401);
}

function require_admin() {
    require_login();
    if (($_SESSION['role'] ?? '') !== 'Admin') out(['error' => 'Admins only.'], 403);
}

function require_post() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['error' => 'POST required.'], 405);
}

function clean($v) {
    $v = trim((string)$v);
    $v = strip_tags($v);
    return preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $v);
}

function now() { return date('Y-m-d H:i:s'); }
