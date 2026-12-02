# CLAUDE.md

Guía del proyecto para Claude (y para cualquier persona que se incorpore). **Mantener este fichero actualizado** cada vez que cambie la estructura, el flujo de trabajo o se tome una decisión relevante.

## Qué es

Portfolio personal de **Luis Fernández Freire (Game Designer)**, publicado con GitHub Pages en https://lff-gd.github.io.
Muestra los proyectos de videojuegos en los que ha participado (rol, equipo, motor, vídeo de gameplay y enlace de descarga).

- Repositorio: `github.com/lff-gd/lff-gd.github.io`
- Idioma del contenido: **español**.
- Sitio **estático**: HTML + CSS + JavaScript sin frameworks, sin build y sin dependencias de npm.

## Estructura

| Fichero | Uso |
|---|---|
| `index.html` | Página única. Cada proyecto es un `<section>` con título, subtítulo, texto, vídeo de YouTube, bloque "Saber más" desplegable y botón de descarga. |
| `style.css` | Estilos (el que se usa en la página). |
| `index.js` | Lógica del botón "Saber más / Ocultar". |
| `CSS/style.css`, `JavaScript/index.js` | Copias antiguas **que no se usan**. Pendiente de eliminar. |
| `CHANGELOG.md` | Historial de versiones. |
| `serve.ps1` | Servidor local de staging (PowerShell, sin dependencias). |
| `.claude/launch.json` | Configuración `staging` para que Claude arranque el servidor y lo abra en su navegador. |

### Añadir un proyecto nuevo
Copiar un bloque `<section class="content_blocks">` de `index.html` (con su `<div class="separator">`) y cambiar título, subtítulo (`Motor | Género | Contexto`), textos, `src` del iframe de YouTube y enlace de descarga. Los proyectos van del más reciente o relevante al más antiguo.

## Ramas y entornos

| Rama | Entorno | Descripción |
|---|---|---|
| `main` | **prod** | La rama que publica GitHub Pages. Es lo que ve todo el mundo. **No se desarrolla directamente aquí.** |
| `staging` | **staging** | Rama de desarrollo. Todo cambio se hace y se prueba aquí primero. |

GitHub Pages solo publica una rama, así que **staging no tiene URL pública: se ve en local** en http://localhost:8000.

Arrancar el servidor de staging (desde la raíz del repo, con la rama `staging` activa):

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

- Puerto por defecto 8000; otro puerto: `-Port 8080`. Se para con Ctrl+C.
- Envía `Cache-Control: no-store`, así que basta con recargar (F5) para ver los cambios.
- Se ha elegido PowerShell porque en el equipo actual no hay Python ni Node. Si hay Python, `python -m http.server 8000` sirve igual.
- Claude lo arranca con la configuración `staging` de `.claude/launch.json` (preview_start) y lo revisa en su navegador integrado, también a ancho móvil.

### Flujo de trabajo
1. Trabajar en `staging` (`git switch staging`). Commits pequeños y descriptivos.
2. Probar en local en **escritorio y móvil** (ancho ~375px) antes de dar algo por bueno.
3. Anotar los cambios en `CHANGELOG.md`, en la sección `[Unreleased]`.
4. Cuando staging esté listo para publicarse, se hace una **release**:
   - Mover `[Unreleased]` a una versión nueva con fecha en `CHANGELOG.md` y hacer commit en staging.
   - `git switch main && git merge --no-ff staging -m "Release vX.Y.Z"`
   - `git tag -a vX.Y.Z -m "vX.Y.Z"`
   - `git push origin main staging --tags`
   - Comprobar https://lff-gd.github.io (Pages tarda 1-2 minutos en actualizarse).
5. Después de una release, `main` y `staging` deben apuntar al mismo commit.

**Nunca** hacer push a `main` sin que el usuario lo haya pedido explícitamente: es producción.

## Versionado

Se usa [SemVer](https://semver.org/lang/es/) con tags `vX.Y.Z` sobre `main`:
- **MAJOR**: rediseño completo o cambio de estructura del sitio.
- **MINOR**: nuevas secciones, proyectos o funcionalidades.
- **PATCH**: correcciones (erratas, bugs, ajustes de estilo).

Versión actual en prod: **v0.1.0**.

## Convenciones

- Ficheros en **UTF-8** (ojo: `index.js` está en ISO-8859 y por eso se rompe la "á" de "Saber más"; hay que convertirlo).
- Colores actuales: fondo `#0f0f0f`, texto `#00ccff`, títulos `#00ddff`, cabecera y botones `#006688`, resaltados en blanco.
- Revisar la ortografía de los textos: el público son reclutadores y estudios.
- Mensajes de commit en español, en imperativo y descriptivos.

## Pendientes conocidos (revisión inicial, dic 2026)

Técnicos:
- [ ] Convertir `index.js` a UTF-8 (carácter roto en "Saber más").
- [ ] Quitar los `window.alert` de error de `index.js` y escuchar solo el botón (`querySelector('.box-text')` en vez de `childNodes[1]`).
- [ ] Cargar la fuente Poppins (Google Fonts) o cambiar de fuente.
- [ ] Eliminar `CSS/` y `JavaScript/` (duplicados) y los dos Font Awesome que no se usan.
- [ ] `lang="es"`, `meta description`, Open Graph y favicon.
- [ ] Cambiar los `style="color: white;"` en línea por una clase.

UX:
- [ ] Diseño responsive: header, títulos, iframes (`aspect-ratio: 16/9; width: 100%`), `.btn-container` y paddings en `vh`.
- [ ] Portada (hero) con nombre, rol, frase de presentación y enlaces a CV, LinkedIn y email.
- [ ] Navegación: Proyectos · Sobre mí · Contacto.
- [ ] "Saber más" como `<button>` accesible (`aria-expanded`).
- [ ] Valorar una rejilla de tarjetas de proyecto.

Contenido (enfoque de selección/RRHH):
- [ ] Resumen visible por proyecto: Rol · Equipo · Duración · Motor · Logro clave.
- [ ] Sacar los logros que ahora están escondidos en "Saber más" (líder de Diseño, equipo de 35, premio GGJ 2023, publicado en Steam).
- [ ] Sección de habilidades con palabras clave (Level Design, Combat/Enemy Design, Balancing, GDD, Playtesting, QA, UE4, Unity, C#, Blueprints).
- [ ] Corregir erratas: "Projecto", "verisón", "riquisitos", "asuencia", "correspndiente", "posteiori", "Porfolio", "fuí", tildes en "realicé/desarrollé/diseñé", y "finales del siglo XXI" → "XX".
