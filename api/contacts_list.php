<?php
require __DIR__ . '/common.php';
require_login();

$filter = $_GET['filter'] ?? 'all';
$sql = 'SELECT id, title, firstname, lastname, email, company, type FROM Contacts';
$params = [];

if ($filter === 'sales')        { $sql .= ' WHERE type = :t'; $params[':t'] = 'Sales Lead'; }
elseif ($filter === 'support')  { $sql .= ' WHERE type = :t'; $params[':t'] = 'Support'; }
elseif ($filter === 'mine')     { $sql .= ' WHERE assigned_to = :u'; $params[':u'] = $_SESSION['user_id']; }
$sql .= ' ORDER BY created_at DESC, id DESC';

$stmt = $conn->prepare($sql);
$stmt->execute($params);
out(['contacts' => $stmt->fetchAll()]);
