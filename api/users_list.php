<?php
require __DIR__ . '/common.php';
require_admin();

$rows = $conn->query('SELECT id, firstname, lastname, email, role, created_at FROM Users ORDER BY created_at DESC, id DESC')->fetchAll();
out(['users' => $rows]);
