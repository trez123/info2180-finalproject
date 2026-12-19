<?php
require __DIR__ . '/common.php';
require_admin();
require_post();

$first = clean($_POST['firstname'] ?? '');
$last  = clean($_POST['lastname'] ?? '');
$email = clean($_POST['email'] ?? '');
$pass  = (string)($_POST['password'] ?? '');
$role  = clean($_POST['role'] ?? '');

$errors = [];
if ($first === '' || mb_strlen($first) > 50) $errors[] = 'First name is required (max 50 characters).';
if ($last === ''  || mb_strlen($last) > 50)  $errors[] = 'Last name is required (max 50 characters).';
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) $errors[] = 'Enter a valid email address.';
// at least 8 chars, one digit, one lowercase letter, one capital letter
if (!preg_match('/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/', $pass)) {
    $errors[] = 'Password needs 8+ characters with a number, a lowercase letter and a capital letter.';
}
if (!in_array($role, ['Admin', 'Member'], true)) $errors[] = 'Choose a role.';

if (!$errors) {
    $stmt = $conn->prepare('SELECT id FROM Users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    if ($stmt->fetch()) $errors[] = 'A user with that email already exists.';
}
if ($errors) out(['errors' => $errors], 422);

$stmt = $conn->prepare('INSERT INTO Users (firstname, lastname, password, email, role, created_at)
                        VALUES (:f, :l, :p, :e, :r, :c)');
$stmt->execute([
    ':f' => $first, ':l' => $last, ':p' => password_hash($pass, PASSWORD_DEFAULT),
    ':e' => $email, ':r' => $role, ':c' => now(),
]);
out(['success' => true, 'message' => 'User added successfully.']);
