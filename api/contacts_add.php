<?php
require __DIR__ . '/common.php';
require_login();
require_post();

$title    = clean($_POST['title'] ?? '');
$first    = clean($_POST['firstname'] ?? '');
$last     = clean($_POST['lastname'] ?? '');
$email    = clean($_POST['email'] ?? '');
$tel      = clean($_POST['telephone'] ?? '');
$company  = clean($_POST['company'] ?? '');
$type     = clean($_POST['type'] ?? '');
$assigned = (int)($_POST['assigned_to'] ?? 0);

$errors = [];
if (!in_array($title, ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'], true)) $errors[] = 'Choose a title.';
if ($first === '' || mb_strlen($first) > 50) $errors[] = 'First name is required (max 50 characters).';
if ($last === ''  || mb_strlen($last) > 50)  $errors[] = 'Last name is required (max 50 characters).';
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) $errors[] = 'Enter a valid email address.';
if ($tel !== '' && !preg_match('/^[0-9+()\-\s]{7,30}$/', $tel)) $errors[] = 'Telephone may only contain digits, spaces, + ( ) and -.';
if ($company === '' || mb_strlen($company) > 100) $errors[] = 'Company is required (max 100 characters).';
if (!in_array($type, ['Sales Lead', 'Support'], true)) $errors[] = 'Choose a type.';

$stmt = $conn->prepare('SELECT id FROM Users WHERE id = :id');
$stmt->execute([':id' => $assigned]);
if (!$stmt->fetch()) $errors[] = 'Choose who the contact is assigned to.';

if ($errors) out(['errors' => $errors], 422);

$stmt = $conn->prepare('INSERT INTO Contacts (title, firstname, lastname, email, telephone, company, type, assigned_to, created_by, created_at, updated_at)
                        VALUES (:ti, :f, :l, :e, :te, :co, :ty, :a, :cb, :c, :c)');
$stmt->execute([
    ':ti' => $title, ':f' => $first, ':l' => $last, ':e' => $email, ':te' => $tel, ':co' => $company,
    ':ty' => $type, ':a' => $assigned, ':cb' => $_SESSION['user_id'], ':c' => now(),
]);
out(['success' => true, 'id' => (int)$conn->lastInsertId(), 'message' => 'Contact added successfully.']);
