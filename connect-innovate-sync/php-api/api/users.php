<?php
// CORS headers must be sent first
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGetUsers($conn);
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleGetUsers($conn) {
    $role = $_GET['role'] ?? '';
    $approved = $_GET['approved'] ?? '';
    
    $query = "SELECT id, email, role, approved, created_at, updated_at FROM users WHERE 1=1";
    $params = [];
    $types = "";
    
    if (!empty($role)) {
        $query .= " AND role = ?";
        $params[] = $role;
        $types .= "s";
    }
    
    if ($approved !== '') {
        $query .= " AND approved = ?";
        $params[] = (int)$approved;
        $types .= "i";
    }
    
    $query .= " ORDER BY created_at DESC";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($query);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($query);
    }
    
    $users = [];
    while ($row = $result->fetch_assoc()) {
        $row['approved'] = (bool)$row['approved'];
        $users[] = $row;
    }
    
    sendResponse(['users' => $users]);
}

$conn->close();
?>
