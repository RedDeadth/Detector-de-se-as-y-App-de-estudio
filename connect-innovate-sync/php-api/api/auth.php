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
$action = $_GET['action'] ?? '';

switch ($method) {
    case 'POST':
        if ($action === 'register') {
            handleRegister($conn);
        } elseif ($action === 'login') {
            handleLogin($conn);
        } elseif ($action === 'logout') {
            handleLogout();
        }
        break;
    
    case 'GET':
        if ($action === 'current') {
            handleGetCurrentUser($conn);
        }
        break;
    
    case 'PUT':
        if ($action === 'approve') {
            handleApproveUser($conn);
        }
        break;
    
    case 'DELETE':
        if ($action === 'reject') {
            handleRejectUser($conn);
        }
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleRegister($conn) {
    $data = getJSONInput();
    
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    $role = $data['role'] ?? '';
    
    if (empty($email) || empty($password) || empty($role)) {
        sendResponse(['error' => 'Todos los campos son requeridos'], 400);
    }
    
    // Check if user exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        sendResponse(['error' => 'El email ya está registrado'], 400);
    }
    
    // Insert new user
    $id = generateUUID();
    $approved = ($role === 'admin') ? 1 : 0;
    
    $stmt = $conn->prepare("INSERT INTO users (id, email, password, role, approved) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssi", $id, $email, $password, $role, $approved);
    
    if ($stmt->execute()) {
        $user = [
            'id' => $id,
            'email' => $email,
            'role' => $role,
            'approved' => (bool)$approved
        ];
        sendResponse(['user' => $user], 201);
    } else {
        sendResponse(['error' => 'Error al registrar usuario'], 500);
    }
}

function handleLogin($conn) {
    $data = getJSONInput();
    
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        sendResponse(['error' => 'Email y contraseña son requeridos'], 400);
    }
    
    $stmt = $conn->prepare("SELECT id, email, password, role, approved FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        sendResponse(['error' => 'Credenciales inválidas'], 401);
    }
    
    $user = $result->fetch_assoc();
    
    if ($user['password'] !== $password) {
        sendResponse(['error' => 'Credenciales inválidas'], 401);
    }
    
    if (!$user['approved'] && $user['role'] !== 'admin') {
        sendResponse(['error' => 'Tu cuenta aún no ha sido aprobada por un administrador'], 403);
    }
    
    // Start session
    session_start();
    $_SESSION['user_id'] = $user['id'];
    
    unset($user['password']);
    $user['approved'] = (bool)$user['approved'];
    
    sendResponse(['user' => $user]);
}

function handleLogout() {
    session_start();
    session_destroy();
    sendResponse(['message' => 'Logout successful']);
}

function handleGetCurrentUser($conn) {
    session_start();
    
    if (!isset($_SESSION['user_id'])) {
        sendResponse(['user' => null]);
    }
    
    $userId = $_SESSION['user_id'];
    
    $stmt = $conn->prepare("SELECT id, email, role, approved FROM users WHERE id = ?");
    $stmt->bind_param("s", $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        sendResponse(['user' => null]);
    }
    
    $user = $result->fetch_assoc();
    $user['approved'] = (bool)$user['approved'];
    
    sendResponse(['user' => $user]);
}

function handleApproveUser($conn) {
    $data = getJSONInput();
    $userId = $data['userId'] ?? '';
    
    if (empty($userId)) {
        sendResponse(['error' => 'User ID requerido'], 400);
    }
    
    $stmt = $conn->prepare("UPDATE users SET approved = 1 WHERE id = ?");
    $stmt->bind_param("s", $userId);
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Usuario aprobado']);
    } else {
        sendResponse(['error' => 'Error al aprobar usuario'], 500);
    }
}

function handleRejectUser($conn) {
    $userId = $_GET['userId'] ?? '';
    
    if (empty($userId)) {
        sendResponse(['error' => 'User ID requerido'], 400);
    }
    
    $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
    $stmt->bind_param("s", $userId);
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Usuario rechazado']);
    } else {
        sendResponse(['error' => 'Error al rechazar usuario'], 500);
    }
}

$conn->close();
?>
