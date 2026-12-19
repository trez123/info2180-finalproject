<?php
require __DIR__ . '/common.php';
require_login();
require_post();

$id     = (int)($_POST['id'] ?? 0);
$action = clean($_POST['action'] ?? '');

$stmt = $conn->prepare('SELECT id, type FROM Contacts WHERE id = :id');
$stmt->execute([':id' => $id]);
$c = $stmt->fetch();
if (!$c) out(['error' => 'Contact not found.'], 404);

if ($action === 'assign') {
    $stmt = $conn->prepare('UPDATE Contacts SET assigned_to = :u, updated_at = :t WHERE id = :id');
    $stmt->execute([':u' => $_SESSION['user_id'], ':t' => now(), ':id' => $id]);
} elseif ($action === 'switch') {
    $new = $c['type'] === 'Sales Lead' ? 'Support' : 'Sales Lead';
    $stmt = $conn->prepare('UPDATE Contacts SET type = :ty, updated_at = :t WHERE id = :id');
    $stmt->execute([':ty' => $new, ':t' => now(), ':id' => $id]);
} else {
    out(['error' => 'Unknown action.'], 422);
}
out(['success' => true]);
