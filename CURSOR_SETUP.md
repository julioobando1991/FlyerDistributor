# Configuración para Cursor IDE

## Instalación Rápida

### 1. Preparar el Proyecto
```bash
# Crear directorio del proyecto
mkdir flyer-distribucion
cd flyer-distribucion

# Copiar todos los archivos del proyecto aquí
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env
```

### 4. Ejecutar en Desarrollo
```bash
npm run dev
```

## Extensiones Recomendadas para Cursor

Instala estas extensiones para una mejor experiencia:

- **TypeScript and JavaScript Language Server** (incluido por defecto)
- **Tailwind CSS IntelliSense** - para autocompletado CSS
- **ES7+ React/Redux/React-Native snippets** - snippets útiles
- **Auto Rename Tag** - renombrado automático de tags
- **Prettier** - formateo de código
- **GitLens** - para control de versiones

## Configuración de Cursor

### Settings.json recomendado:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative",
  "emmet.includeLanguages": {
    "typescript": "html",
    "typescriptreact": "html"
  },
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"],
    ["cx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

### Prettier configuración (.prettierrc):
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2
}
```

## Estructura de Trabajo en Cursor

### 1. Panel de Archivos
- Usa `Ctrl+P` (Cmd+P en Mac) para búsqueda rápida de archivos
- Los archivos principales están en:
  - `client/src/components/` - Componentes React
  - `client/src/pages/` - Páginas
  - `server/` - Backend Express
  - `shared/` - Tipos compartidos

### 2. Terminal Integrado
```bash
# Abrir terminal en Cursor: Ctrl+` (Cmd+` en Mac)
npm run dev    # Desarrollo completo
npm run client # Solo frontend
npm run server # Solo backend
```

### 3. Debugging
- Usa el debugger integrado de Cursor
- Configura breakpoints en archivos TypeScript
- El servidor se ejecuta en puerto 5000

## Comandos Útiles

### Desarrollo
```bash
# Instalar nueva dependencia
npm install <paquete>

# Instalar dependencia de desarrollo
npm install -D <paquete>

# Verificar tipos TypeScript
npx tsc --noEmit

# Linter (si está configurado)
npm run lint
```

### Git (opcional)
```bash
# Inicializar repositorio
git init
git add .
git commit -m "Proyecto inicial FlyerDistribución"
```

## Shortcuts Útiles en Cursor

- `Ctrl+D` - Seleccionar siguiente ocurrencia
- `Ctrl+Shift+L` - Seleccionar todas las ocurrencias
- `Alt+Click` - Múltiples cursores
- `F12` - Ir a definición
- `Ctrl+.` - Acciones rápidas (Quick Fix)
- `Ctrl+Space` - Autocompletado

## Resolución de Problemas

### Puerto en uso
```bash
# Si el puerto 5000 está ocupado
lsof -ti:5000 | xargs kill -9
# O cambiar puerto en package.json
```

### Errores de TypeScript
- Reinicia el servidor TypeScript: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"
- Verifica que todas las dependencias estén instaladas

### Problemas de cache
```bash
# Limpiar cache npm
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Personalización

### Cambiar colores del tema
Edita `client/src/index.css` en las variables CSS:
```css
:root {
  --primary: hsl(217, 91%, 60%);      /* Azul principal */
  --accent: hsl(162, 88%, 40%);       /* Verde acento */
  --neutral-dark: hsl(215, 25%, 26.7%); /* Gris oscuro */
}
```

### Modificar contenido
- Textos principales: `client/src/components/hero-section.tsx`
- Servicios: `client/src/components/services-section.tsx`
- Información de contacto: `client/src/components/contact-section.tsx`

¡El proyecto está listo para desarrollo en Cursor!