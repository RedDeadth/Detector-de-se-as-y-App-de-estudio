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
        handleGetMatches($conn);
        break;
    
    case 'POST':
        $action = $_GET['action'] ?? '';
        if ($action === 'execute') {
            handleExecuteMatching($conn);
        } else {
            handleCreateMatch($conn);
        }
        break;
    
    case 'PUT':
        handleUpdateMatch($conn);
        break;
    
    default:
        sendResponse(['error' => 'Method not allowed'], 405);
}

function handleGetMatches($conn) {
    $challengeId = $_GET['challengeId'] ?? '';
    $researcherId = $_GET['researcherId'] ?? '';
    
    $query = "SELECT * FROM matches WHERE 1=1";
    $params = [];
    $types = "";
    
    if (!empty($challengeId)) {
        $query .= " AND challenge_id = ?";
        $params[] = $challengeId;
        $types .= "s";
    }
    
    if (!empty($researcherId)) {
        $query .= " AND researcher_id = ?";
        $params[] = $researcherId;
        $types .= "s";
    }
    
    $query .= " ORDER BY score DESC, created_at DESC";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($query);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($query);
    }
    
    $matches = [];
    while ($row = $result->fetch_assoc()) {
        $matches[] = $row;
    }
    
    sendResponse(['matches' => $matches]);
}

function handleCreateMatch($conn) {
    $data = getJSONInput();
    
    $id = generateUUID();
    $challengeId = $data['challengeId'] ?? '';
    $researcherId = $data['researcherId'] ?? '';
    $score = $data['score'] ?? 0;
    $status = $data['status'] ?? 'matched';
    
    $stmt = $conn->prepare("INSERT INTO matches (id, challenge_id, researcher_id, score, status) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssis", $id, $challengeId, $researcherId, $score, $status);
    
    if ($stmt->execute()) {
        $match = [
            'id' => $id,
            'challengeId' => $challengeId,
            'researcherId' => $researcherId,
            'score' => $score,
            'status' => $status
        ];
        sendResponse(['match' => $match], 201);
    } else {
        sendResponse(['error' => 'Error al crear match'], 500);
    }
}

function handleUpdateMatch($conn) {
    $data = getJSONInput();
    
    $id = $data['id'] ?? '';
    $status = $data['status'] ?? '';
    
    if (empty($id) || empty($status)) {
        sendResponse(['error' => 'ID y status son requeridos'], 400);
    }
    
    $stmt = $conn->prepare("UPDATE matches SET status = ? WHERE id = ?");
    $stmt->bind_param("ss", $status, $id);
    
    if ($stmt->execute()) {
        sendResponse(['message' => 'Match actualizado']);
    } else {
        sendResponse(['error' => 'Error al actualizar match'], 500);
    }
}

function handleExecuteMatching($conn) {
    // Get approved challenges
    $challengesResult = $conn->query("SELECT * FROM challenges WHERE approved = 1");
    $challenges = [];
    while ($row = $challengesResult->fetch_assoc()) {
        $row['palabras_clave'] = json_decode($row['palabras_clave'], true);
        $challenges[] = $row;
    }
    
    // Get all researchers
    $researchersResult = $conn->query("SELECT * FROM researcher_profiles");
    $researchers = [];
    while ($row = $researchersResult->fetch_assoc()) {
        $row['palabras_clave'] = json_decode($row['palabras_clave'], true);
        $row['tipos_proyectos'] = json_decode($row['tipos_proyectos'], true);
        $researchers[] = $row;
    }
    
    $newMatches = [];
    $MINIMUM_SCORE = 20;
    
    foreach ($challenges as $challenge) {
        foreach ($researchers as $researcher) {
            $score = calculateMatchScore($challenge, $researcher);
            
            if ($score >= $MINIMUM_SCORE) {
                // Check if match exists
                $stmt = $conn->prepare("SELECT id FROM matches WHERE challenge_id = ? AND researcher_id = ?");
                $stmt->bind_param("ss", $challenge['id'], $researcher['id']);
                $stmt->execute();
                $result = $stmt->get_result();
                
                if ($result->num_rows === 0) {
                    $matchId = generateUUID();
                    $status = 'matched';
                    
                    $insertStmt = $conn->prepare("INSERT INTO matches (id, challenge_id, researcher_id, score, status) VALUES (?, ?, ?, ?, ?)");
                    $insertStmt->bind_param("sssis", $matchId, $challenge['id'], $researcher['id'], $score, $status);
                    $insertStmt->execute();
                    
                    $newMatches[] = [
                        'id' => $matchId,
                        'challengeId' => $challenge['id'],
                        'researcherId' => $researcher['id'],
                        'score' => $score,
                        'status' => $status
                    ];
                }
            }
        }
    }
    
    sendResponse(['matches' => $newMatches, 'count' => count($newMatches)]);
}

function calculateMatchScore($challenge, $researcher) {
    $score = 0;
    
    // Keywords matching (50 points max)
    $challengeKeywords = array_map('strtolower', $challenge['palabras_clave']);
    $researcherKeywords = array_map('strtolower', $researcher['palabras_clave']);
    
    $keywordMatches = 0;
    foreach ($challengeKeywords as $ck) {
        foreach ($researcherKeywords as $rk) {
            if (strpos($rk, $ck) !== false || strpos($ck, $rk) !== false) {
                $keywordMatches++;
                break;
            }
        }
    }
    $score += min($keywordMatches * 10, 50);
    
    // Description matching (30 points max)
    $challengeDesc = strtolower($challenge['descripcion']);
    $researcherProblems = strtolower($researcher['problemas_que_pueden_resolver']);
    
    $descWords = array_filter(explode(' ', $challengeDesc), function($w) { return strlen($w) > 4; });
    $problemWords = array_filter(explode(' ', $researcherProblems), function($w) { return strlen($w) > 4; });
    
    $descMatches = 0;
    foreach ($descWords as $dw) {
        foreach ($problemWords as $pw) {
            if (strpos($pw, $dw) !== false || strpos($dw, $pw) !== false) {
                $descMatches++;
                break;
            }
        }
    }
    $score += min($descMatches * 2, 30);
    
    // Solution vs project types (20 points max)
    $solutionWords = explode(' ', strtolower($challenge['solucion_imaginada']));
    $projectTypes = array_map('strtolower', $researcher['tipos_proyectos']);
    
    $typeMatches = 0;
    foreach ($solutionWords as $sw) {
        foreach ($projectTypes as $pt) {
            if (strpos($pt, $sw) !== false || strpos($sw, $pt) !== false) {
                $typeMatches++;
                break;
            }
        }
    }
    $score += min($typeMatches * 5, 20);
    
    return $score;
}

$conn->close();
?>
