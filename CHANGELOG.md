# Changelog

Todos los cambios relevantes del portfolio se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

## [0.2.0] - 2026-12-03

### Añadido
- Sección **Experiencia laboral**: cronograma **horizontal** 2020–2030 con línea blanca dividida en años y línea de "hoy". Puestos = círculos + barra verde (verde oscuro si ya terminó), proyectos = rombos, en curso = azul con brillo; cada elemento cuelga de la línea con un tallo hasta una tarjeta con título, fechas, descripción y palabras clave. Los datos están en `timeline-data.js` (ES/EN). Incluye los 3 proyectos y los 2 puestos reales (Talentum/Telefónica e Hi-Iberia).
- `contenido/contenido.xlsx`: plantilla de Excel (Experiencia, Proyectos, Contacto) para ir rellenando el contenido; carpeta excluida de git (`.gitignore`).
- Sección **Proyectos** con dos subsecciones: *Videojuegos* (los 4 proyectos que ya había) y *Software* (vacía, "Próximamente").
- Ventana emergente de **Contacto** (correo y LinkedIn reales).
- Menú **Ajustes**: idioma ES/EN (`translations.js`) y modo oscuro habilitado/deshabilitado. Ambos se recuerdan entre visitas.
- Tema claro y variables CSS de color y fuente (`--primary`, `--secondary`, `--tertiary`, `--font-heading`, `--font-body`...).
- Paleta: principal `#006688` (sin cambios), secundario menta `#2ee6a6` y terciario lima `#c8f25d` (versiones oscurecidas en modo claro).
- Tipografía: titulares en Chakra Petch (Google Fonts) y texto en Tahoma, con Verdana/Geneva/sans-serif de reserva.
- Menú de navegación para móvil.
- `CLAUDE.md` con la documentación del proyecto, el flujo staging → prod y los pendientes.
- `CHANGELOG.md`.
- Rama `staging` para desarrollo; `main` queda como producción.
- Servidor local de staging `serve.ps1` (http://localhost:8000) y configuración `.claude/launch.json`.

### Cambiado
- Cronograma por **franjas de 4 años** sobre un panel con degradado azul y más grande. Los botones laterales mueven la franja (el último año visible es, como mucho, el siguiente al actual). El ratón ilumina el año sobre el que está. En los extremos, un rombo (proyectos) y un círculo (puestos) indican cuántos quedan fuera de la franja; al pulsarlos se salta hasta ellos. Un botón bajo el cronograma alterna con la vista completa 2020-2030.
- Cronograma: al pulsar un rombo, círculo o barra, el cronograma **baja con una animación** y arriba se muestra la tarjeta con **imagen (provisional, `img/placeholder.svg`) y datos**. Se cierra con la ×, Escape o pulsando fuera. Ya no hay barra de desplazamiento horizontal.
- Cronograma: recuadro superior con el año enfocado y el nº de proyectos de ese año; los botones laterales avanzan de 2 en 2 años y, al llegar al final, el derecho pasa a ser un ojo (vista completa), momento en que los botones desaparecen; marca de "hoy" en blanco; leyenda con "En curso" encima y entrada de Formación; los periodos solapados suben a carriles superiores.
- Experiencia: añadida la formación (Grado en Ingeniería Informática, UAM; Máster en Diseño y Desarrollo de Videojuegos, UCM).
- Cronograma: vuelve a empezar en **2020** (lo anterior no se dibuja) y la **formación va sobre la línea**, como el resto; si dos periodos se solapan, el posterior se dibuja más fino encima. Nuevo botón **Desglosar puestos y formación** que los saca de la línea, cada grupo en su carril.
- Cronograma: el recuadro del año va **encima** del pop-up (antes quedaba debajo); la sección Experiencia laboral es **más ancha** y el título queda alineado con el panel; quitada la frase "La línea discontinua marca el momento actual".
- Cronograma: si un puesto o estudio acaba en el mismo instante (~1 mes) y en la misma línea en que empieza otro, el nodo de fin se dibuja como un **aro de su color alrededor del nodo de inicio** del siguiente (p. ej. Talentum → Hi-Iberia).
- Tarjetas: imagen en **marco hexagonal** (rellena con el color de fondo del logo) y logos reales de Hi-Iberia, Telefónica, UAM y UCM (`img/`). Corregido el color del borde superior de la tarjeta, que no se aplicaba.
- Ajustes: sin textos de "modo oscuro"; el interruptor pasa a ser un **pulsador luna/sol** con animación (la luna baja y se desvanece, el sol sube a su sitio, y al revés); el selector de idioma pasa a **banderas circulares** (España y EE. UU.), la activa con el color de la página y aro blanco iluminado al pasar el ratón.
- La página se reestructura: los vídeos de YouTube pasan de ser el contenido principal a la sección Proyectos > Videojuegos.
- Vídeos adaptables (16:9), `lang` dinámico, `meta description` y título "Portfolio" (antes "Porfolio").
- "Saber más" es ahora un `<button>` accesible (`aria-expanded`).
- Textos de los proyectos: corregidas erratas y tildes (verisón, riquisitos, asuencia, correspndiente, posteiori, fuí, realicé/desarrollé/implementé…, "siglo XXI" → "XX", etc.).

### Corregido
- `index.js` pasa a UTF-8 (se veía mal la "á" de "Saber más") y ya no lanza `window.alert` de error.

### Eliminado
- Font Awesome 4.7, que no se usaba.

## [0.1.0] - 2026-12-02

Versión inicial: estado del portfolio publicado en https://lff-gd.github.io en el momento de empezar a versionar.

### Incluye
- Página única con cuatro proyectos: Gloom Reaper, The Root, The Endless Fishing Sheep y Lineage of Deities: Tale of Arges.
- Vídeos de gameplay de YouTube, bloque desplegable "Saber más" y enlaces de descarga.
