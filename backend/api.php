<?php
require __DIR__ . '/config.php';
$method = $_SERVER['REQUEST_METHOD'];
$path = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$path = preg_replace('#^.*/api\.php/?#', '', $path);
$parts = explode('/', trim($path, '/'));
$resource = $parts[0] ?? '';
$id = $parts[1] ?? null;
if ($resource === '') {
  $qs = $_SERVER['QUERY_STRING'] ?? '';
  if ($qs !== '') {
    $first = explode('&', $qs)[0];
    $segs = explode('/', explode('=', $first)[0]);
    $resource = $segs[0];
    $id = $id ?? ($segs[1] ?? null);
  }
}
$b = body();
$codigo = $b['codigo'] ?? $_GET['codigo'] ?? 'MG-2026-014';

try {
  switch ($resource) {
    case 'login':
      $u = db()->prepare('SELECT u.codigo,u.nombre,r.nombre rol,u.estado,u.clave_hash FROM usuarios u JOIN roles r ON r.id=u.rol_id WHERE u.codigo=?');
      $u->execute([strtoupper($b['codigo'] ?? '')]);
      $row = $u->fetch();
      if (!$row || !password_verify((string)($b['clave'] ?? ''), $row['clave_hash'])) out(['error'=>'Credenciales invalidas'], 401);
      if ($row['estado'] !== 'Activo') out(['error'=>'Cuenta no activa'], 403);
      unset($row['clave_hash']);
      audit('Inicio de sesion','Usuarios');
      out(['data'=>$row]);
    case 'usuarios':
      if ($method === 'GET') out(['data'=>db()->query('SELECT u.codigo,u.nombre,r.nombre rol,u.estado FROM usuarios u JOIN roles r ON r.id=u.rol_id ORDER BY u.id')->fetchAll()]);
      if ($method === 'POST') {
        db()->prepare('INSERT INTO usuarios (codigo,nombre,rol_id,clave_hash) VALUES (?,?,?,?)')
           ->execute([$b['codigo'], $b['nombre'], $b['rol_id'] ?? 1, password_hash($b['clave'] ?? '1234', PASSWORD_DEFAULT)]);
        audit('Crear usuario','Usuarios'); out(['ok'=>true], 201);
      }
      if ($method === 'PUT' && $id) {
        db()->prepare('UPDATE usuarios SET estado=? WHERE codigo=?')->execute([$b['estado'], $id]);
        audit('Cambiar estado de usuario','Usuarios'); out(['ok'=>true]);
      }
      if ($method === 'DELETE' && $id) {
        db()->prepare('DELETE FROM usuarios WHERE codigo=?')->execute([$id]);
        audit('Eliminar usuario','Usuarios'); out(['ok'=>true]);
      }
      break;
    case 'cursos':
      if ($method === 'GET') out(['data'=>db()->query('SELECT * FROM cursos ORDER BY codigo')->fetchAll()]);
      if ($method === 'POST') {
        db()->prepare('INSERT INTO cursos (codigo,nombre,creditos,modalidad,docente,ciclo,prerrequisito) VALUES (?,?,?,?,?,?,?)')
           ->execute([$b['codigo'],$b['nombre'],$b['creditos'],$b['modalidad'],$b['docente'],$b['ciclo'] ?? 2,$b['prerrequisito'] ?? null]);
        audit('Crear curso','Cursos'); out(['ok'=>true], 201);
      }
      if ($method === 'PUT' && $id) {
        db()->prepare('UPDATE cursos SET nombre=?,docente=?,modalidad=? WHERE codigo=?')
           ->execute([$b['nombre'],$b['docente'],$b['modalidad'],$id]);
        audit('Editar curso','Cursos'); out(['ok'=>true]);
      }
      break;
    case 'notas':
      if ($method === 'GET') {
        $s = db()->prepare('SELECT n.*,c.nombre curso FROM notas n JOIN cursos c ON c.codigo=n.curso_codigo WHERE n.usuario_codigo=? ORDER BY n.curso_codigo');
        $s->execute([$codigo]); out(['data'=>$s->fetchAll()]);
      }
      if ($method === 'POST' || $method === 'PUT') {
        db()->prepare('INSERT INTO notas (usuario_codigo,curso_codigo,unidad,valor,peso) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE valor=VALUES(valor)')
           ->execute([$b['usuario_codigo'],$b['curso_codigo'],$b['unidad'],$b['valor'],$b['peso'] ?? 50]);
        audit('Registrar/modificar nota','Notas'); out(['ok'=>true]);
      }
      break;
    case 'matricula':
      if ($method === 'GET') {
        $s = db()->prepare('SELECT m.*,c.nombre curso,c.creditos,c.modalidad FROM matriculas m JOIN cursos c ON c.codigo=m.curso_codigo WHERE m.usuario_codigo=?');
        $s->execute([$codigo]); out(['data'=>$s->fetchAll()]);
      }
      if ($method === 'POST') {
        db()->prepare('INSERT INTO matriculas (usuario_codigo,periodo_id,curso_codigo) VALUES (?,?,?)')
           ->execute([$b['usuario_codigo'],$b['periodo_id'],$b['curso_codigo']]);
        audit('Registrar matricula','Matricula'); out(['ok'=>true], 201);
      }
      break;
    case 'pagos':
      $s = db()->prepare('SELECT * FROM pagos WHERE usuario_codigo=? ORDER BY vencimiento');
      $s->execute([$codigo]); out(['data'=>$s->fetchAll()]);
    case 'tickets':
      if ($method === 'GET') out(['data'=>db()->query('SELECT * FROM tickets ORDER BY id DESC')->fetchAll()]);
      if ($method === 'POST') {
        $last = (int)db()->query('SELECT COALESCE(MAX(CAST(SUBSTRING(numero,3) AS UNSIGNED)),0) FROM tickets')->fetchColumn();
        $n = 'T-' . str_pad((string)($last + 1), 4, '0', STR_PAD_LEFT);
        db()->prepare('INSERT INTO tickets (numero,solicitante,categoria,asunto,prioridad,estado) VALUES (?,?,?,?,?,?)')
           ->execute([$n,$b['solicitante'],$b['categoria'],$b['asunto'],$b['prioridad'] ?? 'Media','Abierto']);
        audit('Crear ticket','Mesa de ayuda'); out(['ok'=>true], 201);
      }
      if ($method === 'PUT' && $id) {
        db()->prepare('UPDATE tickets SET estado=? WHERE numero=?')->execute([$b['estado'], $id]);
        audit('Cambiar estado de ticket','Mesa de ayuda'); out(['ok'=>true]);
      }
      break;
    case 'auditoria':
      out(['data'=>db()->query('SELECT * FROM auditoria ORDER BY id DESC LIMIT 100')->fetchAll()]);
    case 'reportes':
      $r = [
        'matriculados' => db()->query('SELECT COUNT(*) n FROM matriculas')->fetchColumn(),
        'usuarios' => db()->query('SELECT COUNT(*) n FROM usuarios')->fetchColumn(),
        'tickets_abiertos' => db()->query("SELECT COUNT(*) n FROM tickets WHERE estado<>'Resuelto'")->fetchColumn(),
        'notas_registradas' => db()->query('SELECT COUNT(*) n FROM notas')->fetchColumn(),
      ];
      out(['data'=>$r]);
    default:
      out(['error'=>'Recurso no encontrado. Use: login, usuarios, cursos, notas, matricula, pagos, tickets, auditoria, reportes'], 404);
  }
} catch (Throwable $e) {
  out(['error'=>$e->getMessage()], 500);
}
