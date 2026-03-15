# 🚀 Instalación Simple - 3 Pasos

## Por qué necesitas copiar archivos PHP

Tu proyecto React usa **IndexedDB** (base de datos del navegador). Para migrar a **MySQL** necesitas:

1. **MySQL** - Base de datos en el servidor (XAMPP)
2. **PHP** - Para que React pueda hablar con MySQL
3. **Apache** - Servidor web para ejecutar PHP

**React NO puede conectarse directamente a MySQL** por seguridad. Por eso necesitas PHP como intermediario.

```
React (navegador) → PHP (servidor) → MySQL (base de datos)
```

---

## 📋 Instalación en 3 Pasos

### Paso 1: Copiar archivos PHP a XAMPP

```bash
# Desde tu proyecto, copia la carpeta php-api a XAMPP
sudo cp -r php-api /opt/lampp/htdocs/matchmaking-api
```

O manualmente:
1. Abre tu explorador de archivos
2. Copia la carpeta `php-api` de tu proyecto
3. Pégala en `/opt/lampp/htdocs/`
4. Renómbrala a `matchmaking-api`

### Paso 2: Crear la base de datos

1. Inicia XAMPP:
   ```bash
   sudo /opt/lampp/lampp start
   ```

2. Abre phpMyAdmin en tu navegador:
   ```
   http://localhost/phpmyadmin
   ```

3. Haz clic en la pestaña **"SQL"**

4. Copia TODO el contenido del archivo `php-api/database.sql`

5. Pégalo en el editor SQL y haz clic en **"Continuar"**

✅ Listo! La base de datos `matchmaking_db` está creada con todas las tablas.

### Paso 3: Iniciar tu aplicación React

```bash
# Instala dependencias (solo la primera vez)
npm install

# Inicia el servidor de desarrollo
npm run dev
```

Abre tu navegador en: `http://localhost:8080`

---

## 🎯 ¿Por qué no es solo "poner credenciales"?

### Problema: CORS (Cross-Origin Resource Sharing)

Cuando React (puerto 8080) intenta conectarse a PHP (puerto 80), el navegador lo bloquea por seguridad:

```
❌ React (localhost:8080) → PHP (localhost:80) = BLOQUEADO
```

### Solución: Proxy de Vite

Configuré Vite para que haga de intermediario. Ahora todo parece venir del mismo origen:

```
✅ React (localhost:8080) → Vite Proxy → PHP (localhost:80) = FUNCIONA
```

El navegador piensa que todo viene de `localhost:8080`, así que no hay problema de CORS.

---

## 🧪 Verificar que funciona

### 1. Verifica que XAMPP está corriendo:
```bash
sudo /opt/lampp/lampp status
```

Deberías ver:
```
Apache is running
MySQL is running
```

### 2. Verifica que PHP funciona:

Abre en tu navegador:
```
http://localhost/matchmaking-api/test.php
```

Deberías ver un JSON con `"status": "ok"`

### 3. Verifica que la base de datos existe:

Abre phpMyAdmin:
```
http://localhost/phpmyadmin
```

En el panel izquierdo deberías ver la base de datos `matchmaking_db` con 6 tablas.

---

## 🔑 Login por defecto

Una vez que todo funcione:

- **Email:** `admin@matchmaking.com`
- **Password:** `admin123`

---

## ❓ Solución de Problemas

### "Cannot connect to MySQL"
```bash
# Inicia MySQL
sudo /opt/lampp/lampp startmysql
```

### "Cannot find matchmaking-api"
```bash
# Verifica que la carpeta existe
ls -la /opt/lampp/htdocs/matchmaking-api
```

### "Port 80 already in use"
Otro programa está usando el puerto 80. Detén Apache de sistema:
```bash
sudo systemctl stop apache2
sudo /opt/lampp/lampp start
```

### La aplicación React no inicia
```bash
# Limpia e instala de nuevo
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## 📁 Estructura Final

```
Tu Proyecto/
├── src/                          # Tu código React
├── php-api/                      # Archivos PHP (copiar a XAMPP)
└── vite.config.ts               # Configurado con proxy

/opt/lampp/htdocs/
└── matchmaking-api/             # Copia de php-api
    ├── config.php               # Conexión a MySQL
    ├── database.sql             # Schema de la BD
    └── api/                     # Endpoints PHP
        ├── auth.php
        ├── users.php
        ├── researchers.php
        ├── companies.php
        ├── challenges.php
        ├── matches.php
        └── messages.php
```

---

## 🎉 ¡Eso es todo!

Con estos 3 pasos tu aplicación debería funcionar. El proxy de Vite elimina todos los problemas de CORS automáticamente.
