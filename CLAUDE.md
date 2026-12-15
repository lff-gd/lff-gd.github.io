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
| `index.html` | Página única con dos **pestañas** (`main > section.view`; solo se ve una, la otra lleva `hidden`): **Experiencia y formación** (`#experiencia`: cronograma + resumen en texto) y **Proyectos** (`#proyectos`). `setupViews()` en `index.js` elige la pestaña según el `#ancla` (`#proyectos` o el id de algo de dentro, p. ej. `#p-the-root`, abre Proyectos; lo demás, Experiencia), marca el enlace activo con `aria-current="page"` y recoloca el cronograma al volver a él. La sección toma el color del ámbito elegido (`#proyectos[data-scope]` → `--scope-c`: verde en Formación, azul en Profesional) en el título, la raya de la cabecera y los títulos de los proyectos. Proyectos tiene una cabecera (`.proj-head`) con el título **"Proyectos: <ámbito>"** (`#proj-scope-name`, del color del bloque) y dos bloques (`.proj-block`, con su título solo para lectores de pantalla; solo se ve el del ámbito elegido, por defecto Formación). El **ámbito** se elige en la franja de Proyectos del menú (`selectScope()` en `index.js`): **Profesional** (`#proj-pro`, azul) y **Formación** (`#proj-edu`, verde), cada uno con las subsecciones **Tecnología** y **Videojuegos** (`#pro-tech`, `#pro-games`, `#edu-tech`, `#edu-games`); una subsección sin proyectos lleva el aviso `.proj-empty`. Decisión del usuario (dic 2026). Los dos bloques usan el diseño del boceto del usuario: subtipo en la **cabecera**, tras el título (`.proj-head` > `.proj-kind[data-block]`, uno por bloque; `selectScope()` muestra el del ámbito elegido): `.dial-label` (› nombre, al tamaño del título) y, al lado derecho, `.dial`: un rombo (`::before`, mismo estilo que el del recuadro del año del cronograma; decisión del usuario) con el nº de proyectos `.kind-count` dentro y, en su borde izquierdo, el selector `.dial-group` (botón `.dial-swap-btn` de intercambiar, en sentido horario, + raya + hueco del activo, un solo contenedor del alto del activo y con su borde derecho en el del activo): las dos pestañas `.dial-ico` (`role="tab"`) en el perímetro, la actual a la izquierda y grande, la otra a la derecha, pequeña y apagada con tonos oscuros (`filter: brightness`), las dos fuera del rombo (rectángulo de 56×112px con borde blanco y esquinas rectas; al cambiar, los bloques `.dial-ico[data-pos]` recorren los lados del rombo con la Web Animations API (`route()`: vértice → vértice de arriba o de abajo → otro vértice); nombre, número y panel salen con fundido (`.is-leaving`) y entra el nuevo; el activo, de 42px como el número y pegado a él; `select(tab, focus, dir)` admite los dos sentidos, pero el botón solo usa el horario; `.kind-count` y `.dial` van al lado derecho de la cabecera, el número en un cuadrado blanco): la pequeña también las intercambia y el círculo gira media vuelta (`--a` acumulado); al lado, `.dial-label` con el nombre; se abre la que tiene proyectos y, en cada pestaña con proyectos, un **carrusel** (`.carousel` > `.car-viewport` > `.car-track` > `article.car-slide`). Encima, la barra `.car-scrub` (una por carrusel, del ancho del clip): marcas `.car-scrub-mark` por proyecto (los extremos `.is-end`, en rombo; con un solo proyecto la barra no sale) y tirador `.car-scrub-knob` (`role="slider"`) con el número del proyecto; se arrastra, se pulsa una marca o se usan las flechas. Encima de los clips, una cabecera común fija `.car-shead` (la crea el JS; la `.car-head` de cada slide queda oculta): `.car-head-slot` con el `.car-head-text` (título y subtítulo) del proyecto actual, que cambia con fundido en el sentido del desplazamiento (`swapHead()`; su alto mínimo es el del título más alto, medido en `layout()`), y `.car-head-actions` (ancho fijo; botones redondos de icono, nombre en `title`/`aria-label`: Ver descripción, oculto si el proyecto no tiene texto, y Descargar, con el `href` del `.btn-download` del proyecto, oculto si no tiene; en móvil, fila propia bajo el título). La descripción no lleva recuadro (texto blanco, destacados en el color del ámbito); "Saber más" es un círculo con flecha abajo/arriba (`fa-chevron-down`/`up`) sobre una raya (`.car-actions::before`) que separa el texto reducido del ampliado; con `order` el botón queda fijo y el texto ampliado sale debajo, con despliegue/repliegue animado (Web Animations sobre `.more`) y desplazamiento a su inicio; al final, `.car-to-top` vuelve al inicio de la descripción (solo con `.carousel.is-expanded`); plegada (sin `.is-expanded`) el texto mide siempre 5 líneas y el carrusel toma solo el alto del proyecto más alto (sin fijarlo en JS), para que la página no cambie de alto; al desplegar, se baja al inicio de la descripción. La descripción de cada slide (`.car-desc`) se muestra en una zona fija `.car-shared` bajo el carrusel: `go()` mueve ahí la del proyecto actual y solo su texto entra con fundido. Cada slide: `.car-head` (título `h4`, subtítulo `Motor | Género | Contexto`), `.car-media` (uno o más `.media-item`: `div.video-wrap` con iframe de YouTube con `enablejsapi=1` para poder pausarlo, o `img.media-item`; sin clips, el recuadro provisional `div.media-item.media-empty`; con más de uno, el JS pone puntos `.car-dots`) y `.car-desc` (texto y la fila `.car-actions`: "Saber más" y el botón `.btn-download` con icono). Se ve uno y asoman los vecinos (solo sus clips, atenuados); flechas `.car-arrow`, deslizar o pulsar el vecino cambian de proyecto. En `.carousel`: `--gap` = hueco entre proyectos, donde van las flechas (más ancho que `--arrow` para que no tapen los clips; 84px/58px, en móvil 40px/34px) y `--w` = ancho del proyecto (hasta 840px; la sección Proyectos es `.section-wide`, como Experiencia; cada bloque lleva barra de color a los dos lados). `setupProjectTabs()`, `setupCarousels()` y `revealProject()` en `index.js` (esta última abre la pestaña y el proyecto al seguir un `#p-xxx`). Con un solo proyecto se ocultan el contador y las flechas. El logo del menú es solo el nombre. **Franjas deslizantes del menú** (`.reveal`, `setupReveals()`; decisión del usuario dic 2026): **Proyectos** (`#proj-nav`; icono de carpeta `.folder-ico` cerrada que se abre si Proyectos está seleccionado: abre la pestaña y deja ver dos **carteles** `.sign` colgados del rail con dos cuerdas (`::before` y `::after`, cada una con su nudo): Profesional y Formación; el elegido lleva `aria-pressed`, relleno de su color y con una barra dentro, de borde a borde bajo el nombre (`.sign-board::after`), y se balancea al elegirlo. Balanceo de cuerdas: `--sw` (ángulo registrado con `@property`) gira las cuerdas sobre su nudo y el cartel se desplaza con su extremo (`sin`/`cos` de `--sw` por `--cord`) sin girar; el otro solo enseña el icono; todos oscilan al pasar el ratón y en el otro y su nombre se despliega dentro del cartel; con la franja ya abierta (`.is-settled`) su ancho sigue al contenido sin transición) y **Contacto** (`#contact`; icono de agenda que pasa a libro abierto con la franja abierta; si la pestaña activa es Proyectos, su botón sigue marcado aunque se abra Contacto (decisión del usuario); carteles `.sign.sign-contact` con el mismo estilo, correo y LinkedIn, siempre con icono, etiqueta y dato; oscilan al pasar el ratón). Pueden estar abiertas a la vez (decisión del usuario: abrir Contacto no pliega los carteles de Proyectos); cada una se cierra con su botón, y todas con Escape o un clic fuera de las franjas. El rail de la franja empieza en su borde izquierdo, justo detrás del botón (sin tope a ese lado); no se dibuja sobre el resto del menú (decisión del usuario). Al pulsar, los enlaces del menú se deslizan a la izquierda como una tarjeta y dejan ver la franja oscura, bajo un rail decorativo (`::after`, con un tope en cada extremo); en Contacto, `#contact-panel` con los dos carteles (dato subrayado, como antes). Sin botón de cerrar: se cierran con su propio botón, Escape o clic fuera. La franja crece de 0 a `--reveal-w` (ancho de `.reveal-inner`, lo mide `index.js`) con el contenido anclado a la derecha, de ahí el efecto de descubrir lo que hay debajo; `::before` es la sombra de la tarjeta. Solo iconos entre 901 y 1600px en Contacto y entre 901 y 1250px en Proyectos (no caben los textos) (el dato va en el `title`); en el menú móvil, acordeón. Cerrada lleva `inert`. Los ajustes van **dentro del menú principal** (`.nav-tools`): engranaje decorativo, botón de idioma (`#lang-btn`: bandera actual; despliega con animación, en vertical y justo debajo, la columna `#lang-menu` con las banderas de los demás idiomas, sin texto). Una línea vertical (`.nav-tools::before`) los separa de los enlaces y pulsador luna/sol para el modo oscuro/claro (la animación la hace el CSS según `data-theme`; sin textos). El cambio de tema dura ~1 s: los colores que cambian entre temas están registrados con `@property` al principio de `style.css` (si se añade uno nuevo, registrarlo y añadirlo a su `transition`). Es la fuente de verdad del texto en español. |
| `timeline-data.js` | Datos del cronograma de experiencia (puestos, formación y proyectos con fechas), con textos en ES y EN. |
| `media/<id>/` | **Clips propios** de cada proyecto (MP4, 16:9), p. ej. `media/p-dhm/`. El usuario los deja en `contenido/Clips/<id>/` (no se publica) y se copian aquí; en el HTML van como `<video class="media-item" src="media/<id>/x.mp4#t=0.5" controls muted playsinline preload="metadata">` dentro de `.car-media` (con varios, el JS pone los puntos; `pauseVideos()` también los pausa). Todo lo de esta carpeta es público: revisar antes que no salgan datos confidenciales. |
| `img/` | Imágenes de la web: logos de las tarjetas del cronograma (`hi-iberia.jpg`, `telefonica.jpg`, `uam.jpg`, `ucm.jpg`, `smoki-tanuki.jpg`), banderas del selector de idioma (`flag-es.png`, `flag-us.png`: recortes cuadrados de 160 px de las banderas que dio el usuario) y `placeholder.svg` (imagen provisional si un elemento no tiene `image`). |
| `contenido/contenido.xlsx` | Documento de trabajo del usuario (en `.gitignore`, **no se publica**). Ver "Flujo de contenido". |
| `translations.js` | Textos en **inglés** (`window.TRANSLATIONS.en`). Cada clave coincide con un `data-i18n="clave"` del HTML. Si falta una clave se muestra el español. |
| `style.css` | Estilos. Toda la paleta y la fuente están en variables CSS al principio (`:root` = oscuro, `:root[data-theme="light"]` = claro). |
| `index.js` | Lógica: idioma, modo oscuro (ambos se guardan en `localStorage`), menú de ajustes, menú móvil, sección de contacto, generación del cronograma y botones "Saber más". |
| `CSS/style.css`, `JavaScript/index.js` | Copias antiguas **que no se usan**. Pendiente de eliminar. |
| `CHANGELOG.md` | Historial de versiones. |
| `serve.ps1` | Servidor local de staging (PowerShell, sin dependencias). |
| `.claude/launch.json` | Configuración `staging` para que Claude arranque el servidor y lo abra en su navegador. |

### Añadir un proyecto nuevo
Copiar un `<article class="project car-slide">` dentro del `.car-track` de la pestaña que toque (`#pro-tech`, `#pro-games`, `#edu-tech`, `#edu-games`; si estaba vacía, convertir su panel en `.carousel` como el de Videojuegos, con `.car-viewport`, `.car-track` y las dos `.car-arrow`, y quitar su `.proj-empty`). Para varios clips, añadir más `.media-item` en su `.car-media` (los iframes de YouTube con `enablejsapi=1`; los clips propios, `<video class="media-item">` con el MP4 en `media/<id>/`). Cambiar título, subtítulo (`Motor | Género | Contexto`), textos, clips y enlace de descarga. Los proyectos van del más reciente o relevante al más antiguo. Hay que dar un `id` nuevo al bloque "Saber más" (`more-xxx`) y a su botón (`aria-controls`), y **añadir la traducción al inglés** en `translations.js` con las mismas claves `data-i18n` (`p.xxx.sub`, `p.xxx.intro`, `p.xxx.more`).

### Cronograma de experiencia
Es una línea de tiempo **horizontal** que se dibuja entera en `index.js` a partir de `timeline-data.js` (el HTML solo tiene el contenedor `.timeline`).
- **Línea blanca** dividida en años; línea discontinua de "Hoy".
- **Colores (decisión del usuario, dic 2026)**: **trabajo** (`type: 'job'`) = círculos + barra **azul**: azul vivo con brillo si es el actual (`to: 'present'`, `--current`; efecto pulsante que se desactiva con `prefers-reduced-motion`) y **azul apagado** si ya terminó (`--job-past`, `#4f74b3`, alejado del verde a propósito). **Formación** (`'study'`) = círculos + barra **verde vivo** (`--study`, `#2fbf5f`). **Proyectos** (`'project'`) = rombos del color de su ámbito: campo `scope` = `'study'` (verde, por defecto) o `'work'` (azul apagado). Los contadores de los extremos y del recuadro del año van en color neutro. La leyenda va en dos filas (decisión del usuario, dic 2026): **Experiencia:** Empleo actual | Empleo anterior | Proyecto laboral (solo si hay alguno en el cronograma) y **Formación:** Estudios académicos | Proyecto; cada título con el icono del menú (maletín / birrete). En móvil, sin las rayas separadoras.
- **Tarjetas**: barras y nodos (círculos/rombos) son `<button>`. Al pulsar uno, el panel `#tl-detail` (encima de la línea y **debajo del recuadro del año**) crece con una animación, **el cronograma baja** y se muestra la tarjeta con **imagen + datos** (título, organización, fechas, descripción, palabras clave) y una flecha hacia el elemento. Solo hay una abierta; se cierra con la ×, Escape, otro clic fuera o pulsando de nuevo el elemento. La imagen es el campo `image` de cada elemento de `timeline-data.js` (si falta, se usa `img/placeholder.svg`) y se muestra en un **marco hexagonal**: se ve entera y lo que sobra del hexágono se rellena con `imageBg` (color de fondo del logo); `imageFit: 'cover'` hace que llene todo el hexágono (fotos sin fondo liso, p. ej. Telefónica).
- **Etiquetas**: cada elemento lleva encima su nombre corto (`short` en `timeline-data.js`; si falta, `title`) unido con un palito. `positionAll()` las reparte en filas (`maxRows`) por importancia: en curso > puestos > formación > proyectos; las que no caben no se muestran. El alto del panel usa como mínimo las filas de la vista completa (decisión del usuario: que no encoja al pasar a una franja). Son pulsables pero no enfocables (`aria-hidden`): para teclado están los nodos. Su palito sale pasado el icono (el icono queda a la izquierda del nodo) y, antes de subir de fila, la etiqueta se desliza a los lados: el palito puede salir de cualquier punto de su borde (pasado el icono) y, en los periodos, llegar a cualquier punto visible de la barra. `pack()` prueba dos órdenes (por importancia, y primero los proyectos, que no se pueden mover) y se queda con el que enseña más etiquetas y usa menos filas.
- **Resumen en texto** (`.cv-summary`, bajo el cronograma): experiencia, formación y proyectos destacados escritos en el HTML para buscadores, lectores de pantalla y herramientas de selección (no ejecutan JS). **Al cambiar `timeline-data.js` o los proyectos, actualizar también este resumen** (claves `cv.*` en `translations.js`) y el JSON-LD del `<head>`.
- **Vista inicial**: la página abre el cronograma en **vista completa**, con la franja actual de 4 años resaltada (`.tl-window`); al pulsarla, con la mitad "retroceder" del botón circular o con el botón inferior `#tl-full`, se pasa a la franja actual.
- **Recorrido del botón circular**: franja más antigua (límite izquierdo: solo avanzar) … franja actual → **vista completa** (límite derecho: solo retroceder, que vuelve a la franja actual).
- **Franjas de 4 años** (`WIN` en `index.js`): se ve una franja de 4 años (el año enfocado es el 2.º). Un **único botón circular a la derecha** (`#tl-nav`) partido en dos mitades: `#tl-prev` (izquierda, retroceder) y `#tl-next` (derecha, avanzar), que mueven la franja **de 2 en 2 años** (`STEP`). En un extremo la mitad que no sirve se pliega y la otra ocupa todo el círculo. El último año visible es, como mucho, el siguiente al actual. El botón está también en la vista completa (solo con "retroceder").
- **Recuadro del año** (`#tl-yearbox`, fila 1 del `.tl-stage`, encima de la tarjeta): año enfocado (el que está bajo el ratón o, si no, el 2.º de la franja; en la vista completa, el actual) y, a su derecha, cuántos proyectos hay en ese año. El ratón además ilumina el año (`.tl-focus`).
- En los extremos hay iconos (rombo = proyectos, círculo = puestos o estudios) con el nº de elementos fuera de la franja; pulsarlos salta hasta el más cercano.
- **Desde 2020**: `start` de `timeline-data.js` es el primer año que se dibuja; lo anterior no se muestra y las barras que empiezan antes (Grado, 2016) salen cortadas por la izquierda.
- **Botones bajo el cronograma**: son de icono (la etiqueta va en `title`/`aria-label` y la pone `syncMode()`): `#tl-split` = tres líneas (desglosar) / una línea (unir, `fa-slash` girado −38,66°); `#tl-full` = `fa-expand` (ver completo) / `fa-compress` (volver a la franja actual). Iconos elegidos por el usuario (catálogo en `contenido/iconos-font-awesome.png`).
- **Unido / desglosado** (botón `#tl-split` bajo el cronograma): por defecto puestos, formación y proyectos van **sobre la línea**; si un periodo empieza mientras otro sigue activo se dibuja más fino encima (`--depth`). Desglosado, puestos (carriles 1…) y formación (más arriba) salen de la línea, cada grupo en sus carriles y rodeado por un recuadro de su color con su letra a la izquierda (`.tl-group`: T abajo, E arriba); los proyectos se quedan en la línea. Se tolera ~1 mes de solape (puesto que acaba el mismo mes que empieza otro). `--line-y` está registrada con `@property` para que el cambio se anime (de arriba abajo). `--lane` también está registrada (y en la `transition` de barras y nodos), así que al desglosar las barras suben desde la línea hasta su carril. Los recuadros `.tl-group`, al aparecer, no bajan desde arriba: se colocan ya en su sitio (`.is-entering` quita la transición de top/alto), quedan recortados mientras se mueve todo (.45s) y después se rellenan de izquierda a derecha con `clip-path` (decisión del usuario).
- La marca de "hoy" es blanca (`--tl-today`). Las etiquetas llevan el borde entero del color del tipo y empiezan por el **icono del tipo** (`keyIcon()`: maletín = empleo y birrete = formación, los del menú; carpeta = proyecto); los recuadros del desglose (`.tl-group-key`) llevan el mismo icono.
- Las posiciones se expresan con `calc()` relativo al ancho, así que al cambiar de franja todo se desliza (transición CSS). Panel con degradado (`--tl-panel`) y tamaños grandes controlados por `--node`, `--bar`, `--nav`, `--yr` en `.timeline`.
- **Móvil (ancho ≤ 700px): versión vertical** (`renderVertical()` en `index.js`, clases `.tlv-*`; `.timeline.is-vertical` oculta la horizontal y los botones de debajo). Arriba lo más reciente (`yTop` = año siguiente al actual) y abajo `start`; 170px por año. Columna 0 = eje con los proyectos; luego columnas de puestos y de formación (las que se solapan, en columnas distintas). Como en horizontal, si un periodo acaba (~1 mes) donde empieza otro de su columna, su nodo de fin es un aro (`.tlv-node.is-ring`) alrededor del inicio del siguiente. A la derecha, etiquetas (letra + nombre corto + fechas) unidas con líneas SVG al nodo inicial de cada periodo (como en escritorio); si se pisan, la siguiente baja. El recuadro del año (`.tlv-yearbox`, `position: sticky`) muestra el año que hay a ~40% de la altura de la pantalla y se ilumina su franja. Pulsar una etiqueta o elemento abre un `<dialog class="tl-modal">` con una copia de la tarjeta de escritorio. Se rehace al cambiar de idioma o de ancho (no al cambiar solo el alto, que en el móvil pasa al hacer scroll).
- Campos de cada elemento y significado: ver la cabecera de `timeline-data.js`. Los textos llevan `{ es, en }`. `example: true` marca filas de ejemplo (borde discontinuo + etiqueta); **quitarlo al poner datos reales**.

### Flujo de contenido: Excel → web
El contenido se escribe en **`contenido/contenido.xlsx`** (hojas: Instrucciones, Experiencia, Proyectos, Contacto). Esa carpeta está en `.gitignore` a propósito: GitHub Pages publica todo lo que haya en el repo, y el Excel lleva borradores y datos personales. Cuando el usuario avise de que lo ha rellenado: leerlo (skill xlsx / openpyxl), redactar desde las palabras clave lo que falte (ES y EN), **enseñarle los textos antes de publicar** y volcarlos a `timeline-data.js` (Experiencia), a `index.html` + `translations.js` (Proyectos) y al panel `#contact-panel` del menú (Contacto). La hoja **Proyectos** (rehecha en dic 2026) tiene una fila por proyecto con las columnas de la web: ID (`p-xxx`), Ámbito, Subtipo, Orden, Título, Subtítulo ES/EN, Resumen ES/EN (texto de 5 líneas), Descripción detallada ES/EN ("ver más"), Enlace de descarga y Vídeo, más datos de apoyo que aún no se muestran (Rol, Equipo, Duración, Palabras clave, Logro). El texto usa marcas sencillas que hay que pasar a HTML al volcarlo: `**negrita**` → `<strong class="hl">`, `_cursiva_` → `<i>`, `[texto](url)` → `<a>`, línea en blanco → `<br /><br />`, línea que empieza por `- ` → `<span class="li">` (elemento de lista: bloque con un rombo del color del ámbito; va dentro del `<p>`, así que no rompe el recorte a 5 líneas). Tipos del Excel → código: `puesto` = `job`, `proyecto` = `project`, `formación` = `study`. Regenerar la plantilla (si hiciera falta) requiere `openpyxl` (`pip install openpyxl`).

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
   - Mover `[Unreleased]` a una versión nueva con fecha en `CHANGELOG.md`, **subir el `?v=X.Y.Z` de `style.css` y de los `.js` en `index.html`** y hacer commit en staging. (GitHub Pages deja guardar los ficheros 10 minutos en la caché del navegador; sin cambiar la versión, quien ya hubiera entrado vería el HTML nuevo con el CSS/JS viejos y la página rota, como pasó con la v0.3.0.)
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

**Decisión del usuario (dic 2026):** por ahora cada release sube solo el PATCH (`0.3.x`), aunque traiga funcionalidades nuevas. El MINOR/MAJOR se sube únicamente cuando el usuario diga que hay un cambio relevante.

Versión actual en prod: **v0.3.8**.

## Convenciones

- Ficheros en **UTF-8**.
- Todo texto nuevo visible lleva `data-i18n="clave"` en el HTML (español) y su traducción en `translations.js` (inglés). Los textos del JS que no están en el HTML se declaran en el objeto `ES` de `index.js`.
- Colores: no escribir hex sueltos en el CSS; usar las variables de `:root` (`--primary`, `--secondary`, `--tertiary`, `--text`, `--title`, `--surface`...) para que funcionen el modo oscuro y el claro.
- Paleta (modo oscuro): fondo `#0f0f0f`, cajas `#000000`, texto `#00ccff`, títulos `#00ddff`, **principal `#006688`** (azul petróleo, tono ≈195°), **secundario `#2ee6a6`** (menta: foco de teclado, etiquetas de ejemplo) y **terciario `#c8f25d`** (lima; ya no se usa en el cronograma). Los colores del cronograma (trabajo azul, formación verde) se describen en "Cronograma de experiencia". Decisión del usuario (dic 2026). En modo claro se usan versiones oscurecidas (`#087a50` y `#557300`) por contraste.
- Tipografía (decisión del usuario, dic 2026): **titulares en Chakra Petch** (`--font-heading`, cargada desde Google Fonts en el `<head>`) y **texto en Tahoma** (`--font-body`, con Verdana/Geneva/sans-serif de reserva: Tahoma solo existe en Windows).
- Modo oscuro por defecto; idioma por defecto español. Ambas preferencias se recuerdan en `localStorage`.
- Revisar la ortografía de los textos: el público son reclutadores y estudios.
- Mensajes de commit en español, en imperativo y descriptivos.

## Pendientes conocidos (revisión inicial, dic 2026)

**Antes de publicar en prod (bloqueantes):**
- [x] Cronograma: puestos y formación reales volcados (Talentum/Telefónica, Hi-Iberia, Grado UAM, Máster UCM). Falta fecha de Gloom Reaper y revisar palabras clave.
- [x] Imágenes de las tarjetas: logos de Hi-Iberia, Telefónica, UAM y UCM puestos. Falta `img/smoki-tanuki.jpg` en su tarjeta (parece de Gloom Reaper, que aún no tiene fechas) y las imágenes de los proyectos.
- [x] Contacto: correo y LinkedIn reales en `#contact-panel`.
- [ ] Proyectos > Profesional > Tecnología: rellenar la ficha de **DHM: Módulo de Integración (Witbe)** (`#p-dhm`, ahora "Ficha en preparación"): rol, equipo, tecnologías, fechas, descripción. Valorar añadirlo al cronograma como proyecto `scope: 'work'` y al resumen.

Diseño:
- [x] Paleta secundaria/terciaria elegida: menta + lima.
- [x] Tipografía elegida: Chakra Petch (titulares) + Tahoma (texto).
- [ ] **Alojar Chakra Petch en el repo** (woff2 + `@font-face`) en vez de cargarla desde Google Fonts: evita enviar la IP de los visitantes a Google (RGPD). Requiere descargar los ficheros de la fuente.
- [ ] Revisar el tema claro (contrastes y gusto): se definió provisionalmente.
- [ ] Texto del cuerpo: hoy sigue en cian `#00ccff` (heredado). Valorar blanco, como se comentó.

Técnicos:
- [x] Convertir `index.js` a UTF-8 (se reescribió entero).
- [x] Quitar los `window.alert` de error de `index.js` y no depender de `childNodes[1]`.
- [ ] Eliminar `CSS/` y `JavaScript/` (duplicados sin usar).
- [x] Quitar los Font Awesome que no se usaban (queda solo la 5.15.1 de iconos).
- [x] `lang` dinámico y `meta description`. [ ] Open Graph y favicon.
- [x] Cambiar los `style="color: white;"` en línea por la clase `.hl`.

UX:
- [x] Diseño responsive: cabecera con menú móvil, iframes 16:9, paddings fluidos.
- [ ] Portada (hero) con nombre, rol, frase de presentación y enlaces a CV, LinkedIn y email.
- [x] Navegación: Experiencia laboral · Proyectos · Contacto · (engranaje, idioma, modo). (Falta "Sobre mí", si se quiere.)
- [x] "Saber más" como `<button>` accesible (`aria-expanded`).
- [ ] Valorar una rejilla de tarjetas de proyecto.

Contenido (enfoque de selección/RRHH):
- [ ] Resumen visible por proyecto: Rol · Equipo · Duración · Motor · Logro clave.
- [x] Sacar los logros que ahora están escondidos en "Saber más": hecho en el resumen "Proyectos destacados" (valorar también en cada proyecto) (líder de Diseño, equipo de 35, premio GGJ 2023, publicado en Steam).
- [ ] Sección de habilidades con palabras clave (Level Design, Combat/Enemy Design, Balancing, GDD, Playtesting, QA, UE4, Unity, C#, Blueprints).
- [x] Corregir erratas y tildes de los textos de los proyectos (hecho al pasarlos a ES/EN; ver CHANGELOG). Releer con calma antes de publicar.
