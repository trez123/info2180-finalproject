<?php
// Names of all users, for the "Assigned To" dropdown. Any logged in user may call it.
require __DIR__ . '/common.php';
require_login();

$rows = $conn->query('SELECT id, firstname, lastname FROM Users ORDER BY firstname, lastname')->fetchAll();
out(['users' => $rows]);
