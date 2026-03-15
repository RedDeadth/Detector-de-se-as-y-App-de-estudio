<?php
// Simple test file to verify API is working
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

echo json_encode([
    'status' => 'ok',
    'message' => 'API is working!',
    'php_version' => phpversion(),
    'timestamp' => date('Y-m-d H:i:s'),
    'cors_enabled' => true,
    'request_method' => $_SERVER['REQUEST_METHOD']
]);
?>
