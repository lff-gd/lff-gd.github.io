# Changelog

Todos los cambios relevantes del portfolio se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

## [0.3.8] - 2026-12-15

### Añadido
- **Clips propios** en los proyectos, además de los de YouTube: vídeos guardados en la carpeta `media/<id del proyecto>/` del repositorio, con sus controles y un fotograma de portada; al cambiar de clip o de proyecto se pausan. **DHM: Módulo de Integración** estrena 7 clips de la herramienta (hub de Jenkins, conectar Jenkins, generar, crear y programar builds, histórico y cronograma en marcha) en lugar del recuadro provisional.

- Ficha completa de **DHM: Módulo de Integración** (Python, desarrollado con Claude Code): resumen, descripción detallada ("Saber más") y su entrada en "Proyectos destacados" del resumen de Experiencia, en español e inglés.
- Los textos de los proyectos admiten **listas** (en el Excel, líneas que empiezan por "- "): cada elemento en su línea, con un rombo del color del ámbito.

### Cambiado
- **Leyenda del cronograma en dos filas**: *Experiencia:* Empleo actual | Empleo anterior | Proyecto laboral (si hay alguno) y *Formación:* Estudios académicos | Proyecto, cada una con el icono del menú.
- Las **etiquetas** del cronograma y los recuadros del desglose cambian las letras T / E / P por **iconos**: maletín (experiencia) y birrete (formación), los mismos del menú, y carpeta (proyecto).
- Al **desglosar** el cronograma, las barras de empleo y formación **suben desde la línea** hasta su carril (antes aparecían ya arriba), y los recuadros translúcidos de Experiencia y Formación ya no aparecen arriba para luego bajar: cuando todo está colocado, se **rellenan de izquierda a derecha** en su sitio.
- Las etiquetas se **apilan menos**: su palito sale pasado el icono y, si no caben, se deslizan a los lados (en los periodos, a lo largo de su barra) antes de subir de fila. La vista completa pasa de 3 filas de etiquetas a 2.
- Nuevos resúmenes de **Gloom Reaper** y **The Endless Fishing Sheep**, más cortos y con la lista de sus roles principales (también en inglés).
- En el móvil, si un proyecto no tiene ni descripción ni descarga, no queda el hueco de la fila de botones.

## [0.3.7] - 2026-12-14

### Cambiado
- **Cabecera del carrusel de Proyectos**: ya no se desliza con el proyecto. Los botones **Ver descripción** y **Descargar** se quedan fijos (cada uno se oculta si el proyecto no tiene descripción o enlace de descarga), y el **título y el subtítulo** cambian con un fundido en el sentido del desplazamiento (el anterior sale hacia un lado y el nuevo entra desde el otro). La cabecera toma el alto del título más largo, así que los clips no suben ni bajan; en el móvil, los botones van en su propia fila, a la derecha, bajo el título.
- Los botones **Ver descripción** y **Descargar** van a la **altura del título** del proyecto (en escritorio), en su misma línea.
- El **rombo con el nº de proyectos** es un 20% más pequeño (y su número también).

## [0.3.6] - 2026-12-14

### Cambiado
- **Proyectos** en el menú funciona como Contacto: al pulsarlo se abre la pestaña Proyectos y los enlaces se deslizan dejando ver una franja con dos **carteles colgados del rail con dos cuerdas**, Profesional y Formación. El elegido se rellena de su color, muestra su nombre con una barra horizontal dentro del cartel, de un borde al otro, y, al elegirlo, se balancea como una tabla colgada de dos cuerdas (los nudos se quedan fijos en el rail y las cuerdas giran sobre ellos); el otro solo enseña el icono y, al pasar el ratón, oscila suave y su nombre se despliega dentro del propio cartel. El rail y las cuerdas son más gruesos para que se vean bien. Las franjas de Proyectos y Contacto pueden estar abiertas a la vez: abrir Contacto no pliega los carteles de Proyectos (se cierran con su botón, Escape o un clic fuera del menú). En el menú móvil es un acordeón con los dos nombres (se cierra el menú tras el balanceo).
- **Contacto** usa también carteles colgados del rail con dos cuerdas: correo y LinkedIn, los dos a la vista con su icono, etiqueta y dato (misma tipografía y colores, algo más pequeña: etiqueta de 11px y dato de 14px); al pasar el ratón oscilan. Caben en el alto del menú. Entre 901 y 1600px, solo los iconos. En el móvil, uno debajo del otro.
- El rail de las franjas empieza justo detrás del botón que las abre (sin tope a la izquierda), para que no parezca que termina ahí.
- **Tecnología / Videojuegos** sube a la **línea del título**, al mismo tamaño que este: "Proyectos: Formación › Videojuegos". A la derecha de la cabecera, el **nº de proyectos** (solo la cifra, en un cuadrado con borde y texto blancos) y el **selector**, más grande, con su recuadro de fondo con borde blanco y esquinas rectas; el subtipo activo va a la izquierda, pegado al número y del mismo tamaño, con un **botón de intercambiar** a su izquierda, en el mismo contenedor (del alto del subtipo y con una raya vertical de separación; cambia girando en sentido horario), y el inactivo, apagado, a la derecha. Desaparece el botón de intercambio del centro. El rectángulo es estrecho y alto (56×112px) y, al cambiar, los bloques **recorren su borde blanco como un rail** (por arriba o por abajo según el sentido). El nombre del subtipo, el número y el contenido cambian con **fundido** (se desvanecen y aparece el nuevo).
- El contador "1 / 4" se sustituye por una **barra para recorrer los proyectos**, encima del nombre y del ancho del clip: una marca por proyecto (cuadrada; las de los extremos, en **rombo**, que hacen de tope) y, como tirador, un círculo con el **número del proyecto actual**. Con un solo proyecto no aparece. Se puede arrastrar (el carrusel le sigue y al soltar se ajusta a su marca), pulsar una marca o usar las flechas del teclado.
- **Cabecera de cada proyecto**: nombre y resumen alineados a la izquierda con el clip y, a la derecha, dos **botones redondos de icono** (como el tirador de la barra; el nombre sale al pasar el ratón): **Ver descripción** (lleva al texto del proyecto) y **Descargar** (si lo hay; sube desde la descripción).
- La **descripción** pierde el recuadro y usa el texto de la página (blanco, con lo destacado en el color del ámbito). **Ver más / ver menos** es un círculo con una **flecha abajo / arriba**, centrado sobre una **raya** que hace de límite del texto reducido y de separador; no se mueve al desplegar: el texto ampliado aparece debajo con un **efecto de despliegue** (y de repliegue al ocultarlo) y la página baja hasta el **inicio de la descripción** (se ve el primer párrafo y ya no el clip). Al final del texto ampliado, un botón redondo para **volver al inicio de la descripción** (solo se ve con "ver más" desplegado). Los iconos de los botones redondos son blancos, y el de "Ver descripción" es el de texto justificado.
- Cada bloque de Proyectos lleva su **barra de color también en el lado derecho**, y la sección es **tan ancha como Experiencia** (hasta 1700px). Plegada, la descripción mide siempre **5 líneas** (si es más larga, se corta) y el carrusel toma el alto de su proyecto más alto (corregido: antes podía recortar el borde inferior del clip), así que la página **no sube ni baja** al cambiar de proyecto. Las flechas del selector de subtipo son más bajas.
- Al cambiar de proyecto, la **descripción** (recuadro, "Saber más" y descargar) se queda fija bajo el carrusel y solo su **texto** cambia con fundido.
- El **nº de proyectos** va centrado dentro de un **rombo** como el del recuadro del año del cronograma (por cohesión). Los subtipos quedan **fuera del rombo**, sin tocarlo (el activo a la izquierda, el otro a la derecha, **en tonos más oscuros** en vez de transparente), y al cambiar lo rodean por fuera, y las flechas y el subtipo activo forman **un solo contenedor** en su borde izquierdo. El selector es ahora **cuadrado** (contenedor e iconos con esquinas redondeadas): en el perímetro, el subtipo actual en grande (con brillo) y el otro pequeño y apagado, con hueco suficiente para no tocar el botón del centro; el botón del centro (icono de "rehacer") o el pequeño los intercambian y el círculo gira media vuelta. Se quita la frase de introducción de Proyectos.
- Cada proyecto del carrusel llega a 840px de ancho (antes 700px).
- El icono de Proyectos es una **carpeta cerrada** que se **abre** cuando Proyectos está seleccionado.
- El icono de Contacto es una **agenda** que pasa a **libro abierto** al abrir su franja. Si estás en la pestaña Proyectos, su botón del menú sigue marcado (raya y carpeta abierta) aunque abras Contacto.
- La sección Proyectos toma el **color del ámbito elegido**: título, raya de la cabecera y títulos de los proyectos en verde en Formación y en azul en Profesional.
- Los carteles oscilan al pasar el ratón también cuando están elegidos.
- El **rail es blanco** y los **anclajes** (nudo y cuerda) de cada cartel van del color del cartel: verde en Formación, azul en Profesional y cian en Contacto.
- El título pasa a ser **"Proyectos: Profesional"** o **"Proyectos: Formación"** (el ámbito en su color, con la tipografía de los titulares) y desaparecen los botones de ámbito que había junto a él.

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
- Las **flechas del carrusel** van en el hueco entre un proyecto y el siguiente, sin tapar los clips y algo desplazadas hacia el centro.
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
