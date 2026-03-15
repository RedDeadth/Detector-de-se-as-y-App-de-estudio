# 🚀 Guía de Despliegue a Producción

## ⚠️ ADVERTENCIA IMPORTANTE

**El código actual NO es seguro para producción.** Está diseñado solo para desarrollo local.

---

## 🔒 Problemas de Seguridad Actuales

### 1. **Contraseñas en texto plano**
```php
// ❌ ACTUAL (INSEGURO)
$user['password'] === $password

// ✅ DEBERÍA SER
password_verify($password, $user['password_hash'])
```

### 2. **Sin autenticación JWT**
- Actualmente usa sesiones PHP
- No funciona bien con APIs REST
- No es escalable

### 3. **Sin validación de inputs**
- Vulnerable a SQL injection (aunque usamos prepared statements)
- Sin sanitización de datos
- Sin límites de rate limiting

### 4. **CORS abierto a todos**
```php
// ❌ ACTUAL (INSEGURO)
header('Access-Control-Allow-Origin: *');

// ✅ DEBERÍA SER
header('Access-Control-Allow-Origin: https://tu-dominio.com');
```

### 5. **Sin HTTPS**
- Datos viajan sin encriptar
- Contraseñas visibles en la red

---

## 📋 Plan de Despliegue Seguro

### Opción 1: Hosting Compartido con cPanel (Más Simple)
### Opción 2: VPS con Docker (Más Profesional)
### Opción 3: Servicios Cloud (AWS, DigitalOcean, etc.)

---

## 🎯 OPCIÓN 1: Hosting Compartido (Recomendado para empezar)

### Requisitos del Hosting:
- PHP 8.0 o superior
- MySQL 5.7 o superior
- Soporte para .htaccess
- SSL/HTTPS incluido
- cPanel o similar

### Proveedores Recomendados:
- **Hostinger** (económico, buen rendimiento)
- **SiteGround** (excelente soporte)
- **Bluehost** (popular, confiable)
- **DigitalOcean App Platform** (más técnico pero mejor)

---

## 🔐 PASO 1: Securizar el Backend PHP

### 1.1 Implementar Hash de Contraseñas

Actualiza `php-api/api/auth.php`:

```php
// REGISTRO - Hashear contraseña
function handleRegister($conn) {
    $data = getJSONInput();
    
    $email = filter_var($data['email'] ?? '', FILTER_SANITIZE_EMAIL);
    $password = $data['password'] ?? '';
    $role = $data['role'] ?? '';
    
    // Validaciones
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendResponse(['error' => 'Email inválido'], 400);
    }
    
    if (strlen($password) < 8) {
        sendResponse(['error' => 'La contraseña debe tener al menos 8 caracteres'], 400);
    }
    
    // Hash de contraseña
    $passwordHash = password_hash($password, PASSWORD_BCRYPT);
    
    // Resto del código...
    $stmt = $conn->prepare("INSERT INTO users (id, email, password, role, approved) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssi", $id, $email, $passwordHash, $role, $approved);
    // ...
}

// LOGIN - Verificar hash
function handleLogin($conn) {
    $data = getJSONInput();
    
    $email = filter_var($data['email'] ?? '', FILTER_SANITIZE_EMAIL);
    $password = $data['password'] ?? '';
    
    $stmt = $conn->prepare("SELECT id, email, password, role, approved FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        sendResponse(['error' => 'Credenciales inválidas'], 401);
    }
    
    $user = $result->fetch_assoc();
    
    // Verificar hash
    if (!password_verify($password, $user['password'])) {
        sendResponse(['error' => 'Credenciales inválidas'], 401);
    }
    
    // Resto del código...
}
```

### 1.2 Implementar JWT (JSON Web Tokens)

Instala la librería JWT para PHP:

```bash
# En tu servidor, instala composer si no lo tienes
curl -sS https://getcomposer.org/installer | php
php composer.phar require firebase/php-jwt
```

Crea `php-api/jwt-helper.php`:

```php
<?php
require_once __DIR__ . '/vendor/autoload.php';
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

// IMPORTANTE: Cambia esta clave secreta por una única y segura
define('JWT_SECRET', 'TU_CLAVE_SECRETA_SUPER_LARGA_Y_ALEATORIA_123456789');
define('JWT_ALGORITHM', 'HS256');
define('JWT_EXPIRATION', 86400); // 24 horas

function generateJWT($userId, $email, $role) {
    $issuedAt = time();
    $expire = $issuedAt + JWT_EXPIRATION;
    
    $payload = [
        'iat' => $issuedAt,
        'exp' => $expire,
        'userId' => $userId,
        'email' => $email,
        'role' => $role
    ];
    
    return JWT::encode($payload, JWT_SECRET, JWT_ALGORITHM);
}

function verifyJWT($token) {
    try {
        $decoded = JWT::decode($token, new Key(JWT_SECRET, JWT_ALGORITHM));
        return (array) $decoded;
    } catch (Exception $e) {
        return null;
    }
}

function getAuthToken() {
    $headers = getallheaders();
    
    if (isset($headers['Authorization'])) {
        $authHeader = $headers['Authorization'];
        if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            return $matches[1];
        }
    }
    
    return null;
}

function requireAuth() {
    $token = getAuthToken();
    
    if (!$token) {
        http_response_code(401);
        echo json_encode(['error' => 'Token no proporcionado']);
        exit();
    }
    
    $decoded = verifyJWT($token);
    
    if (!$decoded) {
        http_response_code(401);
        echo json_encode(['error' => 'Token inválido o expirado']);
        exit();
    }
    
    return $decoded;
}
?>
```

Actualiza el login para devolver JWT:

```php
function handleLogin($conn) {
    // ... código de verificación ...
    
    if (password_verify($password, $user['password'])) {
        // Generar JWT
        require_once '../jwt-helper.php';
        $token = generateJWT($user['id'], $user['email'], $user['role']);
        
        unset($user['password']);
        $user['approved'] = (bool)$user['approved'];
        
        sendResponse([
            'user' => $user,
            'token' => $token
        ]);
    }
}
```

### 1.3 Proteger Endpoints con Middleware

Crea `php-api/middleware.php`:

```php
<?php
require_once __DIR__ . '/jwt-helper.php';

function authMiddleware() {
    return requireAuth();
}

function adminMiddleware() {
    $user = requireAuth();
    
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Acceso denegado. Se requiere rol de administrador']);
        exit();
    }
    
    return $user;
}

function rateLimitMiddleware($maxRequests = 100, $timeWindow = 60) {
    session_start();
    
    $ip = $_SERVER['REMOTE_ADDR'];
    $key = "rate_limit_$ip";
    
    if (!isset($_SESSION[$key])) {
        $_SESSION[$key] = [
            'count' => 1,
            'start_time' => time()
        ];
        return;
    }
    
    $elapsed = time() - $_SESSION[$key]['start_time'];
    
    if ($elapsed > $timeWindow) {
        $_SESSION[$key] = [
            'count' => 1,
            'start_time' => time()
        ];
        return;
    }
    
    $_SESSION[$key]['count']++;
    
    if ($_SESSION[$key]['count'] > $maxRequests) {
        http_response_code(429);
        echo json_encode(['error' => 'Demasiadas peticiones. Intenta de nuevo más tarde.']);
        exit();
    }
}

function validateInput($data, $rules) {
    $errors = [];
    
    foreach ($rules as $field => $rule) {
        if ($rule['required'] && empty($data[$field])) {
            $errors[$field] = "El campo $field es requerido";
            continue;
        }
        
        if (isset($rule['email']) && !filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
            $errors[$field] = "Email inválido";
        }
        
        if (isset($rule['min']) && strlen($data[$field]) < $rule['min']) {
            $errors[$field] = "El campo $field debe tener al menos {$rule['min']} caracteres";
        }
        
        if (isset($rule['max']) && strlen($data[$field]) > $rule['max']) {
            $errors[$field] = "El campo $field no puede tener más de {$rule['max']} caracteres";
        }
    }
    
    if (!empty($errors)) {
        http_response_code(400);
        echo json_encode(['errors' => $errors]);
        exit();
    }
}
?>
```

Usa el middleware en tus endpoints:

```php
<?php
// En challenges.php, por ejemplo
require_once '../middleware.php';

// Rate limiting
rateLimitMiddleware(50, 60); // 50 requests por minuto

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGetChallenges($conn);
        break;
    
    case 'POST':
        // Requiere autenticación
        $user = authMiddleware();
        handleCreateChallenge($conn, $user);
        break;
    
    case 'PUT':
        // Solo admins pueden aprobar
        $user = adminMiddleware();
        handleUpdateChallenge($conn, $user);
        break;
}
?>
```

### 1.4 Variables de Entorno

Crea `php-api/.env` (NO subir a Git):

```env
DB_HOST=localhost
DB_USER=tu_usuario_mysql
DB_PASS=tu_contraseña_segura
DB_NAME=matchmaking_db
JWT_SECRET=tu_clave_jwt_super_secreta_y_larga_123456789
CORS_ORIGIN=https://tu-dominio.com
ENVIRONMENT=production
```

Crea `php-api/load-env.php`:

```php
<?php
function loadEnv($path) {
    if (!file_exists($path)) {
        return;
    }
    
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) {
            continue;
        }
        
        list($name, $value) = explode('=', $line, 2);
        $name = trim($name);
        $value = trim($value);
        
        if (!array_key_exists($name, $_ENV)) {
            putenv("$name=$value");
            $_ENV[$name] = $value;
            $_SERVER[$name] = $value;
        }
    }
}

loadEnv(__DIR__ . '/.env');
?>
```

Actualiza `config.php`:

```php
<?php
require_once __DIR__ . '/load-env.php';

// Usar variables de entorno
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_NAME', getenv('DB_NAME') ?: 'matchmaking_db');

$corsOrigin = getenv('CORS_ORIGIN') ?: '*';
header("Access-Control-Allow-Origin: $corsOrigin");
// ...
?>
```

---

## 🌐 PASO 2: Securizar el Frontend

### 2.1 Actualizar mysqlService.ts para JWT

```typescript
class MySQLService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        // Token expirado o inválido
        this.clearToken();
        window.location.href = '/login';
        throw new Error('Sesión expirada');
      }

      if (!response.ok) {
        let errorMessage = 'Request failed';
        try {
          const error = await response.json();
          errorMessage = error.error || errorMessage;
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      return response.json();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('No se puede conectar con el servidor');
      }
      throw error;
    }
  }
}
```

### 2.2 Actualizar AuthService

```typescript
export class AuthService {
  static async login(email: string, password: string): Promise<User> {
    const response = await mysqlDb.post<{ user: User; token: string }>(
      '/auth.php?action=login',
      { email, password }
    );
    
    // Guardar token
    mysqlDb.setToken(response.token);
    
    return response.user;
  }

  static async logout(): Promise<void> {
    mysqlDb.clearToken();
    await mysqlDb.post('/auth.php?action=logout', {});
  }
}
```

### 2.3 Variables de Entorno en React

Crea `.env.production`:

```env
VITE_API_URL=https://tu-dominio.com/api
```

Actualiza `mysqlService.ts`:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
```

---

## 📦 PASO 3: Despliegue

### 3.1 Preparar el Frontend para Producción

```bash
# Build de producción
npm run build

# Esto genera la carpeta dist/ con archivos optimizados
```

### 3.2 Subir a Hosting

**Opción A: cPanel (Hosting Compartido)**

1. **Subir Backend PHP:**
   - Accede a cPanel
   - Ve a "Administrador de archivos"
   - Sube la carpeta `php-api` a `public_html/api/`
   - Asegúrate de subir el `.env` con las credenciales correctas

2. **Crear Base de Datos:**
   - En cPanel, ve a "MySQL Databases"
   - Crea una nueva base de datos
   - Crea un usuario y asígnalo a la base de datos
   - Ve a phpMyAdmin
   - Importa el archivo `database.sql`

3. **Subir Frontend:**
   - Sube el contenido de la carpeta `dist/` a `public_html/`
   - O a una subcarpeta como `public_html/app/`

4. **Configurar SSL:**
   - En cPanel, ve a "SSL/TLS"
   - Activa "Let's Encrypt SSL" (gratis)
   - Fuerza HTTPS en `.htaccess`:

```apache
# En public_html/.htaccess
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

**Opción B: VPS con Docker**

Crea `docker-compose.yml`:

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASS}
    volumes:
      - mysql_data:/var/lib/mysql
      - ./php-api/database.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"

  php:
    image: php:8.2-apache
    volumes:
      - ./php-api:/var/www/html/api
    ports:
      - "80:80"
    depends_on:
      - mysql
    environment:
      DB_HOST: mysql
      DB_USER: ${DB_USER}
      DB_PASS: ${DB_PASS}
      DB_NAME: ${DB_NAME}

  nginx:
    image: nginx:alpine
    volumes:
      - ./dist:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/nginx.conf
    ports:
      - "443:443"
    depends_on:
      - php

volumes:
  mysql_data:
```

---

## 🔒 PASO 4: Checklist de Seguridad Final

### Antes de Lanzar:

- [ ] Contraseñas hasheadas con bcrypt
- [ ] JWT implementado y funcionando
- [ ] Middleware de autenticación en todos los endpoints protegidos
- [ ] Rate limiting activado
- [ ] Validación de inputs en todos los formularios
- [ ] CORS configurado solo para tu dominio
- [ ] HTTPS/SSL activado y forzado
- [ ] Variables de entorno configuradas (no hardcodeadas)
- [ ] `.env` en `.gitignore`
- [ ] Archivos de prueba eliminados (test.php, test-cors.html)
- [ ] Logs de errores configurados pero no expuestos
- [ ] Base de datos con usuario específico (no root)
- [ ] Contraseña de MySQL fuerte
- [ ] Backups automáticos configurados
- [ ] Firewall configurado en el servidor
- [ ] Actualizaciones de seguridad de PHP/MySQL aplicadas

### Configuración de .htaccess de Seguridad:

```apache
# En php-api/.htaccess

# Deshabilitar listado de directorios
Options -Indexes

# Proteger archivos sensibles
<FilesMatch "\.(env|sql|log)$">
    Order allow,deny
    Deny from all
</FilesMatch>

# Headers de seguridad
<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
    Header set X-XSS-Protection "1; mode=block"
    Header set Referrer-Policy "strict-origin-when-cross-origin"
    Header set Content-Security-Policy "default-src 'self'"
</IfModule>

# Limitar tamaño de uploads
LimitRequestBody 10485760

# Proteger contra inyección SQL
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{QUERY_STRING} [a-zA-Z0-9_]=http:// [OR]
    RewriteCond %{QUERY_STRING} [a-zA-Z0-9_]=(\.\.//?)+ [OR]
    RewriteCond %{QUERY_STRING} [a-zA-Z0-9_]=/([a-z0-9_.]//?)+ [NC]
    RewriteRule .* - [F]
</IfModule>
```

---

## 📊 PASO 5: Monitoreo y Mantenimiento

### 5.1 Logs

Configura logs en `config.php`:

```php
<?php
// Configurar logs
if (getenv('ENVIRONMENT') === 'production') {
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', __DIR__ . '/logs/php-errors.log');
} else {
    ini_set('display_errors', 1);
    error_reporting(E_ALL);
}
?>
```

### 5.2 Backups Automáticos

Script de backup `backup.sh`:

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_NAME="matchmaking_db"
DB_USER="tu_usuario"
DB_PASS="tu_contraseña"

# Backup de base de datos
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME > $BACKUP_DIR/db_$DATE.sql

# Backup de archivos
tar -czf $BACKUP_DIR/files_$DATE.tar.gz /ruta/a/tu/aplicacion

# Eliminar backups antiguos (más de 30 días)
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
```

Configura cron job:

```bash
# Ejecutar backup diario a las 2 AM
0 2 * * * /ruta/a/backup.sh
```

---

## 💰 Costos Estimados

### Hosting Compartido:
- **Hostinger:** $2-5/mes
- **SiteGround:** $7-15/mes
- Incluye: SSL, MySQL, PHP, cPanel

### VPS:
- **DigitalOcean:** $6-12/mes
- **Linode:** $5-10/mes
- **AWS Lightsail:** $5-10/mes
- Requiere: Configuración manual, conocimientos técnicos

### Dominio:
- **.com:** $10-15/año
- **.pe/.mx/.es:** $5-20/año

---

## 🎯 Resumen

**Para Producción DEBES:**

1. ✅ Hashear contraseñas con bcrypt
2. ✅ Implementar JWT para autenticación
3. ✅ Agregar middleware de seguridad
4. ✅ Usar variables de entorno
5. ✅ Activar HTTPS/SSL
6. ✅ Configurar CORS correctamente
7. ✅ Implementar rate limiting
8. ✅ Validar todos los inputs
9. ✅ Configurar backups automáticos
10. ✅ Monitorear logs y errores

**NO uses el código actual en producción sin estos cambios.**

El código actual es solo para desarrollo local y tiene múltiples vulnerabilidades de seguridad.
