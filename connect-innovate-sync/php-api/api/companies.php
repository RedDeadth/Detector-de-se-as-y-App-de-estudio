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
        handleGetCompanies($conn);
        break;
    
    case 'POST':
        handleCreateCompany($conn);
        break;
    
    case 'PUT':
        handleUpdateCompany($conn);
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleGetCompanies($conn) {
    $userId = $_GET['userId'] ?? '';
    
    if (!empty($userId)) {
        $stmt = $conn->prepare("SELECT * FROM company_profiles WHERE user_id = ?");
        $stmt->bind_param("s", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            sendResponse(['profile' => null]);
        }
        
        $profile = $result->fetch_assoc();
        if ($profile['dias_interes']) {
            $profile['dias_interes'] = json_decode($profile['dias_interes']);
        }
        
        sendResponse(['profile' => $profile]);
    } else {
        $result = $conn->query("SELECT * FROM company_profiles ORDER BY created_at DESC");
        
        $profiles = [];
        while ($row = $result->fetch_assoc()) {
            if ($row['dias_interes']) {
                $row['dias_interes'] = json_decode($row['dias_interes']);
            }
            $profiles[] = $row;
        }
        
        sendResponse(['profiles' => $profiles]);
    }
}

function handleCreateCompany($conn) {
    $data = getJSONInput();
    
    $id = generateUUID();
    $userId = $data['userId'] ?? '';
    $companyType = $data['companyType'] ?? '';
    $unidadAcademica = $data['unidad_academica'] ?? null;
    $unidadInvestigacion = $data['unidad_investigacion'] ?? null;
    $organizacion = $data['organizacion'] ?? null;
    $diasInteres = isset($data['dias_interes']) ? json_encode($data['dias_interes']) : null;
    
    $stmt = $conn->prepare("INSERT INTO company_profiles (id, user_id, company_type, unidad_academica, unidad_investigacion, organizacion, dias_interes) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssssss", $id, $userId, $companyType, $unidadAcademica, $unidadInvestigacion, $organizacion, $diasInteres);
    
    if ($stmt->execute()) {
        $profile = [
            'id' => $id,
            'userId' => $userId,
            'companyType' => $companyType,
            'unidad_academica' => $unidadAcademica,
            'unidad_investigacion' => $unidadInvestigacion,
            'organizacion' => $organizacion,
            'dias_interes' => $diasInteres ? json_decode($diasInteres) : null
        ];
        sendResponse(['profile' => $profile], 201);
    } else {
        sendResponse(['error' => 'Error al crear perfil'], 500);
    }
}

function handleUpdateCompany($conn) {
    $data = getJSONInput();
    
    $id = $data['id'] ?? '';
    $companyType = $data['companyType'] ?? '';
    $unidadAcademica = $data['unidad_academica'] ?? null;
    $unidadInvestigacion = $data['unidad_investigacion'] ?? null;
    $organizacion = $data['organizacion'] ?? null;
    $diasInteres = isset($data['dias_interes']) ? json_encode($data['dias_interes']) : null;
    
    $stmt = $conn->prepare("UPDATE company_profiles SET company_type = ?, unidad_academica = ?, unidad_investigacion = ?, organizacion = ?, dias_interes = ? WHERE id = ?");
    $stmt->bind_param("ssssss", $companyType, $unidadAcademica, $unidadInvestigacion, $organizacion, $diasInteres, $id);
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Perfil actualizado']);
    } else {
        sendResponse(['error' => 'Error al actualizar perfil'], 500);
    }
}

$conn->close();
?>
