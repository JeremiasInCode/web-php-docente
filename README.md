# Introducción a PHP · Recurso web

Sitio educativo de una sola página sobre **PHP: conceptos y configuración del entorno de desarrollo**, basado en el material del Prof. Jeremías Erba.

Incluye todo el contenido del PDF como recurso web interactivo:

- ¿Qué es PHP?
- Características y requisitos del lenguaje
- ¿Cómo funciona una petición? (simulación animada navegador ⇄ servidor y el rol de XAMPP, justo antes de la instalación)
- Instalación paso a paso de **Visual Studio Code + Intelephense** y **XAMPP**, con las capturas del PDF (ampliables con clic)
- Primer programa `ejemplo1.php`
- Lista de verificación interactiva (guarda tu progreso en el navegador)
- Problemas frecuentes

## Características técnicas

- HTML, CSS y JavaScript puros: **sin build, sin dependencias instalables**
- Diseño **responsive** (móvil, tablet y escritorio)
- **Animaciones** al hacer scroll, texto animado, contadores y transiciones
- **Tema claro / oscuro** (paleta azul en oscuro) con preferencia guardada
- Accesibilidad: navegación por teclado, `aria-*`, respeto por `prefers-reduced-motion`
- Listo para **GitHub Pages**

## Estructura

```
web-php-docente/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── assets/
│   ├── favicon.svg
│   └── pdf/          # capturas extraídas del PDF (WebP)
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── .nojekyll
└── README.md
```

## Ver el sitio localmente

No hace falta instalar nada. Desde la carpeta del proyecto:

```bash
python -m http.server 8000
```

Y abrir <http://localhost:8000>.

> También podés abrir `index.html` directamente, pero conviene usar un servidor local para que todo funcione igual que en producción.

## Publicar en GitHub Pages

1. Creá un repositorio nuevo en GitHub (por ejemplo `web-php-docente`).
2. Subí el contenido:

```bash
git init
git add .
git commit -m "Sitio web: Introducción a PHP"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/web-php-docente.git
git push -u origin main
```

3. En GitHub, entrá a **Settings → Pages**.
4. En *Build and deployment*, elegí **Source → GitHub Actions**.
5. Hacé push a `main`: el workflow incluido (`.github/workflows/deploy-pages.yml`) publica el sitio automáticamente.

En uno o dos minutos el sitio queda publicado en:

```
https://TU-USUARIO.github.io/web-php-docente/
```

### Opcional: sitio de usuario

Si querés que la URL sea `https://TU-USUARIO.github.io`, nombrá el repositorio
`TU-USUARIO.github.io` y publicá el contenido en la rama `main`.

## Personalización

- **Colores y tipografías:** variables al inicio de `css/styles.css` (`:root`, `[data-theme="dark"]`, `[data-theme="light"]`).
- **Contenido:** todo el texto está en `index.html`, organizado por secciones con `id`.
- **Checklist:** inputs con `data-check` en `index.html`.
- **Capturas:** archivos en `assets/pdf/`; se amplían con clic (lightbox en `js/main.js`).

## Créditos

Material original: *Introducción a PHP: conceptos y configuración del entorno de desarrollo* — Prof. Jeremías Erba.
