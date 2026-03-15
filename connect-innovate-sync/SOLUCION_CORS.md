# Solución de Problemas CORS

## ¿Qué es CORS?
CORS (Cross-Origin Resource Sharing) es una medida de seguridad del navegador que bloquea peticiones entre diferentes orígenes (dominios/puertos).

## Pasos para Solucionar el Error CORS

### 1. Verifica que XAMPP esté corriendo
- Abre el Panel de Control de XAMPP
- Asegúrate de que **Apache** y **MySQL** estén en verde (corriendo)
- Si no están corriendo, haz clic en "Start" para cada uno

### 2. Copia TODOS los archivos de php-api a XAMPP

**IMPORTANTE:** Debes copiar la carpeta completa incluyendo el nuevo archivo `.htaccess`

```bash
# La estructura debe ser:
C:\xampp\htdocs\matchmaking-api\
├── .htaccess          ← IMPORTANTE (archivo oculto)
├── config.php
├── database.sql
├── test.php
└── api\
    ├── auth.php
    ├── users.php
    ├── researchers.php
    ├── companies.php
    ├── challenges.php
    ├── matches.php
    └── messages.php
```

### 3. Prueba la API directamente

Abre tu navegador y ve a estas URLs para verificar:

**Test básico:**
```
http://localhost/matchmaking-api/test.php
```
Deberías ver:
```json
{
  "status": "ok",
  "message": "API is working!",
  "php_version": "8.x.x",
  "timestamp": "2024-..."
}
```

**Test de autenticación:**
```
http://localhost/matchmaking-api/api/auth.php?action=current
```
Deberías ver:
```json
{"user":null}
```

### 4. Habilita mod_headers en Apache (si es necesario)

Si el error persiste, necesitas habilitar el módulo `mod_headers` en Apache:

**En Windows:**
1. Abre: `C:\xampp\apache\conf\httpd.conf`
2. Busca la línea: `#LoadModule headers_module modules/mod_headers.so`
3. Quita el `#` al inicio para descomentarla:
   ```
   LoadModule headers_module modules/mod_headers.so
   ```
4. Guarda el archivo
5. Reinicia Apache desde el Panel de Control de XAMPP

**En Linux:**
```bash
sudo a2enmod headers
sudo /opt/lampp/lampp restart
```

### 5. Verifica la configuración de PHP

Asegúrate de que PHP esté configurado correctamente:

1. Abre: `C:\xampp\php\php.ini`
2. Busca y verifica estas líneas (sin `;` al inicio):
   ```ini
   extension=mysqli
   extension=pdo_mysql
   ```
3. Guarda y reinicia Apache

### 6. Limpia la caché del navegador

A veces el navegador cachea las respuestas CORS:

**Chrome/Edge:**
- Presiona `Ctrl + Shift + Delete`
- Selecciona "Imágenes y archivos en caché"
- Haz clic en "Borrar datos"

**O simplemente:**
- Presiona `Ctrl + Shift + R` para recargar sin caché

### 7. Verifica la URL de la API en el código

Abre `src/lib/db/mysqlService.ts` y verifica que la URL sea correcta:

```typescript
const API_BASE_URL = 'http://localhost/matchmaking-api/api';
```

Si cambiaste el nombre de la carpeta en htdocs, actualiza esta URL.

### 8. Prueba con el navegador en modo incógnito

Abre una ventana de incógnito y prueba la aplicación. Esto elimina problemas de caché y extensiones.

## Verificación Final

Si todo está bien configurado, deberías poder:

1. ✅ Abrir `http://localhost/matchmaking-api/test.php` y ver el JSON
2. ✅ Abrir `http://localhost/matchmaking-api/api/auth.php?action=current` y ver `{"user":null}`
3. ✅ Abrir tu aplicación React en `http://localhost:5173`
4. ✅ Ver la página de login sin errores en la consola

## Errores Comunes

### "Failed to fetch"
- Apache no está corriendo en XAMPP
- La carpeta no está en `htdocs`
- La URL de la API es incorrecta

### "CORS policy: No 'Access-Control-Allow-Origin' header"
- El archivo `.htaccess` no se copió
- `mod_headers` no está habilitado en Apache
- El archivo `config.php` no tiene las cabeceras CORS

### "Database connection failed"
- MySQL no está corriendo en XAMPP
- No ejecutaste el script `database.sql` en phpMyAdmin
- Las credenciales en `config.php` son incorrectas

## Alternativa: Deshabilitar CORS temporalmente (solo para desarrollo)

Si nada funciona, puedes iniciar Chrome sin seguridad CORS (SOLO PARA DESARROLLO):

**Windows:**
```bash
"C:\Program Files\Google\Chrome\Application\chrome.exe" --disable-web-security --user-data-dir="C:\temp\chrome_dev"
```

**Mac:**
```bash
open -na Google\ Chrome --args --disable-web-security --user-data-dir="/tmp/chrome_dev"
```

**Linux:**
```bash
google-chrome --disable-web-security --user-data-dir="/tmp/chrome_dev"
```

⚠️ **ADVERTENCIA:** Nunca uses esto para navegar por internet, solo para desarrollo local.

## ¿Aún tienes problemas?

1. Verifica los logs de Apache: `C:\xampp\apache\logs\error.log`
2. Abre la consola del navegador (F12) y copia el error completo
3. Verifica que el puerto 80 no esté ocupado por otro programa
4. Intenta cambiar el puerto de Apache en XAMPP si el 80 está ocupado
