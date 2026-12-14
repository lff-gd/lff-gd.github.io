# Changelog

Todos los cambios relevantes del portfolio se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

## [0.3.5] - 2026-12-14

### Corregido
- Cronograma vertical (móvil): las etiquetas de puestos y formación se unen al **nodo inicial** del periodo, como en escritorio (antes iban al nodo final).

## [0.3.4] - 2026-12-11

### Cambiado
- **Contacto** se rediseña: al pulsarlo, los enlaces del menú se deslizan a la izquierda como una tarjeta y dejan ver, debajo, una franja oscura (con la sombra de la "tarjeta") con el correo y LinkedIn en línea (texto normal subrayado, como antes), que entran con un leve desplazamiento, bajo un **rail** decorativo con un tope en cada extremo por el que parece deslizarse el menú; se cierra pulsando otra vez Contacto, con Escape o pulsando fuera, y la tarjeta vuelve a su sitio. Entre 901 y 1600px de ancho solo salen los iconos (el dato aparece al pasar el ratón). En el menú móvil sigue siendo un acordeón. Sustituye al panel que bajaba como una lista desplegable.
- **Experiencia y formación** y **Proyectos** pasan a ser **pestañas** de la misma página: el menú muestra una u otra (la activa lleva una raya debajo) y la URL cambia a `#experiencia` / `#proyectos`. Los enlaces del resumen a un proyecto abren la pestaña Proyectos en ese proyecto.
- **Proyectos** se organiza en dos bloques, **Profesional** (azul) y **Formación** (verde), cada uno dividido en **Tecnología** y **Videojuegos**. Los 4 videojuegos van en Formación > Videojuegos; las categorías vacías lo indican. Desaparece la subsección "Software".
- **Formación** con el nuevo diseño: **pestañas** Tecnología / Videojuegos y, en cada una, un **carrusel** de proyectos. Se ve un proyecto cada vez (contador "1 / 4", título, subtítulo con motor, género y contexto, recuadro de clips de gameplay y la descripción debajo con "Saber más" y el enlace de descarga) y a los lados asoman los clips de los proyectos vecinos, atenuados. Las flechas (o deslizar el dedo en el móvil, o pulsar un vecino) cambian de proyecto; si un proyecto tiene varios clips o imágenes, unos puntos bajo el recuadro cambian de clip. Al cambiar de proyecto o de pestaña se pausa el vídeo. Desaparece la frase "En el siguiente vídeo se muestra un gameplay del juego".
- **Profesional** pasa al mismo diseño (pestañas Tecnología / Videojuegos y carrusel). Un proyecto sin clips muestra un recuadro provisional "Imágenes próximamente"; con un solo proyecto no se muestra el contador ni las flechas.
- **Ámbito en la cabecera**: a la derecha del título "Proyectos" hay dos botones, **Profesional** (azul) y **Formación** (verde), que muestran un bloque u otro (se abre Formación). Las pestañas Tecnología / Videojuegos pasan arriba a la izquierda del bloque, junto a su barra de color, en el sitio de su antiguo título.
- **Descargar** es ahora un botón con el icono de descarga, del color del bloque, junto a "Saber más" (y abre la tienda en otra pestaña).
- Las **flechas del carrusel** van en el hueco entre un proyecto y el siguiente, sin tapar los clips.
- Los proyectos vecinos del carrusel asoman más (~76px en escritorio): se encogen hacia el lado del proyecto actual y se acercan un poco al centro.

### Añadido
- Ficha provisional de **DHM: Módulo de Integración** (Witbe) en Profesional > Tecnología, pendiente de contenido.

## [0.3.3] - 2026-12-04

### Cambiado
- **Contacto** ya no es una ventana emergente: al pulsarlo se abre como una sección del propio menú (el bloque se ensancha empujando los enlaces a la izquierda y baja un panel con el correo y LinkedIn). Se cierra con la ×, Escape o pulsando fuera. En el menú móvil se despliega debajo del botón.
- El menú muestra solo "Luis Fernández Freire" (sin ", Game Designer").
- El cronograma horizontal ya no cambia de alto al pasar de la vista completa a una franja: su alto mínimo es el de la vista completa.

### Corregido
- Cronograma vertical (móvil): cuando un puesto acaba donde empieza el siguiente (Talentum → Hi-Iberia), el nodo de fin vuelve a ser un aro alrededor del nodo de inicio, como en escritorio (antes quedaban descolocados).

## [0.3.2] - 2026-12-04

### Cambiado
- **Contacto** en el menú lleva el icono de agenda (`far fa-address-book`).
- Los botones bajo el cronograma pasan a ser **botones de icono** redondos (la etiqueta sale al pasar el ratón): desglosar = tres líneas (`fa-bars`) / unir = una línea (`fa-slash` tumbado); ver cronograma completo = maximizar (`fa-expand`) / volver a la franja actual = reducir (`fa-compress`).
- El recuadro del año pone "Proyectos" con mayúscula.

### Añadido
- **Cronograma vertical para móvil** (ancho ≤ 700px): el tiempo va de arriba (lo más reciente) abajo; al hacer scroll se recorren los años y el recuadro del año, fijo arriba, muestra el año que hay a esa altura de la pantalla (con su franja iluminada). Eje a la izquierda con los proyectos, puestos y formación en columnas y, a la derecha, una etiqueta por elemento (letra, nombre y fechas) unida con una línea. Al pulsar una etiqueta se abre un **pop-up** con la ficha completa.
- Al desglosar, **secciones agrupadas**: un recuadro para los carriles de Trabajo (abajo) y otro para los de Formación (arriba), cada uno con su letra (T / E) a la izquierda.

## [0.3.1] - 2026-12-04

### Corregido
- La web publicada podía verse rota (HTML nuevo con el CSS/JS viejos que el navegador tenía en caché). Ahora `style.css` y los `.js` se cargan con `?v=0.3.1`, que se sube en cada release.

### Cambiado
- Banderas nuevas en el selector de idioma (`img/flag-es.png` con escudo y `img/flag-us.png`); se quitan las SVG anteriores.

## [0.3.0] - 2026-12-04

### Añadido
- **Nombres sobre la línea del cronograma**: cada puesto, estudio y proyecto lleva una etiqueta corta (campo `short` de `timeline-data.js`) unida a su elemento con un palito, para entenderlo sin pulsar. Se reparten en filas para no pisarse; si no caben, se quedan fuera las menos importantes (primero se colocan lo que está en curso, luego puestos, formación y proyectos).
- **Resumen en texto** bajo el cronograma ("En resumen": experiencia, formación y proyectos destacados) en el propio HTML, legible por buscadores, lectores de pantalla y herramientas de selección, que no ejecutan JavaScript.
- **Datos estructurados** schema.org (`Person`, JSON-LD) en el `<head>`.
- Los proyectos tienen `id` (`p-gloom-reaper`, `p-the-root`, `p-fishing-sheep`, `p-lineage`) y el resumen enlaza a ellos.

### Cambiado
- **Ajustes dentro del menú principal**: desaparece el desplegable "Ajustes"; quedan el engranaje (decorativo), el botón de idioma y el pulsador luna/sol. El botón de idioma muestra la bandera actual y despliega con animación (persiana) los demás idiomas disponibles.
- **Cambio de tema suave**: al pasar de modo oscuro a claro (y al revés) los colores cambian de tono durante ~1 s (variables de color registradas con `@property`), incluido el degradado del cronograma.
- **Cronograma**: se abre en la **vista completa** con la franja actual de 4 años resaltada (al pulsarla se pasa a verlo por franjas). Los dos botones laterales se sustituyen por **un botón circular a la derecha** partido en dos mitades (izquierda = retroceder, derecha = avanzar); en cada extremo solo queda la acción posible. Desaparece el ojo de "vista completa" (se usa el botón inferior).
- **Colores del cronograma** (menos confusos): trabajo = azul (vivo con brillo el actual, apagado los anteriores), formación = verde (antes lima), proyectos = rombo del color de su ámbito (nuevo campo `scope`: `'study'` o `'work'`). Contadores en color neutro. Leyenda: Trabajo actual, Trabajo anterior, Formación, Proyecto laboral (solo si hay alguno), Proyecto de formación.
- **Etiquetas** con el borde entero del color del tipo y una letra inicial: T/E/P (W/S/P en inglés).
- **Botón circular**: el límite derecho es la vista completa. Desde la franja actual, "avanzar" lleva a la vista completa, que solo permite "retroceder" (vuelve a la franja actual). Flechas algo más separadas de la divisoria.
- Menú: engranaje más grande y sin la flecha del botón de idioma; línea vertical que separa los enlaces de los ajustes. La lista de idiomas sale en vertical justo debajo de la bandera y solo con banderas (sin texto).
- Colores del cronograma más fáciles de distinguir: trabajo anterior en azul apagado tirando a azul real (`#4f74b3`) y formación en verde vivo (`#2fbf5f`).
- La sección pasa a llamarse **"Experiencia y formación"** (EN: "Experience & education"), y la introducción indica que se puede pulsar cualquier elemento.
- El recuadro del año dice en texto cuántos proyectos hay ("2 proyectos").
- Textos: el puesto de Telefónica pasa a "QA Tester en dispositivos móviles (programa Talentum)" y el de Hi-Iberia a "Ingeniero de QA", con una descripción que no caduca (antes decía "1 año y 7 meses").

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
