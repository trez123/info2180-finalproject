<?php
require __DIR__ . '/common.php';
require_login();

$id = (int)($_GET['id'] ?? 0);

$stmt = $conn->prepare(
    'SELECT c.id, c.title, c.firstname, c.lastname, c.email, c.telephone, c.company, c.type,
            c.created_at, c.updated_at, c.assigned_to,
            cb.firstname AS cb_first, cb.lastname AS cb_last,
            a.firstname  AS as_first, a.lastname  AS as_last
     FROM Contacts c
     LEFT JOIN Users cb ON cb.id = c.created_by
     LEFT JOIN Users a  ON a.id  = c.assigned_to
     WHERE c.id = :id');
$stmt->execute([':id' => $id]);
$c = $stmt->fetch();
if (!$c) out(['error' => 'Contact not found.'], 404);

$stmt = $conn->prepare(
    'SELECT n.id, n.comment, n.created_at, u.firstname, u.lastname
     FROM Notes n LEFT JOIN Users u ON u.id = n.created_by
     WHERE n.contact_id = :id ORDER BY n.created_at ASC, n.id ASC');
$stmt->execute([':id' => $id]);

out([
    'contact' => [
        'id' => (int)$c['id'], 'title' => $c['title'], 'firstname' => $c['firstname'], 'lastname' => $c['lastname'],
        'email' => $c['email'], 'telephone' => $c['telephone'], 'company' => $c['company'], 'type' => $c['type'],
        'created_at' => $c['created_at'], 'updated_at' => $c['updated_at'],
        'created_by' => trim($c['cb_first'] . ' ' . $c['cb_last']),
        'assigned_to' => trim($c['as_first'] . ' ' . $c['as_last']),
        'assigned_to_id' => $c['assigned_to'] !== null ? (int)$c['assigned_to'] : null,
    ],
    'notes' => $stmt->fetchAll(),
    'me' => (int)$_SESSION['user_id'],
]);
