# Guía de Instalación - Migración a MySQL

## Requisitos Previos
- XAMPP instalado (con Apache y MySQL)
- Navegador web moderno

## Pasos de Instalación

### 1. Configurar la Base de Datos

1. **Iniciar XAMPP**
   - Abre el Panel de Control de XAMPP
   - Inicia los servicios **Apache** y **MySQL**

2. **Crear la Base de Datos**
   - Abre tu navegador y ve a: `http://localhost/phpmyadmin`
   - Haz clic en la pestaña **SQL**
   - Copia todo el contenido del archivo `php-api/database.sql`
   - Pégalo en el editor SQL y haz clic en **Continuar**
   - Esto creará la base de datos `matchmaking_db` con todas las tablas

### 2. Instalar la API PHP

1. **Copiar archivos PHP**
   - Copia la carpeta completa `php-api` a la carpeta `htdocs` de XAMPP
   - Ruta típica: `C:\xampp\htdocs\` (Windows) o `/Applications/XAMPP/htdocs/` (Mac)
   - La estructura debe quedar así:
     ```
     C:\xampp\htdocs\
     └── matchmaking-api\
         ├── config.php
         ├── database.sql
         └── api\
             ├── auth.php
             ├── users.php
             ├── researchers.php
             ├── companies.php
             ├── challenges.php
             ├── matches.php
             └── messages.php
     ```

2. **Renombrar la carpeta** (si es necesario)
   - Asegúrate de que la carpeta se llame `matchmaking-api` (sin el prefijo `php-`)

### 3. Verificar la Configuración

1. **Probar la conexión**
   - Abre tu navegador y ve a: `http://localhost/matchmaking-api/api/auth.php?action=current`
   - Deberías ver una respuesta JSON como: `{"user":null}`
   - Si ves un error, verifica que MySQL esté corriendo en XAMPP

2. **Verificar la base de datos**
   - En phpMyAdmin, selecciona la base de datos `matchmaking_db`
   - Deberías ver 6 tablas creadas
   - En la tabla `users` debería haber un usuario admin por defecto

### 4. Configurar el Frontend

1. **Actualizar la URL de la API** (si es necesario)
   - Abre el archivo `src/lib/db/mysqlService.ts`
   - Verifica que la URL sea correcta:
     ```typescript
     const API_BASE_URL = 'http://localhost/matchmaking-api/api';
     ```
   - Si cambiaste el nombre de la carpeta, actualiza la URL aquí

2. **Instalar dependencias del frontend**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo**
   ```bash
   npm run dev
   ```

4. **Abrir la aplicación**
   - Ve a `http://localhost:5173` (o el puerto que indique Vite)

### 5. Probar la Aplicación

1. **Login con usuario admin**
   - Email: `admin@matchmaking.com`
   - Password: `admin123`

2. **Crear nuevos usuarios**
   - Registra investigadores y empresas
   - Aprueba usuarios desde el panel de admin

## Estructura de la Base de Datos

### Tablas Creadas:
- `users` - Usuarios del sistema
- `researcher_profiles` - Perfiles de investigadores
- `company_profiles` - Perfiles de empresas
- `challenges` - Desafíos publicados por empresas
- `matches` - Coincidencias entre desafíos e investigadores
- `chat_messages` - Mensajes del chat

## Configuración de MySQL

La configuración por defecto de XAMPP es:
- **Host:** localhost
- **Usuario:** root
- **Contraseña:** (vacía)
- **Base de datos:** matchmaking_db

Si necesitas cambiar estos valores, edita el archivo `php-api/config.php`:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'matchmaking_db');
```

## Solución de Problemas

### Error: "Database connection failed"
- Verifica que MySQL esté corriendo en XAMPP
- Verifica las credenciales en `config.php`

### Error: "CORS policy"
- Asegúrate de que Apache esté corriendo en XAMPP
- Verifica que la URL de la API sea correcta en `mysqlService.ts`

### Error: "Table doesn't exist"
- Ejecuta nuevamente el script SQL en phpMyAdmin
- Verifica que la base de datos `matchmaking_db` exista

### La aplicación no se conecta a la API
- Verifica que la carpeta esté en `htdocs`
- Prueba acceder directamente a: `http://localhost/matchmaking-api/api/auth.php?action=current`
- Revisa la consola del navegador para ver errores específicos

## Diferencias con IndexedDB

### Ventajas de MySQL:
- ✅ Datos persistentes en el servidor
- ✅ Acceso desde múltiples dispositivos
- ✅ Mejor para producción
- ✅ Respaldos más fáciles

### Consideraciones:
- ⚠️ Requiere servidor (XAMPP)
- ⚠️ No funciona offline
- ⚠️ Necesita configuración adicional

## Archivos Modificados

Los siguientes archivos fueron actualizados para usar MySQL:
- `src/lib/services/authService.ts`
- `src/lib/services/matchingService.ts`
- `src/contexts/AuthContext.tsx`

Nuevos archivos creados:
- `src/lib/db/mysqlService.ts`
- `src/lib/services/researcherService.ts`
- `src/lib/services/companyService.ts`
- `src/lib/services/challengeService.ts`
- `src/lib/services/messageService.ts`

## Notas de Seguridad

⚠️ **IMPORTANTE:** Esta implementación es para desarrollo local únicamente.

Para producción necesitarías:
- Hash de contraseñas (bcrypt)
- Autenticación JWT
- Validación de inputs
- Protección contra SQL injection (ya implementada con prepared statements)
- HTTPS
- Variables de entorno para credenciales
