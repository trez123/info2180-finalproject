<?php
require __DIR__ . '/common.php';
if (empty($_SESSION['user_id'])) out(['loggedIn' => false]);
out([
    'loggedIn' => true,
    'id'       => (int)$_SESSION['user_id'],
    'name'     => $_SESSION['name'],
    'role'     => $_SESSION['role'],
]);
