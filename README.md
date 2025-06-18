# FlyerDistribución - Landing Page

Una landing page profesional en español para un servicio de distribución de folletos en mostradores de negocios.

## Características

- **Landing page completa** con secciones de héroe, servicios, beneficios y testimonios
- **Formulario de contacto** con integración backend para captura de leads
- **Contenido profesional en español** optimizado para B2B
- **Diseño responsive** con componentes UI modernos
- **Optimización SEO** con meta tags y datos estructurados
- **Esquema de colores personalizado** (azul primario, verde acento)

## Tecnologías

- **Frontend:** React + TypeScript + Vite
- **Backend:** Express.js + TypeScript
- **UI:** Tailwind CSS + Radix UI (shadcn/ui)
- **Formularios:** React Hook Form + Zod
- **Estado:** TanStack Query
- **Almacenamiento:** En memoria (MemStorage)

## Instalación y Configuración

### Prerrequisitos

- Node.js 18+ 
- npm o yarn

### Pasos de instalación

1. **Clona o descarga el proyecto**
   ```bash
   # Si tienes git configurado
   git clone <repository-url>
   cd flyer-distribucion
   
   # O simplemente descarga y extrae los archivos
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

4. **Abre tu navegador**
   - Visita: `http://localhost:5000`
   - El proyecto sirve tanto frontend como backend en el mismo puerto

## Scripts Disponibles

```bash
# Desarrollo (inicia frontend y backend)
npm run dev

# Solo backend
npm run server

# Solo frontend
npm run client

# Build para producción
npm run build

# Servidor de producción
npm start
```

## Estructura del Proyecto

```
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes UI
│   │   ├── pages/         # Páginas de la aplicación
│   │   ├── lib/           # Utilidades y configuración
│   │   └── hooks/         # Custom hooks
│   └── index.html
├── server/                # Backend Express
│   ├── index.ts          # Servidor principal
│   ├── routes.ts         # Rutas API
│   ├── storage.ts        # Almacenamiento en memoria
│   └── vite.ts           # Configuración Vite
├── shared/               # Tipos compartidos
│   └── schema.ts         # Esquemas Zod y tipos
└── package.json
```

## Funcionalidades

### Formulario de Contacto
- Validación completa con Zod
- Campos: nombre, email, teléfono, empresa, tipo de negocio, cantidad de folletos
- Almacenamiento en memoria de las consultas
- Notificaciones toast de éxito/error

### Secciones de la Landing Page
1. **Hero Section** - Mensaje principal y estadísticas
2. **Servicios** - Distribución estratégica, seguimiento, red de negocios
3. **Beneficios** - Costo-efectivo, targeting preciso, disponibilidad 24/7
4. **Proceso** - 4 pasos del servicio
5. **Testimonios** - Reseñas de clientes
6. **Sobre Nosotros** - Información de la empresa y estadísticas
7. **Cobertura** - Áreas de servicio
8. **Contacto** - Formulario y información de contacto
9. **Footer** - Enlaces y redes sociales

### SEO Optimizado
- Meta tags descriptivos
- Open Graph para redes sociales
- Datos estructurados (Schema.org)
- Títulos y descripciones únicos

## Personalización

### Colores
Los colores están definidos en `client/src/index.css`:
- **Primario:** Azul (`hsl(217, 91%, 60%)`)
- **Acento:** Verde (`hsl(162, 88%, 40%)`)
- **Neutrales:** Escala de grises

### Contenido
- Edita los componentes en `client/src/components/`
- Modifica los textos directamente en cada componente
- Ajusta las imágenes (actualmente usando Unsplash)

### Base de Datos
Para usar una base de datos real:
1. Configura PostgreSQL
2. Actualiza `server/storage.ts` para usar Drizzle ORM
3. Ejecuta las migraciones correspondientes

## Soporte

Para dudas o problemas:
- Revisa la consola del navegador para errores
- Verifica que todas las dependencias estén instaladas
- Asegúrate de usar Node.js 18+

## Licencia

Este proyecto es de uso libre para propósitos educativos y comerciales.