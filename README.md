# Frontend — Gestor de Tareas

Interfaz web desarrollada con Astro para gestionar tareas. Se comunica con la API REST de Flask y esta pensada para desplegarse en Vercel.

## Tecnologias

- Astro 6
- Vanilla CSS
- JavaScript (sin frameworks)
- Node.js >= 22.12

## Requisitos previos

- Node.js 22.12 o superior
- npm

## Instalacion local

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/tu-repo.git
cd tu-repo

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con la URL de tu API

# 4. Levantar el servidor de desarrollo
npm run dev
```

La app queda disponible en `http://localhost:4321`.

## Variables de entorno

Copia `.env.example` como `.env` y completa los valores. El archivo `.env` nunca debe subirse a Git.

| Variable         | Descripcion                                         | Ejemplo                                  |
|------------------|-----------------------------------------------------|------------------------------------------|
| `PUBLIC_API_URL` | URL base de la API Flask (backend)                  | `http://localhost:5000`                  |

> Las variables con prefijo `PUBLIC_` son accesibles desde el navegador. En Vercel se configuran en Project - Settings - Environment Variables.

## Comandos disponibles

| Comando           | Descripcion                                    |
|-------------------|------------------------------------------------|
| `npm run dev`     | Inicia el servidor de desarrollo               |
| `npm run build`   | Genera el build de produccion en `dist/`       |
| `npm run preview` | Vista previa del build antes de desplegar      |

## Estructura del proyecto

```
frontend-astro/
├── public/                  # Archivos estaticos servidos directamente
├── src/
│   ├── components/
│   │   ├── TaskForm.astro    # Formulario para crear tareas
│   │   └── TaskList.astro    # Lista de tareas con edicion y eliminacion
│   ├── layouts/             # Layouts base de las paginas
│   ├── lib/                 # Utilidades compartidas (iconos, helpers)
│   ├── pages/
│   │   └── index.astro      # Pagina principal
│   ├── scripts/
│   │   └── task-list.js     # Logica de interaccion del listado de tareas
│   └── styles/
│       ├── global.css       # Estilos globales y variables CSS
│       └── task-list.css    # Estilos del componente TaskList
├── .env.example             # Plantilla de variables de entorno
├── .gitignore
├── astro.config.mjs         # Configuracion de Astro
└── package.json
```

## Despliegue en Vercel

1. Importar el repositorio en [vercel.com](https://vercel.com).
2. Vercel detecta Astro automaticamente; no es necesario cambiar el framework.
3. En Project - Settings - Environment Variables, agregar `PUBLIC_API_URL` con la URL de tu API desplegada en Render.
4. Hacer clic en **Deploy**.

## Relacion con el backend

Este frontend consume la API REST del backend Flask. Asegurate de que:

- En desarrollo: el backend corre en `http://localhost:5000` y `PUBLIC_API_URL` apunta ahi.
- En produccion: `PUBLIC_API_URL` apunta a la URL de Render y los `ALLOWED_ORIGINS` del backend incluyen el dominio de Vercel.
