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
        handleGetMessages($conn);
        break;
    
    case 'POST':
        handleCreateMessage($conn);
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleGetMessages($conn) {
    $matchId = $_GET['matchId'] ?? '';
    
    if (empty($matchId)) {
        sendResponse(['error' => 'Match ID requerido'], 400);
    }
    
    $stmt = $conn->prepare("SELECT * FROM chat_messages WHERE match_id = ? ORDER BY created_at ASC");
    $stmt->bind_param("s", $matchId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $messages = [];
    while ($row = $result->fetch_assoc()) {
        $messages[] = $row;
    }
    
    sendResponse(['messages' => $messages]);
}

function handleCreateMessage($conn) {
    $data = getJSONInput();
    
    $id = generateUUID();
    $matchId = $data['matchId'] ?? '';
    $senderId = $data['senderId'] ?? '';
    $message = $data['message'] ?? '';
    
    if (empty($matchId) || empty($senderId) || empty($message)) {
        sendResponse(['error' => 'Todos los campos son requeridos'], 400);
    }
    
    $stmt = $conn->prepare("INSERT INTO chat_messages (id, match_id, sender_id, message) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $id, $matchId, $senderId, $message);
    
    if ($stmt->execute()) {
        $msg = [
            'id' => $id,
            'matchId' => $matchId,
            'senderId' => $senderId,
            'message' => $message,
            'created_at' => date('Y-m-d H:i:s')
        ];
        sendResponse(['message' => $msg], 201);
    } else {
        sendResponse(['error' => 'Error al crear mensaje'], 500);
    }
}

$conn->close();
?>
