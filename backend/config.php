<?php
// Configuracion de conexion a la base de datos del prototipo UPG-FIS
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') { exit; }

// Opcional: backend/config.local.php puede devolver ['host'=>..,'port'=>..,'name'=>..,'user'=>..,'pass'=>..]
$localFile = __DIR__ . '/config.local.php';
$local = is_file($localFile) ? (array)require $localFile : [];

define('DB_HOST', $local['host'] ?? '127.0.0.1');
define('DB_PORT', (string)($local['port'] ?? '3306'));
define('DB_NAME', $local['name'] ?? 'upg_fis_academico');
define('DB_USER', $local['user'] ?? 'root');
define('DB_PASS', (string)($local['pass'] ?? ''));

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
    return $pdo;
}
function body(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $_POST;
}
function out($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function audit(string $accion, string $modulo): void {
    $u = $_SERVER['HTTP_X_USUARIO'] ?? 'sistema';
    db()->prepare('INSERT INTO auditoria (usuario,accion,modulo,ip) VALUES (?,?,?,?)')
        ->execute([$u, $accion, $modulo, $_SERVER['REMOTE_ADDR'] ?? '']);
}
