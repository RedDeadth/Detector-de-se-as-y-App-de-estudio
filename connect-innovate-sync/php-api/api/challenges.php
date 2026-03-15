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
        handleGetChallenges($conn);
        break;
    
    case 'POST':
        handleCreateChallenge($conn);
        break;
    
    case 'PUT':
        handleUpdateChallenge($conn);
        break;
    
    case 'DELETE':
        handleDeleteChallenge($conn);
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleGetChallenges($conn) {
    $companyId = $_GET['companyId'] ?? '';
    $approved = $_GET['approved'] ?? '';
    
    $query = "SELECT * FROM challenges WHERE 1=1";
    $params = [];
    $types = "";
    
    if (!empty($companyId)) {
        $query .= " AND company_id = ?";
        $params[] = $companyId;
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
    
    $challenges = [];
    while ($row = $result->fetch_assoc()) {
        $row['palabras_clave'] = json_decode($row['palabras_clave']);
        $row['approved'] = (bool)$row['approved'];
        $challenges[] = $row;
    }
    
    sendResponse(['challenges' => $challenges]);
}

function handleCreateChallenge($conn) {
    $data = getJSONInput();
    
    $id = generateUUID();
    $companyId = $data['companyId'] ?? '';
    $titulo = $data['titulo'] ?? '';
    $descripcion = $data['descripcion'] ?? '';
    $impacto = $data['impacto'] ?? '';
    $intentosPrevios = $data['intentos_previos'] ?? '';
    $solucionImaginada = $data['solucion_imaginada'] ?? '';
    $palabrasClave = json_encode($data['palabras_clave'] ?? []);
    $adjuntoUrl = $data['adjunto_url'] ?? null;
    $approved = 0;
    
    $stmt = $conn->prepare("INSERT INTO challenges (id, company_id, titulo, descripcion, impacto, intentos_previos, solucion_imaginada, palabras_clave, adjunto_url, approved) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssssssssi", $id, $companyId, $titulo, $descripcion, $impacto, $intentosPrevios, $solucionImaginada, $palabrasClave, $adjuntoUrl, $approved);
    
    if ($stmt->execute()) {
        $challenge = [
            'id' => $id,
            'companyId' => $companyId,
            'titulo' => $titulo,
            'descripcion' => $descripcion,
            'impacto' => $impacto,
            'intentos_previos' => $intentosPrevios,
            'solucion_imaginada' => $solucionImaginada,
            'palabras_clave' => json_decode($palabrasClave),
            'adjunto_url' => $adjuntoUrl,
            'approved' => false
        ];
        sendResponse(['challenge' => $challenge], 201);
    } else {
        sendResponse(['error' => 'Error al crear desafío'], 500);
    }
}

function handleUpdateChallenge($conn) {
    $data = getJSONInput();
    $action = $_GET['action'] ?? '';
    
    if ($action === 'approve') {
        $id = $data['id'] ?? '';
        $stmt = $conn->prepare("UPDATE challenges SET approved = 1 WHERE id = ?");
        $stmt->bind_param("s", $id);
    } else {
        $id = $data['id'] ?? '';
        $titulo = $data['titulo'] ?? '';
        $descripcion = $data['descripcion'] ?? '';
        $impacto = $data['impacto'] ?? '';
        $intentosPrevios = $data['intentos_previos'] ?? '';
        $solucionImaginada = $data['solucion_imaginada'] ?? '';
        $palabrasClave = json_encode($data['palabras_clave'] ?? []);
        $adjuntoUrl = $data['adjunto_url'] ?? null;
        
        $stmt = $conn->prepare("UPDATE challenges SET titulo = ?, descripcion = ?, impacto = ?, intentos_previos = ?, solucion_imaginada = ?, palabras_clave = ?, adjunto_url = ? WHERE id = ?");
        $stmt->bind_param("ssssssss", $titulo, $descripcion, $impacto, $intentosPrevios, $solucionImaginada, $palabrasClave, $adjuntoUrl, $id);
    }
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Desafío actualizado']);
    } else {
        sendResponse(['error' => 'Error al actualizar desafío'], 500);
    }
}

function handleDeleteChallenge($conn) {
    $id = $_GET['id'] ?? '';
    
    if (empty($id)) {
        sendResponse(['error' => 'ID requerido'], 400);
    }
    
    $stmt = $conn->prepare("DELETE FROM challenges WHERE id = ?");
    $stmt->bind_param("s", $id);
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Desafío eliminado']);
    } else {
        sendResponse(['error' => 'Error al eliminar desafío'], 500);
    }
}

$conn->close();
?>
