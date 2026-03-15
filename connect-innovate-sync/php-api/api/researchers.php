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
        handleGetResearchers($conn);
        break;
    
    case 'POST':
        handleCreateResearcher($conn);
        break;
    
    case 'PUT':
        handleUpdateResearcher($conn);
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleGetResearchers($conn) {
    $userId = $_GET['userId'] ?? '';
    
    if (!empty($userId)) {
        $stmt = $conn->prepare("SELECT * FROM researcher_profiles WHERE user_id = ?");
        $stmt->bind_param("s", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            sendResponse(['profile' => null]);
        }
        
        $profile = $result->fetch_assoc();
        $profile['tipos_proyectos'] = json_decode($profile['tipos_proyectos']);
        $profile['equipamiento'] = json_decode($profile['equipamiento']);
        $profile['palabras_clave'] = json_decode($profile['palabras_clave']);
        
        sendResponse(['profile' => $profile]);
    } else {
        $result = $conn->query("SELECT * FROM researcher_profiles ORDER BY created_at DESC");
        
        $profiles = [];
        while ($row = $result->fetch_assoc()) {
            $row['tipos_proyectos'] = json_decode($row['tipos_proyectos']);
            $row['equipamiento'] = json_decode($row['equipamiento']);
            $row['palabras_clave'] = json_decode($row['palabras_clave']);
            $profiles[] = $row;
        }
        
        sendResponse(['profiles' => $profiles]);
    }
}

function handleCreateResearcher($conn) {
    $data = getJSONInput();
    
    $id = generateUUID();
    $userId = $data['userId'] ?? '';
    $descripcionCapacidad = $data['descripcion_capacidad'] ?? '';
    $problemasResolver = $data['problemas_que_pueden_resolver'] ?? '';
    $tiposProyectos = json_encode($data['tipos_proyectos'] ?? []);
    $equipamiento = json_encode($data['equipamiento'] ?? []);
    $clave = $data['clave'] ?? '';
    $palabrasClave = json_encode($data['palabras_clave'] ?? []);
    
    $stmt = $conn->prepare("INSERT INTO researcher_profiles (id, user_id, descripcion_capacidad, problemas_que_pueden_resolver, tipos_proyectos, equipamiento, clave, palabras_clave) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssssss", $id, $userId, $descripcionCapacidad, $problemasResolver, $tiposProyectos, $equipamiento, $clave, $palabrasClave);
    
    if ($stmt->execute()) {
        $profile = [
            'id' => $id,
            'userId' => $userId,
            'descripcion_capacidad' => $descripcionCapacidad,
            'problemas_que_pueden_resolver' => $problemasResolver,
            'tipos_proyectos' => json_decode($tiposProyectos),
            'equipamiento' => json_decode($equipamiento),
            'clave' => $clave,
            'palabras_clave' => json_decode($palabrasClave)
        ];
        sendResponse(['profile' => $profile], 201);
    } else {
        sendResponse(['error' => 'Error al crear perfil'], 500);
    }
}

function handleUpdateResearcher($conn) {
    $data = getJSONInput();
    
    $id = $data['id'] ?? '';
    $descripcionCapacidad = $data['descripcion_capacidad'] ?? '';
    $problemasResolver = $data['problemas_que_pueden_resolver'] ?? '';
    $tiposProyectos = json_encode($data['tipos_proyectos'] ?? []);
    $equipamiento = json_encode($data['equipamiento'] ?? []);
    $clave = $data['clave'] ?? '';
    $palabrasClave = json_encode($data['palabras_clave'] ?? []);
    
    $stmt = $conn->prepare("UPDATE researcher_profiles SET descripcion_capacidad = ?, problemas_que_pueden_resolver = ?, tipos_proyectos = ?, equipamiento = ?, clave = ?, palabras_clave = ? WHERE id = ?");
    $stmt->bind_param("sssssss", $descripcionCapacidad, $problemasResolver, $tiposProyectos, $equipamiento, $clave, $palabrasClave, $id);
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Perfil actualizado']);
    } else {
        sendResponse(['error' => 'Error al actualizar perfil'], 500);
    }
}

$conn->close();
?>
