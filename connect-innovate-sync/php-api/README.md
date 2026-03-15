# API PHP para Matchmaking

Esta API proporciona endpoints REST para conectar la aplicación React con MySQL.

## Estructura de Archivos

```
php-api/
├── config.php          # Configuración de base de datos y funciones helper
├── database.sql        # Schema SQL para crear las tablas
└── api/
    ├── auth.php        # Autenticación y gestión de usuarios
    ├── users.php       # Listado de usuarios
    ├── researchers.php # Perfiles de investigadores
    ├── companies.php   # Perfiles de empresas
    ├── challenges.php  # Desafíos
    ├── matches.php     # Coincidencias y algoritmo de matching
    └── messages.php    # Mensajes de chat
```

## Endpoints Disponibles

### Autenticación (`auth.php`)

- `POST /auth.php?action=register` - Registrar nuevo usuario
- `POST /auth.php?action=login` - Iniciar sesión
- `POST /auth.php?action=logout` - Cerrar sesión
- `GET /auth.php?action=current` - Obtener usuario actual
- `PUT /auth.php?action=approve` - Aprobar usuario
- `DELETE /auth.php?action=reject` - Rechazar usuario

### Usuarios (`users.php`)

- `GET /users.php` - Listar todos los usuarios
- `GET /users.php?role=investigador` - Filtrar por rol
- `GET /users.php?approved=0` - Filtrar por estado de aprobación

### Investigadores (`researchers.php`)

- `GET /researchers.php` - Listar todos los perfiles
- `GET /researchers.php?userId=xxx` - Obtener perfil por usuario
- `POST /researchers.php` - Crear perfil
- `PUT /researchers.php` - Actualizar perfil

### Empresas (`companies.php`)

- `GET /companies.php` - Listar todos los perfiles
- `GET /companies.php?userId=xxx` - Obtener perfil por usuario
- `POST /companies.php` - Crear perfil
- `PUT /companies.php` - Actualizar perfil

### Desafíos (`challenges.php`)

- `GET /challenges.php` - Listar todos los desafíos
- `GET /challenges.php?companyId=xxx` - Filtrar por empresa
- `GET /challenges.php?approved=1` - Filtrar por aprobación
- `POST /challenges.php` - Crear desafío
- `PUT /challenges.php` - Actualizar desafío
- `PUT /challenges.php?action=approve` - Aprobar desafío
- `DELETE /challenges.php?id=xxx` - Eliminar desafío

### Matches (`matches.php`)

- `GET /matches.php` - Listar todos los matches
- `GET /matches.php?challengeId=xxx` - Filtrar por desafío
- `GET /matches.php?researcherId=xxx` - Filtrar por investigador
- `POST /matches.php` - Crear match manual
- `POST /matches.php?action=execute` - Ejecutar algoritmo de matching
- `PUT /matches.php` - Actualizar estado del match

### Mensajes (`messages.php`)

- `GET /messages.php?matchId=xxx` - Obtener mensajes de un match
- `POST /messages.php` - Enviar mensaje

## Instalación

1. Copia esta carpeta a `htdocs` de XAMPP como `matchmaking-api`
2. Ejecuta el script `database.sql` en phpMyAdmin
3. Verifica que Apache y MySQL estén corriendo
4. Prueba: `http://localhost/matchmaking-api/api/auth.php?action=current`

## Configuración

Edita `config.php` para cambiar las credenciales de MySQL:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'matchmaking_db');
```

## CORS

La API está configurada para aceptar peticiones desde cualquier origen (desarrollo).
Para producción, restringe el origen en `config.php`:

```php
header('Access-Control-Allow-Origin: http://tu-dominio.com');
```
