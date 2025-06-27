# 📋 Instrucciones para Ejecutar en Cursor

## 🔧 Requisitos Previos

1. **Node.js 18 o superior** - [Descargar aquí](https://nodejs.org/)
2. **Cursor IDE** - [Descargar aquí](https://cursor.sh/)
3. **Git** (opcional) - [Descargar aquí](https://git-scm.com/)

## 📁 Descarga del Proyecto

### Opción 1: Descarga ZIP (Recomendado)
1. Descarga todos los archivos del proyecto como ZIP
2. Extrae el contenido en una carpeta llamada `flyer-distribucion`
3. Abre Cursor y selecciona "Open Folder"
4. Navega y selecciona la carpeta `flyer-distribucion`

### Opción 2: Clone con Git
```bash
git clone <URL_DEL_REPOSITORIO> flyer-distribucion
cd flyer-distribucion
code .
```

## 🚀 Configuración Rápida

### Paso 1: Abrir Terminal en Cursor
- Presiona `Ctrl + ~` (Windows/Linux) o `Cmd + ~` (Mac)
- O ve a menú: Terminal → New Terminal

### Paso 2: Instalar Dependencias
```bash
npm install
```

### Paso 3: Crear Archivo de Variables de Entorno
```bash
cp .env.example .env
```

### Paso 4: Ejecutar el Proyecto
```bash
npm run dev
```

### Paso 5: Abrir en Navegador
- Visita: `http://localhost:5000`
- El proyecto debe cargar automáticamente

## 📂 Estructura de Archivos en Cursor

Una vez abierto, verás esta estructura:

```
flyer-distribucion/
├── 📁 client/                 # Frontend React
│   ├── 📁 src/
│   │   ├── 📁 components/     # Componentes de la página
│   │   │   ├── hero-section.tsx
│   │   │   ├── services-section.tsx
│   │   │   ├── contact-section.tsx
│   │   │   └── ...
│   │   ├── 📁 pages/          # Páginas principales
│   │   └── 📁 lib/            # Configuración
│   └── index.html             # HTML principal
├── 📁 server/                 # Backend Express
│   ├── index.ts              # Servidor principal
│   ├── routes.ts             # APIs del formulario
│   └── storage.ts            # Base de datos en memoria
├── 📁 shared/                # Tipos compartidos
├── package.json              # Dependencias
├── README.md                 # Documentación completa
└── CURSOR_SETUP.md          # Configuración detallada
```

## ⚙️ Configuración Recomendada para Cursor

### Extensiones Sugeridas:
1. **Tailwind CSS IntelliSense** - Autocompletado CSS
2. **Auto Rename Tag** - Renombrar tags automáticamente
3. **Prettier** - Formateo de código

### Configurar Formateo Automático:
1. Ve a: File → Preferences → Settings
2. Busca: "format on save"
3. Activa la opción "Format On Save"

## 🛠️ Comandos Útiles

### Desarrollo
```bash
npm run dev        # Ejecutar desarrollo completo
npm run client     # Solo frontend
npm run server     # Solo backend
```

### Verificación
```bash
npm run build      # Compilar para producción
npx tsc --noEmit   # Verificar tipos TypeScript
```

## 🎨 Personalización Rápida

### Cambiar Colores del Tema
Edita `client/src/index.css`:
```css
:root {
  --primary: hsl(217, 91%, 60%);      /* Azul principal */
  --accent: hsl(162, 88%, 40%);       /* Verde acento */
}
```

### Modificar Textos Principales
- **Título principal**: `client/src/components/hero-section.tsx` línea 24
- **Servicios**: `client/src/components/services-section.tsx`
- **Información de contacto**: `client/src/components/contact-section.tsx`

### Cambiar Información de Empresa
Edita estos archivos:
- `client/src/components/contact-section.tsx` (datos de contacto)
- `client/src/components/footer.tsx` (pie de página)
- `client/index.html` (meta tags SEO)

## 🔍 Debugging en Cursor

### Ver Errores en Tiempo Real
1. Abre la pestaña "Problems" en el panel inferior
2. Los errores TypeScript aparecerán automáticamente
3. Haz clic en cualquier error para ir directo al archivo

### Console del Navegador
1. Abre el navegador en `localhost:5000`
2. Presiona F12 para abrir Developer Tools
3. Ve a la pestaña "Console" para ver errores JavaScript

## ❌ Solución de Problemas

### Error: "Puerto 5000 en uso"
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

### Error: "Módulos no encontrados"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: TypeScript no reconoce tipos
En Cursor:
1. Presiona `Ctrl + Shift + P`
2. Escribe: "TypeScript: Restart TS Server"
3. Presiona Enter

## 📧 Funcionalidades Principales

### Formulario de Contacto
- **Ubicación**: `client/src/components/contact-section.tsx`
- **Validación**: Automática con Zod
- **Almacenamiento**: En memoria (se resetea al reiniciar servidor)

### Secciones de la Página
1. **Hero** - Mensaje principal y estadísticas
2. **Servicios** - Qué ofrece la empresa
3. **Beneficios** - Por qué elegir el servicio
4. **Proceso** - Cómo funciona (4 pasos)
5. **Testimonios** - Reseñas de clientes
6. **Sobre Nosotros** - Historia y estadísticas
7. **Cobertura** - Áreas de servicio
8. **Contacto** - Formulario y datos
9. **Footer** - Enlaces adicionales

## ✅ Verificación Final

Una vez configurado, deberías ver:

1. ✅ Página carga sin errores en `localhost:5000`
2. ✅ Formulario de contacto funciona (aparece mensaje de éxito)
3. ✅ Navegación suave entre secciones
4. ✅ Diseño responsive en móvil
5. ✅ No hay errores en la consola del navegador

## 🆘 Soporte

Si tienes problemas:

1. **Revisa la terminal** en Cursor para errores
2. **Verifica la consola** del navegador (F12)
3. **Consulta** el archivo `README.md` para más detalles
4. **Reinicia** el servidor: Ctrl+C y luego `npm run dev`

¡Tu landing page de FlyerDistribución está lista para personalizar!