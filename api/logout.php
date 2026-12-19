<?php
require __DIR__ . '/common.php';
$_SESSION = [];
session_destroy();
out(['success' => true]);
