<?php
require __DIR__ . '/common.php';
require_post();

$email    = clean($_POST['email'] ?? '');
$password = (string)($_POST['password'] ?? '');

if ($email === '' || $password === '') out(['error' => 'Enter your email and password.'], 422);

$stmt = $conn->prepare('SELECT id, firstname, lastname, password, role FROM Users WHERE email = :email');
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    out(['error' => 'Invalid email or password.'], 401);
}

session_regenerate_id(true);
$_SESSION['user_id'] = (int)$user['id'];
$_SESSION['role']    = $user['role'];
$_SESSION['name']    = $user['firstname'] . ' ' . $user['lastname'];

out(['success' => true, 'id' => (int)$user['id'], 'name' => $_SESSION['name'], 'role' => $user['role']]);
