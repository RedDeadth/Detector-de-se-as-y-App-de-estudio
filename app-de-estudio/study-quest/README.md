# Study Quest 🎮📚

Una aplicación interactiva de gestión de estudios con entornos 3D gamificados, avatares personalizables y asistente de IA integrado.

## 🚀 Tecnologías

Este proyecto está construido con:

- **Vite** - Build tool y dev server
- **React 18** - Framework de UI
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utility-first
- **shadcn/ui** - Componentes de UI
- **Three.js / React Three Fiber** - Gráficos 3D
- **Zustand** - Gestión de estado
- **Google Gemini AI** - Asistente inteligente
- **React Router** - Navegación

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 16 o superior)
- **npm** o **yarn** o **bun**

Puedes instalar Node.js usando [nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```bash
# Instalar nvm (si no lo tienes)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Instalar Node.js
nvm install 18
nvm use 18
```

## 🛠️ Instalación y Configuración

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd study-quest
```

### 2. Instalar dependencias

Elige uno de los siguientes comandos según tu gestor de paquetes preferido:

```bash
# Con npm
npm install

# Con yarn
yarn install

# Con bun
bun install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
cp .env.example .env
```

O crea el archivo manualmente con el siguiente contenido:

```env
VITE_GEMINI_API_KEY=tu_api_key_aqui
```

#### Obtener tu API Key de Google Gemini:

1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en "Create API Key"
4. Copia la API key generada
5. Pégala en el archivo `.env` reemplazando `tu_api_key_aqui`

**⚠️ Importante:** Nunca compartas tu API key públicamente ni la subas al repositorio.

### 4. Iniciar el servidor de desarrollo

```bash
# Con npm
npm run dev

# Con yarn
yarn dev

# Con bun
bun dev
```

La aplicación estará disponible en `http://localhost:5173`

## 📦 Scripts Disponibles

```bash
# Desarrollo - Inicia el servidor con hot-reload
npm run dev

# Build - Genera la versión de producción
npm run build

# Build Development - Genera build en modo desarrollo
npm run build:dev

# Preview - Previsualiza el build de producción
npm run preview

# Lint - Ejecuta el linter para verificar el código
npm run lint
```

## 🏗️ Estructura del Proyecto

```
study-quest/
├── public/              # Archivos estáticos
│   ├── models/         # Modelos 3D (.glb)
│   └── favicon.ico
├── src/
│   ├── components/     # Componentes React
│   │   ├── ui/        # Componentes de shadcn/ui
│   │   ├── Avatar3D.tsx
│   │   ├── SpaceEnvironment.tsx
│   │   └── ...
│   ├── hooks/         # Custom hooks
│   ├── lib/           # Utilidades y configuración
│   │   ├── gemini.ts  # Integración con Gemini AI
│   │   ├── store.ts   # Estado global (Zustand)
│   │   └── utils.ts
│   ├── pages/         # Páginas de la aplicación
│   ├── App.tsx        # Componente principal
│   └── main.tsx       # Punto de entrada
├── .env               # Variables de entorno (no incluido en git)
├── package.json
└── vite.config.ts
```

## 🎮 Características

- **Entornos 3D Interactivos**: Espacios temáticos (espacio, jungla) con animaciones
- **Avatar Personalizable**: Modelo 3D que representa al usuario
- **Asistente IA**: Integración con Google Gemini para ayuda académica
- **Gestión de Tareas**: Sistema de tareas con seguimiento de progreso
- **Gamificación**: Sistema de puntos, niveles y logros
- **Responsive**: Diseño adaptable a diferentes dispositivos

## 🔧 Solución de Problemas

### Error: "Cannot find module"
```bash
# Elimina node_modules y reinstala
rm -rf node_modules package-lock.json
npm install
```

### Error: "VITE_GEMINI_API_KEY is not defined"
- Verifica que el archivo `.env` existe en la raíz del proyecto
- Asegúrate de que la variable comienza con `VITE_`
- Reinicia el servidor de desarrollo después de crear/modificar el `.env`

### Problemas con modelos 3D
- Verifica que los archivos `.glb` están en `public/models/`
- Comprueba la consola del navegador para errores de carga

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y está protegido por derechos de autor.

## 📞 Soporte

Si tienes problemas o preguntas, por favor abre un issue en el repositorio.
