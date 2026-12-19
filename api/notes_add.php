<?php
require __DIR__ . '/common.php';
require_login();
require_post();

$contact = (int)($_POST['contact_id'] ?? 0);
$comment = clean($_POST['comment'] ?? '');

if ($comment === '')            out(['errors' => ['Write a note before saving.']], 422);
if (mb_strlen($comment) > 2000) out(['errors' => ['Notes can be at most 2000 characters.']], 422);

$stmt = $conn->prepare('SELECT id FROM Contacts WHERE id = :id');
$stmt->execute([':id' => $contact]);
if (!$stmt->fetch()) out(['error' => 'Contact not found.'], 404);

$t = now();
$stmt = $conn->prepare('INSERT INTO Notes (contact_id, comment, created_by, created_at) VALUES (:c, :m, :u, :t)');
$stmt->execute([':c' => $contact, ':m' => $comment, ':u' => $_SESSION['user_id'], ':t' => $t]);

// adding a note also bumps the contact's updated_at
$stmt = $conn->prepare('UPDATE Contacts SET updated_at = :t WHERE id = :id');
$stmt->execute([':t' => $t, ':id' => $contact]);

out(['success' => true]);
