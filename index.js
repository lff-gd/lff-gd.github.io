/*
 * Lógica de la página: idioma (ES/EN), modo oscuro, menú de ajustes, sección de contacto,
 * cronograma de experiencia y botones "Saber más". Sin dependencias.
 */
(function () {
    'use strict';

    const root = document.documentElement;

    /* ---------- Almacenamiento (puede no estar disponible) ---------- */
    const store = {
        get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ignorar */ } }
    };

    /* ======================================================================
     * IDIOMA
     * El español está en el HTML; el inglés, en translations.js.
     * El contenido del cronograma (timeline-data.js) lleva ES y EN en cada elemento.
     * ====================================================================== */
    const EN = (window.TRANSLATIONS && window.TRANSLATIONS.en) || {};
    const ES = {
        // Textos que solo usa el JS (no existen como elemento en el HTML)
        'project.more': 'Saber más',
        'project.less': 'Ocultar',
        'settings.language': 'Idioma',
        'settings.toLight': 'Cambiar a modo claro',
        'settings.toDark': 'Cambiar a modo oscuro',
        'tl.split': 'Desglosar puestos y formación',
        'tl.merge': 'Unir en la línea del tiempo',
        'tl.today': 'Hoy',
        'tl.present': 'Actualidad',
        'tl.example': 'Ejemplo',
        'tl.close': 'Cerrar',
        'tl.full': 'Ver cronograma completo',
        'tl.window': 'Volver a la franja actual',
        'tl.yb.projects': 'Proyectos',  // recuadro del año (con mayúscula)
        'tl.yb.project1': 'Proyecto',
        'tl.group.job': 'Trabajo',      // secciones al desglosar
        'tl.group.study': 'Formación',
        'tl.band': 'Ver esta franja de 4 años',
        'tl.projects': 'proyectos',
        'tl.project1': 'proyecto',
        'tl.jobs': 'puestos o estudios',
        'tl.earlier': 'en años anteriores (pulsa para verlos)',
        'tl.later': 'en años posteriores (pulsa para verlos)',
        'proj.of': 'de',                // carrusel de proyectos: "2 de 4"
        'proj.clip': 'Clip',
        'proj.toText': 'Ver descripción',  // botón de la cabecera de cada proyecto
        'proj.toTop': 'Volver arriba',
        'proj.count1': 'proyecto',      // nº de proyectos del subtipo, en la cabecera
        'proj.countN': 'proyectos'
    };

    let currentLang = 'es';
    const textEls = [];   // { el, key }
    const attrEls = [];   // { el, attr, key }

    function collectI18n() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            if (!(key in ES)) ES[key] = el.innerHTML;     // primera aparición = texto en español
            textEls.push({ el, key });
        });
        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            el.dataset.i18nAttr.split(';').forEach(pair => {
                const [attr, key] = pair.split(':').map(s => s.trim());
                if (!attr || !key) return;
                if (!(key in ES)) ES[key] = el.getAttribute(attr);
                attrEls.push({ el, attr, key });
            });
        });
    }

    function tr(key) {
        return (currentLang === 'en' && EN[key] !== undefined) ? EN[key] : ES[key];
    }

    // Valor localizable de timeline-data.js: texto/array único o { es, en }
    function loc(value) {
        if (value === undefined || value === null) return '';
        if (typeof value === 'string' || Array.isArray(value)) return value;
        return value[currentLang] !== undefined ? value[currentLang] : value.es;
    }

    function applyLang(lang) {
        currentLang = (lang === 'en') ? 'en' : 'es';
        root.lang = currentLang;
        store.set('lang', currentLang);

        textEls.forEach(({ el, key }) => { el.innerHTML = tr(key); });
        attrEls.forEach(({ el, attr, key }) => { el.setAttribute(attr, tr(key)); });
        document.title = tr('meta.title');

        updateLangButton();
        document.querySelectorAll('.read-more-btn').forEach(updateReadMoreLabel);
        document.querySelectorAll('.carousel').forEach(c => { if (c._texts) c._texts(); });
        updateScopeTexts();
        document.querySelectorAll('.proj-kind').forEach(l => { if (l._sync) l._sync(); });
        updateDarkState();
        renderTimeline();
    }

    /* ======================================================================
     * CRONOGRAMA HORIZONTAL POR FRANJAS
     *  - Al cargar se ve el cronograma completo, con la franja actual (4 años) resaltada; al pulsarla o con
     *    el botón inferior se pasa a verlo por franjas (el año enfocado es el 2.º). El botón circular de la
     *    derecha la mueve de 2 en 2 años (mitad izquierda = atrás, derecha = adelante). Pasada la franja
     *    actual se llega a la vista completa, que es el límite derecho; en cada extremo solo queda la acción
     *    posible. El último año visible en una franja es, como mucho, el siguiente al actual.
     *  - El ratón ilumina el año sobre el que está; arriba se muestra ese año y sus proyectos.
     *    En los extremos, iconos con el número de proyectos / puestos fuera de la franja.
     *  - Línea blanca dividida en años. Puestos: círculos + barra verde. Formación: círculos + barra
     *    lima. Proyectos: rombos. En curso: azul con brillo. Por defecto todo va sobre la línea (si dos
     *    periodos se solapan, el segundo se dibuja más fino encima); el botón "Desglosar" saca los
     *    puestos y la formación de la línea, cada grupo en su propio carril.
     *  - Barras y nodos son botones: al pulsarlos, el cronograma baja con una animación y arriba, debajo
     *    del año, se muestra la tarjeta (imagen + datos) de ese elemento.
     * ====================================================================== */
    const TL = window.TIMELINE || { start: 2020, end: 2030, items: [] };
    // Lo anterior a TL.start no se muestra (las barras que empiezan antes salen cortadas por la izquierda)
    const T_START = TL.start;
    const T_END = TL.end;

    const tlCanvas = document.querySelector('.tl-canvas');
    const tlStage = document.querySelector('.tl-stage');
    const tlDetail = document.getElementById('tl-detail');
    const tlNav = document.getElementById('tl-nav');
    const tlPrev = document.getElementById('tl-prev');
    const tlNext = document.getElementById('tl-next');
    const tlFullBtn = document.getElementById('tl-full');
    const tlSplitBtn = document.getElementById('tl-split');
    const PLACEHOLDER_IMG = 'img/placeholder.svg';

    const WIN = 4;                     // años visibles por franja
    const STEP = 2;                    // años que avanza el botón circular
    let winStart = null;               // primer año de la franja (al inicio, la actual)
    let fullView = true;               // true = vista completa (así se abre la página)
    let split = false;                 // true = puestos y formación fuera de la línea, en carriles propios
    let tlEntries = [];                // un registro por proyecto / puesto / estudio
    let tlAxis = null;                 // elementos del eje (línea, años, hoy...)
    let tlYearBox = null;              // recuadro superior: año enfocado y nº de proyectos
    let limitBoxes = null;             // contenedores de los iconos de los extremos
    let tlGroups = null;               // secciones "Trabajo" y "Formación" (solo al desglosar)
    let groupLanes = {};               // carriles [primero, último] de cada sección
    let limitSig = '';                 // para no reconstruir los iconos si no han cambiado
    let activeKey = null;              // elemento abierto (se conserva al cambiar de idioma)
    let hotYear = null;                // año bajo el ratón

    function nowFraction() {
        const now = new Date();
        const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        return now.getFullYear() + (now.getMonth() + (now.getDate() - 1) / dim) / 12;
    }

    // "AAAA-MM" o "AAAA" -> año fraccionario según el uso (inicio, fin o punto)
    function parseDate(value, mode, nowFrac) {
        if (value === 'present') return nowFrac;
        const m = /^(\d{4})(?:-(\d{2}))?$/.exec(value || '');
        if (!m) return null;
        const year = Number(m[1]);
        const month = m[2] ? Number(m[2]) : null;
        if (mode === 'start') return month ? year + (month - 1) / 12 : year;
        if (mode === 'end') return month ? year + month / 12 : year + 1;
        return month ? year + (month - 0.5) / 12 : year + 0.5;               // punto
    }

    function fmtDate(value) {
        const m = /^(\d{4})(?:-(\d{2}))?$/.exec(value || '');
        return m ? (m[2] ? m[2] + '/' + m[1] : m[1]) : value;
    }

    // Icono del tipo (etiquetas y secciones): los del menú, maletín = experiencia y birrete = formación; carpeta = proyecto
    const KEY_ICONS = { job: 'fa-briefcase', study: 'fa-graduation-cap', project: 'fa-folder' };
    function keyIcon(type, className) {
        const s = mk('span', className || 'tl-label-key');
        s.innerHTML = '<i class="fas ' + (KEY_ICONS[type] || KEY_ICONS.project) + '" aria-hidden="true"></i>';
        return s;
    }

    function mk(tag, className, text) {
        const e = document.createElement(tag);
        if (className) e.className = className;
        if (text !== undefined) e.textContent = text;
        return e;
    }

    // Límites de la franja: no antes del primer año y, como mucho, 1 año más allá del actual
    function tlBounds() {
        const minStart = T_START;
        const maxStart = Math.max(minStart, new Date().getFullYear() - (WIN - 2));
        return { minStart, maxStart };
    }
    function tlView() {
        return fullView ? { from: T_START, span: T_END - T_START + 1 } : { from: winStart, span: WIN };
    }

    function renderTimeline() {
        if (!tlCanvas) return;
        const S = T_START, E = T_END;
        const nowFrac = nowFraction();
        const bounds = tlBounds();
        winStart = Math.min(Math.max(winStart === null ? bounds.maxStart : winStart, bounds.minStart), bounds.maxStart);

        tlCanvas.textContent = '';
        tlDetail.textContent = '';
        limitSig = '';

        // Eje (con desvanecido en los extremos): línea, divisiones, años, hoy, barras y nodos
        const axis = mk('div', 'tl-axis');
        tlCanvas.appendChild(axis);
        const A = tlAxis = { nowFrac, ticks: [], years: [] };
        A.focus = mk('div', 'tl-focus');
        A.past = mk('div', 'tl-line');
        A.future = mk('div', 'tl-line is-future');
        // Franja actual resaltada en la vista completa; al pulsarla se pasa a verla por franjas
        A.band = mk('button', 'tl-window');
        A.band.type = 'button';
        A.band.setAttribute('aria-label', tr('tl.band'));
        A.band.title = tr('tl.band');
        A.band.addEventListener('click', () => setFullView(false));
        axis.append(A.band, A.focus, A.past, A.future);

        for (let y = S; y <= E + 1; y++) {
            const tick = mk('div', 'tl-tick');
            tick._y = y;
            axis.appendChild(tick);
            A.ticks.push(tick);
            if (y <= E) {
                const label = mk('div', 'tl-year', String(y));
                label._y = y;
                axis.appendChild(label);
                A.years.push(label);
            }
        }
        A.today = mk('div', 'tl-today');
        A.today.appendChild(mk('span', 'tl-today-tag', tr('tl.today')));
        axis.appendChild(A.today);

        // Recuadro superior (fuera del lienzo, encima de la tarjeta): año enfocado + nº de proyectos de ese año
        tlYearBox = document.getElementById('tl-yearbox');
        tlYearBox.textContent = '';
        tlYearBox._sig = null;
        tlYearBox._year = mk('span', 'tl-yearbox-year');
        tlYearBox._count = mk('span', 'tl-limit-btn is-project tl-yearbox-count');
        tlYearBox._num = mk('span', 'tl-limit-num');
        tlYearBox._count.append(mk('span', 'tl-limit-shape'), tlYearBox._num);
        tlYearBox._txt = mk('span', 'tl-yearbox-txt');                    // "2 proyectos" también en texto
        tlYearBox.append(tlYearBox._year, tlYearBox._count, tlYearBox._txt);

        // Elementos, ordenados por fecha de inicio
        const items = (TL.items || []).slice().sort((a, b) =>
            (parseDate(a.from, 'start', nowFrac) || 0) - (parseDate(b.from, 'start', nowFrac) || 0));

        tlEntries = [];

        items.forEach((item, idx) => {
            const isRange = !!item.to;
            const x1 = isRange ? parseDate(item.from, 'start', nowFrac) : parseDate(item.from, 'point', nowFrac);
            const x2 = isRange ? parseDate(item.to, 'end', nowFrac) : null;
            if (x1 === null || (isRange && x2 === null)) return;

            const type = item.type || 'job';
            const status = item.to === 'present' ? 'current' : 'past';
            const scope = type === 'project' ? (item.scope === 'work' ? 'work' : 'study') : '';   // ámbito del proyecto (color)
            const shape = type === 'project' ? 'diamond' : 'circle';
            const key = String(item.id !== undefined ? item.id : idx);
            const cardId = 'tl-card-' + key;
            const title = loc(item.title);
            const org = loc(item.org);
            const periodText = fmtDate(item.from) + (isRange
                ? ' – ' + (item.to === 'present' ? tr('tl.present') : fmtDate(item.to)) : '');

            // Elementos seleccionables sobre la línea: barra, nodo de inicio y nodo de fin
            const triggers = [];
            const trigger = (cls) => {
                const el = mk('button', cls);
                el.type = 'button';
                el.dataset.type = type; el.dataset.status = status;
                if (scope) el.dataset.scope = scope;
                el.setAttribute('aria-controls', cardId);
                el.setAttribute('aria-expanded', 'false');
                el.setAttribute('aria-label', title + ', ' + periodText);
                el.addEventListener('click', () => setActive(activeKey === key ? null : key));
                triggers.push(el);
                return el;
            };

            const entry = { key, type, x1, x2, cx: x1, vis: true, lane: 0, triggers };

            // Etiqueta con el nombre corto, encima de la línea y unida al elemento con un palito.
            // Es otra forma de abrir la tarjeta con el ratón; para teclado y lectores ya están los nodos.
            const lab = mk('button', 'tl-label is-new');             // is-new: la primera vez se coloca sin animación
            lab.type = 'button';
            lab.tabIndex = -1;
            lab.setAttribute('aria-hidden', 'true');
            lab.dataset.type = type; lab.dataset.status = status;
            if (scope) lab.dataset.scope = scope;
            lab.appendChild(keyIcon(type));                          // maletín / birrete / carpeta, como en el menú
            lab.appendChild(mk('span', 'tl-label-text', loc(item.short) || title));
            lab.addEventListener('click', () => setActive(activeKey === key ? null : key));
            axis.appendChild(lab);
            entry.label = lab;
            triggers.push(lab);
            if (isRange) {
                entry.bar = trigger('tl-bar');
                entry.endNode = trigger('tl-node is-end ' + shape);
                axis.append(entry.bar, entry.endNode);
            }
            entry.startNode = trigger('tl-node ' + shape);
            axis.appendChild(entry.startNode);

            // Tarjeta (imagen + datos). Vive en el panel superior y solo se muestra la seleccionada.
            const card = mk('article', 'tl-card');
            card.id = cardId;
            card.setAttribute('aria-label', title);
            card.dataset.type = type; card.dataset.status = status;
            if (scope) card.dataset.scope = scope;
            if (item.example) card.dataset.example = '';

            // Imagen en un marco hexagonal: lo que no cubre la imagen se rellena con su color de fondo
            const media = mk('div', 'tl-media' + (item.imageFit === 'cover' ? ' is-cover' : ''));
            if (item.imageBg) media.style.setProperty('--img-bg', item.imageBg);
            const img = mk('img');
            img.src = item.image || PLACEHOLDER_IMG;
            img.alt = item.image ? (org || title) : '';
            img.loading = 'lazy';
            img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMG; };
            media.appendChild(img);

            const body = mk('div', 'tl-card-body');
            body.appendChild(mk('h3', 'tl-title', title));
            if (org) body.appendChild(mk('p', 'tl-org', org));

            const period = mk('p', 'tl-period');
            period.appendChild(mk('time', '', fmtDate(item.from)));
            if (isRange) {
                period.appendChild(document.createTextNode(' – '));
                period.appendChild(item.to === 'present'
                    ? mk('span', '', tr('tl.present'))
                    : mk('time', '', fmtDate(item.to)));
            }
            if (item.example) period.appendChild(mk('span', 'tl-badge', tr('tl.example')));
            body.appendChild(period);

            const desc = loc(item.desc);
            if (desc) body.appendChild(mk('p', 'tl-desc', desc));
            const tags = loc(item.tags);
            if (tags && tags.length) {
                const ul = mk('ul', 'tl-tags');
                tags.forEach(t => ul.appendChild(mk('li', '', t)));
                body.appendChild(ul);
            }

            const closeBtn = mk('button', 'tl-close');
            closeBtn.type = 'button';
            closeBtn.setAttribute('aria-label', tr('tl.close'));
            closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
            closeBtn.addEventListener('click', () => { setActive(null); entry.startNode.focus(); });

            card.append(media, body, closeBtn);
            tlDetail.appendChild(card);
            entry.card = card;
            Object.assign(entry, { item, status, scope, title, periodText });   // para la versión vertical (móvil)
            tlEntries.push(entry);
        });

        assignLanes();

        // La leyenda solo muestra "Proyecto laboral" si hay alguno
        const lgWork = document.getElementById('lg-project-work');
        if (lgWork) lgWork.hidden = !(TL.items || []).some(i => i.type === 'project' && i.scope === 'work');

        // Iconos de los extremos (cuántos proyectos / puestos quedan fuera de la franja)
        limitBoxes = { '-1': mk('div', 'tl-limit tl-limit-left'), '1': mk('div', 'tl-limit tl-limit-right') };
        tlCanvas.append(limitBoxes['-1'], limitBoxes['1']);

        // Secciones al desglosar: un recuadro por grupo (trabajo abajo, formación arriba) con su letra a la izquierda
        tlGroups = {};
        ['job', 'study'].forEach(type => {
            const g = mk('div', 'tl-group is-out');
            g.dataset.type = type;
            const key = keyIcon(type, 'tl-group-key');
            key.title = tr('tl.group.' + type);
            g.appendChild(key);
            tlCanvas.insertBefore(g, tlCanvas.firstChild);                  // debajo del eje
            tlGroups[type] = g;
        });

        syncMode();
        positionAll();
        const open = tlEntries.find(e => e.key === activeKey);
        setActive(open && open.vis ? activeKey : null);
        renderVertical();
    }

    /* ======================================================================
     * CRONOGRAMA VERTICAL (móvil en vertical, ancho <= 700px)
     *  - El tiempo va de arriba (lo más reciente) abajo (lo más antiguo); al hacer scroll se avanza por los años
     *    y el recuadro del año, fijo arriba, muestra el año que hay a esa altura de la pantalla.
     *  - Eje a la izquierda (proyectos sobre él), puestos y formación en columnas a su derecha y, más a la
     *    derecha, una etiqueta por elemento unida a él con una línea. Al pulsar una etiqueta (o el elemento)
     *    se abre un pop-up con la ficha completa (la misma tarjeta que en escritorio).
     * ====================================================================== */
    const vMQ = window.matchMedia('(max-width: 700px)');
    const tlRoot = document.getElementById('timeline');
    let tlV = null;                    // contenedor de la versión vertical
    let vState = null;                 // datos para actualizar el año al hacer scroll
    let tlModal = null;                // <dialog> con la ficha

    function renderVertical() {
        if (!tlRoot) return;
        const on = vMQ.matches;
        tlRoot.classList.toggle('is-vertical', on);
        if (!on) { if (tlV) tlV.textContent = ''; vState = null; return; }
        if (!tlV) { tlV = mk('div', 'tlv'); tlRoot.insertBefore(tlV, tlRoot.querySelector('.tl-foot')); }
        tlV.textContent = '';

        const nowFrac = nowFraction();
        const yTop = new Date().getFullYear() + 1;          // arriba: el año siguiente al actual
        const yBot = T_START;                               // abajo: el primer año del cronograma
        const PX = 170, PT = 26, PB = 26;                   // píxeles por año y márgenes
        const Y = f => PT + (yTop - f) * PX;
        const CX = c => 62 + c * 26;                        // columna 0 = eje (proyectos); luego puestos y formación

        // Columnas: puestos (desde la 1) y después formación; dos periodos que se solapan van en columnas distintas
        const cols = {};
        let next = 1;
        ['job', 'study'].forEach(type => {
            const ends = [];
            tlEntries.filter(e => e.x2 !== null && e.type === type).sort((a, b) => a.x1 - b.x1).forEach(e => {
                let l = 0;
                while (ends[l] !== undefined && ends[l] - e.x1 > 0.1) l++;
                ends[l] = e.x2;
                cols[e.key] = next + l;
            });
            next += ends.length;
        });
        const labelX = CX(Math.max(next - 1, 0)) + 30;

        // Recuadro del año (fijo arriba al hacer scroll)
        const yb = mk('div', 'tl-yearbox tlv-yearbox');
        yb._year = mk('span', 'tl-yearbox-year');
        yb._count = mk('span', 'tl-limit-btn is-project tl-yearbox-count');
        yb._count.setAttribute('aria-hidden', 'true');
        yb._num = mk('span', 'tl-limit-num');
        yb._count.append(mk('span', 'tl-limit-shape'), yb._num);
        yb._txt = mk('span', 'tl-yearbox-txt');
        yb.append(yb._year, yb._count, yb._txt);

        const wrap = mk('div', 'tlv-wrap');
        tlV.append(yb, wrap);
        const add = (el, css) => { Object.assign(el.style, css); wrap.appendChild(el); return el; };

        // Franjas de año, divisiones y etiquetas de año
        const bands = [];
        for (let y = yBot; y < yTop; y++) {
            const band = add(mk('div', 'tlv-band'), { top: Y(y + 1) + 'px', height: PX + 'px' });
            band._y = y;
            band._label = add(mk('div', 'tlv-year', String(y)), { top: (Y(y + 1) + PX / 2) + 'px' });
            bands.push(band);
        }
        for (let y = yBot; y <= yTop; y++) add(mk('div', 'tlv-tick'), { top: Y(y) + 'px', left: CX(0) + 'px' });

        // Eje: pasado continuo, futuro discontinuo; línea de "hoy"
        add(mk('div', 'tlv-axis'), { left: CX(0) + 'px', top: Y(nowFrac) + 'px', height: (Y(yBot) - Y(nowFrac)) + 'px' });
        add(mk('div', 'tlv-axis is-future'), { left: CX(0) + 'px', top: Y(yTop) + 'px', height: (Y(nowFrac) - Y(yTop)) + 'px' });
        const today = add(mk('div', 'tlv-today'), { top: Y(nowFrac) + 'px' });
        today.appendChild(mk('span', 'tl-today-tag', tr('tl.today')));

        // Líneas de unión (SVG por debajo de etiquetas y elementos)
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'tlv-links');
        svg.setAttribute('aria-hidden', 'true');
        wrap.appendChild(svg);

        const open = e => openTlModal(e);
        const mark = (el, e) => {
            el.dataset.type = e.type; el.dataset.status = e.status;
            if (e.scope) el.dataset.scope = e.scope;
            return el;
        };
        const btn = (cls, e) => {
            const b = mark(mk('button', cls), e);
            b.type = 'button';
            b.tabIndex = -1;                                 // con el teclado se usan las etiquetas
            b.setAttribute('aria-hidden', 'true');
            b.addEventListener('click', () => open(e));
            return b;
        };

        // Barras y nodos
        const anchors = [];
        // Como en horizontal: si un periodo acaba (~1 mes) donde empieza otro de su misma columna,
        // su nodo de fin es un aro alrededor del nodo de inicio del siguiente
        const col = e => cols[e.key] || 1;
        const mergeOf = e => e.x2 === null ? null : tlEntries.find(o => o !== e && o.x2 !== null
            && col(o) === col(e) && Math.abs(o.x1 - e.x2) <= 0.1 && o.x1 >= e.x1);
        tlEntries.forEach(e => {
            const last = e.x2 === null ? e.x1 : e.x2;
            if (last < yBot || e.x1 > yTop) return;
            if (e.x2 !== null) {
                const x = CX(col(e));
                const next = mergeOf(e);
                const top = Y(Math.min(next ? next.x1 : e.x2, yTop)), bottom = Y(Math.max(e.x1, yBot));
                const bar = add(btn('tlv-bar' + (e.x1 < yBot ? ' is-clipped' : ''), e), { left: x + 'px', top: top + 'px', height: (bottom - top) + 'px' });
                bar.style.setProperty('--h', (bottom - top) + 'px');
                add(btn('tlv-node is-end' + (next ? ' is-ring' : ''), e), { left: x + 'px', top: top + 'px' });
                if (e.x1 >= yBot) add(btn('tlv-node is-start', e), { left: x + 'px', top: bottom + 'px' });
                anchors.push({ e, x, y: bottom });                 // como en escritorio: la etiqueta va al inicio del periodo
            } else {
                add(btn('tlv-node is-diamond', e), { left: CX(0) + 'px', top: Y(e.x1) + 'px' });
                anchors.push({ e, x: CX(0), y: Y(e.x1) });
            }
        });

        // Etiquetas a la derecha, en el orden en que aparecen; si se pisan, la siguiente baja
        anchors.sort((a, b) => a.y - b.y);
        let prevBottom = -Infinity;
        anchors.forEach(a => {
            const e = a.e;
            const lab = mark(mk('button', 'tlv-label'), e);
            lab.type = 'button';
            lab.setAttribute('aria-haspopup', 'dialog');
            lab.setAttribute('aria-label', e.title + ', ' + e.periodText);
            lab.appendChild(keyIcon(e.type));
            const txt = mk('span', 'tlv-label-text');
            txt.append(mk('span', 'tlv-label-name', loc(e.item.short) || e.title), mk('span', 'tlv-label-period', e.periodText));
            lab.appendChild(txt);
            lab.addEventListener('click', () => open(e));
            wrap.appendChild(lab);
            lab.style.left = labelX + 'px';
            const h = lab.offsetHeight;
            const top = Math.max(a.y - h / 2, prevBottom + 8);
            lab.style.top = top + 'px';
            prevBottom = top + h;

            const line = mark(document.createElementNS(NS, 'line'), e);
            line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
            line.setAttribute('x2', labelX); line.setAttribute('y2', top + h / 2);
            svg.appendChild(line);
        });

        const H = Math.max(Y(yBot) + PB, prevBottom + 16);
        wrap.style.height = H + 'px';
        svg.setAttribute('viewBox', '0 0 ' + wrap.clientWidth + ' ' + H);
        svg.setAttribute('width', wrap.clientWidth);
        svg.setAttribute('height', H);

        vState = { wrap, yb, bands, yTop, yBot, PX, PT, year: null };
        updateVerticalYear();
    }

    // Año que hay a ~40% de la altura de la pantalla: se ilumina su franja y se muestra arriba con sus proyectos
    function updateVerticalYear() {
        if (!vState) return;
        const r = vState.wrap.getBoundingClientRect();
        const probe = window.innerHeight * 0.4 - r.top;
        const f = vState.yTop - (probe - vState.PT) / vState.PX;
        const y = Math.min(Math.max(Math.floor(f), vState.yBot), vState.yTop - 1);
        if (y === vState.year) return;
        vState.year = y;
        vState.bands.forEach(b => { const on = b._y === y; b.classList.toggle('is-hot', on); b._label.classList.toggle('is-hot', on); });
        const n = tlEntries.filter(e => e.type === 'project' && e.x1 < y + 1 && (e.x2 === null ? e.x1 : e.x2) >= y).length;
        const yb = vState.yb;
        yb._year.textContent = String(y);
        yb._num.textContent = String(n);
        yb._count.classList.toggle('is-zero', n === 0);
        yb._txt.textContent = tr(n === 1 ? 'tl.yb.project1' : 'tl.yb.projects');
        yb.classList.toggle('is-zero', n === 0);
    }

    // Pop-up con la ficha del elemento (copia de la tarjeta de escritorio)
    function openTlModal(entry) {
        if (!tlModal) {
            tlModal = document.createElement('dialog');
            tlModal.className = 'tl-modal';
            tlModal.addEventListener('click', e => { if (e.target === tlModal) tlModal.close(); });   // clic en el fondo
            document.body.appendChild(tlModal);
        }
        tlModal.textContent = '';
        const card = entry.card.cloneNode(true);
        card.removeAttribute('id');
        card.classList.add('is-shown');
        card.querySelector('.tl-close').addEventListener('click', () => tlModal.close());
        tlModal.appendChild(card);
        tlModal.setAttribute('aria-label', entry.title);
        if (typeof tlModal.showModal === 'function') tlModal.showModal(); else tlModal.setAttribute('open', '');
    }

    // Carriles verticales. Se tolera ~1 mes de solape (un puesto que acaba el mismo mes en que empieza el siguiente).
    //  - Unido (por defecto): todo en la línea (carril 0). Si un periodo empieza mientras otro sigue activo,
    //    se dibuja más fino encima (--depth) para que se vean los dos.
    //  - Desglosado: los puestos y la formación salen de la línea; cada grupo ocupa sus propios carriles
    //    (primero los puestos, más arriba la formación). Los proyectos se quedan en la línea.
    function assignLanes() {
        const ranged = tlEntries.filter(e => e.x2 !== null);
        const setLane = (e, lane, depth) => {
            e.lane = lane;
            e.bar.style.setProperty('--depth', String(depth));
            e.bar.classList.toggle('has-depth', depth > 0);
            [e.bar, e.startNode, e.endNode].forEach(el => el.style.setProperty('--lane', String(lane)));
        };

        if (!split) {
            const active = [];
            ranged.forEach(e => {
                const depth = Math.min(2, active.filter(o => o.x2 - e.x1 > 0.1).length);
                active.push(e);
                setLane(e, 0, depth);
            });
        } else {
            let base = 1;
            groupLanes = {};
            ['job', 'study'].forEach(type => {
                const laneEnd = [];
                ranged.filter(e => e.type === type).forEach(e => {
                    let l = 0;
                    while (laneEnd[l] !== undefined && laneEnd[l] - e.x1 > 0.1) l++;
                    laneEnd[l] = e.x2;
                    setLane(e, base + l, 0);
                });
                if (laneEnd.length) groupLanes[type] = [base, base + laneEnd.length - 1];
                base += laneEnd.length;
            });
            ranged.filter(e => e.type !== 'job' && e.type !== 'study').forEach(e => setLane(e, 0, 0));
        }

        // Si un periodo acaba en el mismo instante (~1 mes) y en la misma línea en que empieza otro, el nodo de fin
        // se dibuja como un aro alrededor del nodo de inicio del siguiente.
        ranged.forEach(e => {
            e.merge = null;
            e.endNode.classList.remove('is-ring');
            e.startNode.classList.remove('is-merged');
        });
        ranged.forEach(a => {
            const b = ranged.find(o => o !== a && !o.startNode.classList.contains('is-merged')
                && o.lane === a.lane && Math.abs(o.x1 - a.x2) <= 0.1 && o.x1 >= a.x1);
            if (!b) return;
            a.merge = b;
            a.endNode.classList.add('is-ring');
            b.startNode.classList.add('is-merged');
        });
    }

    // Abre la tarjeta de un elemento (o cierra con null). Solo hay una abierta a la vez.
    // Al abrir, el panel superior crece con una animación y el cronograma baja.
    function setActive(key) {
        activeKey = key;
        const entry = tlEntries.find(e => e.key === key) || null;
        tlEntries.forEach(e => {
            const on = e === entry;
            if (on) e.card.classList.add('is-shown');             // al cerrar se deja visible mientras se pliega
            else if (entry) e.card.classList.remove('is-shown');
            e.triggers.forEach(t => {
                t.classList.toggle('is-active', on);
                t.setAttribute('aria-expanded', String(on));
            });
        });
        tlDetail.classList.toggle('is-open', !!entry);
        setDetailHeight();

        if (entry) {                                               // que la tarjeta se vea si la página está más abajo
            const panel = document.getElementById('timeline');
            const top = panel.getBoundingClientRect().top;
            if (top < 76) window.scrollBy({ top: top - 84, behavior: 'smooth' });
        }
    }

    function setDetailHeight() {
        const shown = tlEntries.find(e => e.card.classList.contains('is-shown'));
        tlDetail.style.height = (activeKey !== null && shown) ? (shown.card.offsetHeight + 14) + 'px' : '0px';
    }

    // Coloca todo según la franja visible. Las posiciones se expresan con calc() relativo al ancho
    // del lienzo, así que al cambiar de franja los elementos se deslizan (transición CSS).
    function positionAll() {
        if (!tlAxis || !tlCanvas) return;
        const W = tlCanvas.clientWidth;
        if (!W) return;
        const padx = W < 520 ? 34 : 48;                       // margen de los extremos (iconos de límite)
        tlCanvas.style.setProperty('--padx', padx + 'px');

        const { from, span } = tlView();
        const end = from + span;
        const inner = '(100% - 2 * var(--padx))';
        const pos = f => 'var(--padx) + ' + ((f - from) / span).toFixed(5) + ' * ' + inner;
        const left = f => 'calc(' + pos(f) + ')';
        const out = (el, v) => el.classList.toggle('is-out', v);
        const step = Math.max(1, Math.ceil(58 / (Math.max(W - 2 * padx, 1) / span)));   // etiquetas de año sin pisarse

        const A = tlAxis;
        const nowL = left(A.nowFrac);
        A.past.style.width = 'max(0px, ' + nowL + ')';
        A.future.style.left = 'max(0px, ' + nowL + ')';
        A.today.style.left = nowL;
        out(A.today, A.nowFrac < from || A.nowFrac > end);
        A.band.style.left = left(winStart);
        A.band.style.width = 'calc(' + (WIN / span).toFixed(5) + ' * ' + inner + ')';
        out(A.band, !fullView);
        A.ticks.forEach(t => { t.style.left = left(t._y); out(t, t._y < from || t._y > end); });
        A.years.forEach(l => {
            l.style.left = left(l._y);
            out(l, l._y < from || l._y >= end || (l._y - from) % step !== 0);
        });

        const counts = { '-1': { project: 0, job: 0 }, '1': { project: 0, job: 0 } };
        tlEntries.forEach(e => {
            const last = e.x2 === null ? e.x1 : e.x2;
            e.vis = last >= from && e.x1 <= end;
            const kind = e.type === 'project' ? 'project' : 'job';
            if (last < from) counts['-1'][kind]++;
            else if (e.x1 > end) counts['1'][kind]++;

            if (e.x2 !== null) {
                const a = Math.max(e.x1, from), z = Math.min(e.x2, end);
                // Si el periodo continúa fuera de la franja, la barra llega hasta el borde (se desvanece)
                const L = e.x1 < from ? '0px' : pos(e.x1);
                const R = e.x2 > end ? '100%' : pos(e.x2);
                e.bar.style.left = 'calc(' + L + ')';
                e.bar.style.width = 'calc((' + R + ') - (' + L + '))';
                out(e.bar, !e.vis);
                e.startNode.style.left = left(e.x1);
                out(e.startNode, !e.vis || e.x1 < from);
                const endX = e.merge ? e.merge.x1 : e.x2;        // el aro de fin rodea el inicio del siguiente
                e.endNode.style.left = left(endX);
                out(e.endNode, !e.vis || endX > end);
                e.cx = e.vis ? (a + z) / 2 : e.x1;            // la flecha de la tarjeta apunta al centro de la parte visible
            } else {
                e.startNode.style.left = left(e.x1);
                out(e.startNode, !e.vis);
                e.cx = e.x1;
            }
            const ax = padx + (e.cx - from) / span * (W - 2 * padx);
            e.card.style.setProperty('--ax', Math.min(Math.max(ax, 28), W - 28) + 'px');
        });

        // Etiquetas con el nombre: se reparten en filas encima de los elementos para que no se pisen
        // (cada una en la fila más baja libre). Se colocan por importancia (en curso, puestos, formación,
        // proyectos): si no caben en el máximo de filas, la que no se muestra es la menos importante.
        const cs = getComputedStyle(tlStage);
        const node = parseFloat(cs.getPropertyValue('--node')) || 34;
        const maxLane = Math.max(0, ...tlEntries.map(e => e.lane));
        const narrow = W < 520;
        const rowH = narrow ? 24 : 30;
        const maxRows = narrow ? 3 : 4;
        const rank = e => (e.x2 !== null && e.endNode.dataset.status === 'current') ? 0
            : ({ job: 1, study: 2, project: 3 })[e.type] || 3;
        // Reparte las etiquetas de una vista (desde f0, s años): devuelve las colocadas y las filas usadas
        // El palito sale pasado el icono del tipo (el icono queda a la izquierda del nodo). Para no subir de fila, la
        // etiqueta puede deslizarse a los lados: su palito puede salir de cualquier punto de su borde inferior (pasado el
        // icono) y, en los periodos, llegar a cualquier punto de la barra. Se elige el hueco libre más cercano a su sitio.
        const keyW = narrow ? 21 : 27;                         // borde + icono + hueco: donde empieza el palito
        const GAP = 8;
        const packOrder = (f0, s, rigidFirst) => {
            const rowsUsed = [];                               // por fila, tramos [x, x + ancho] ocupados
            const placed = [];
            const sx = f => padx + (f - f0) / s * (W - 2 * padx);
            const maxX = w => W - 36 - w;                      // fuera del desvanecido del borde derecho
            tlEntries
                .map(e => ({ e, ax: sx(Math.max(e.x1, f0)), w: e.label.offsetWidth }))
                .sort((a, b) => (rigidFirst ? (a.e.x2 !== null) - (b.e.x2 !== null) : 0) || rank(a.e) - rank(b.e) || a.ax - b.ax)
                .forEach(p => {
                    const last = p.e.x2 === null ? p.e.x1 : p.e.x2;
                    if (last < f0 || p.e.x1 > f0 + s) return;
                    // Tramo al que puede llegar el palito: el nodo o, en un periodo, su parte visible (sin los extremos)
                    const a0 = p.ax;
                    const a1 = p.e.x2 === null ? a0 : Math.max(a0, sx(Math.min(p.e.x2, f0 + s)) - 10);
                    const lo = Math.max(0, a0 - (p.w - GAP));          // posiciones de la etiqueta con el palito dentro
                    const hi = Math.min(maxX(p.w), a1 - keyW);
                    const want = Math.max(Math.min(a0 - keyW, maxX(p.w)), 0);
                    const fits = (r, x) => (rowsUsed[r] || []).every(([a, b]) => x + p.w + GAP <= a || x >= b + GAP);
                    let r = 0, x = null;
                    for (; r < maxRows; r++) {
                        if (fits(r, want)) { x = want; break; }
                        if (hi < lo) continue;
                        const cands = (rowsUsed[r] || []).flatMap(([a, b]) => [b + GAP, a - GAP - p.w])
                            .filter(c => c >= lo && c <= hi && fits(r, c))
                            .sort((m, n) => Math.abs(m - want) - Math.abs(n - want));
                        if (cands.length) { x = cands[0]; break; }
                    }
                    if (x === null) return;
                    (rowsUsed[r] = rowsUsed[r] || []).push([x, x + p.w]);
                    // Palito: lo más a la izquierda posible dentro del tramo, y siempre pasado el icono
                    const poleAt = Math.min(Math.max(a0, x + keyW), Math.max(a1, x + keyW), x + p.w - GAP);
                    placed.push({ e: p.e, x, r, pole: poleAt - x });
                });
            return { placed, rows: rowsUsed.length };
        };
        // Dos intentos: por importancia, y con los que no se pueden mover (proyectos, un solo punto) primero, para que los
        // periodos, que pueden deslizarse por su barra, busquen hueco después. Gana el que muestra más etiquetas y, a
        // igualdad, el que usa menos filas.
        const pack = (f0, s) => {
            const a = packOrder(f0, s, false), b = packOrder(f0, s, true);
            return (b.placed.length > a.placed.length || (b.placed.length === a.placed.length && b.rows < a.rows)) ? b : a;
        };
        const cur = pack(from, span);
        const placed = cur.placed;
        tlEntries.forEach(e => { if (!placed.some(p => p.e === e)) out(e.label, true); });
        // Alto mínimo = el de la vista completa, para que el panel no encoja al pasar a una franja
        const rows = Math.max(cur.rows, fullView ? 0 : pack(T_START, T_END - T_START + 1).rows);
        const laneH = node + 14;
        const extra = split ? 12 : 0;                          // aire para el recuadro de la sección superior
        placed.forEach(({ e, x, r, pole }) => {
            const lab = e.label;
            const d = maxLane * laneH + node / 2 + 8 + extra + (r + 1) * rowH;      // distancia de la línea a la parte de arriba de la etiqueta
            const poleH = d - lab.offsetHeight - (e.lane * laneH + node / 2) + 2;
            lab.style.left = x + 'px';
            lab.style.setProperty('--ld', d + 'px');
            lab.style.setProperty('--pole-x', pole + 'px');
            lab.style.setProperty('--pole-h', Math.max(poleH, 0) + 'px');
            out(lab, false);
            if (lab.classList.contains('is-new')) { void lab.offsetWidth; lab.classList.remove('is-new'); }
        });

        // Altura del lienzo: franja de "hoy", filas de etiquetas, carriles superiores, línea y años
        const topZone = 34 + rows * rowH + 8 + extra;
        const lineY = topZone + maxLane * laneH + node / 2;
        tlStage.style.setProperty('--line-y', lineY + 'px');

        // Secciones "Trabajo" / "Formación": rodean los carriles de cada grupo (solo al desglosar)
        if (tlGroups) ['job', 'study'].forEach(type => {
            const g = tlGroups[type], gl = groupLanes[type];
            const show = split && !!gl;
            const entering = show && g.classList.contains('is-out');
            if (!show) { out(g, true); return; }
            const half = node / 2 + 6;
            // Al aparecer, el recuadro no baja desde arriba: se coloca ya en su sitio (sin transición de top/alto) y se
            // rellena de izquierda a derecha mientras la línea y los carriles bajan
            if (entering) g.classList.add('is-entering');
            g.style.setProperty('--gd', (gl[1] * laneH + half) + 'px');                     // de la línea al borde de arriba
            g.style.setProperty('--gh', ((gl[1] - gl[0]) * laneH + 2 * half) + 'px');
            out(g, false);
            if (entering) {
                void g.offsetWidth;
                g.classList.remove('is-entering');
                if (g.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    // Espera a que la línea y las barras terminen de moverse (.45s): hasta entonces queda recortado entero
                    g.animate([{ clipPath: 'inset(-2px 100% -2px -2px)' }, { clipPath: 'inset(-2px -2px -2px -2px)' }],
                        { duration: 600, delay: 470 + (type === 'study' ? 90 : 0), easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'backwards' });
                }
            }
        });
        tlCanvas.style.height = (lineY + 70) + 'px';

        setDetailHeight();
        updateLimits(counts);
        updateNav();
        updateYearLabels();
        updateYearBox();
    }

    // Recuadro superior: año enfocado (bajo el ratón o, si no, el 2.º de la franja) y sus proyectos
    function updateYearBox() {
        if (!tlYearBox) return;
        const y = hotYear !== null ? hotYear : (fullView ? new Date().getFullYear() : winStart + 1);
        const n = tlEntries.filter(e => e.type === 'project'
            && e.x1 < y + 1 && (e.x2 === null ? e.x1 : e.x2) >= y).length;
        const sig = y + ':' + n;
        if (tlYearBox._sig === sig) return;
        tlYearBox._sig = sig;
        tlYearBox._year.textContent = String(y);
        tlYearBox._num.textContent = String(n);
        tlYearBox._count.classList.toggle('is-zero', n === 0);
        tlYearBox._count.setAttribute('aria-hidden', 'true');
        tlYearBox._txt.textContent = tr(n === 1 ? 'tl.yb.project1' : 'tl.yb.projects');
        tlYearBox.classList.toggle('is-zero', n === 0);
    }

    // Iconos de los extremos: rombo = proyectos, círculo = puestos o estudios, con su cantidad dentro
    function updateLimits(counts) {
        const sig = [counts['-1'].project, counts['-1'].job, counts['1'].project, counts['1'].job].join(',');
        if (sig === limitSig || !limitBoxes) return;
        limitSig = sig;
        [-1, 1].forEach(dir => {
            const box = limitBoxes[String(dir)];
            box.textContent = '';
            ['project', 'job'].forEach(kind => {
                const n = counts[String(dir)][kind];
                if (!n) return;
                const btn = mk('button', 'tl-limit-btn is-' + kind);
                btn.type = 'button';
                btn.setAttribute('aria-label', n + ' ' + tr(kind === 'project' ? 'tl.projects' : 'tl.jobs')
                    + ' ' + tr(dir < 0 ? 'tl.earlier' : 'tl.later'));
                btn.appendChild(mk('span', 'tl-limit-shape'));
                btn.appendChild(mk('span', 'tl-limit-num', String(n)));
                btn.addEventListener('click', () => jumpToHidden(dir, kind));
                box.appendChild(btn);
            });
        });
    }

    // Lleva la franja hasta el elemento oculto más cercano (anterior o posterior)
    function jumpToHidden(dir, kind) {
        const { from, span } = tlView();
        const end = from + span;
        const hidden = tlEntries.filter(e => (e.type === 'project' ? 'project' : 'job') === kind
            && (dir < 0 ? (e.x2 === null ? e.x1 : e.x2) < from : e.x1 > end));
        if (!hidden.length) return;
        const target = dir < 0
            ? Math.max(...hidden.map(e => e.x2 === null ? e.x1 : e.x2))
            : Math.min(...hidden.map(e => e.x1));
        setWindow(Math.floor(dir < 0 ? target - 1e-6 : target) - 1);
    }

    function setWindow(start) {
        const b = tlBounds();
        const next = Math.min(Math.max(start, b.minStart), b.maxStart);
        if (next === winStart && !fullView) return;
        winStart = next;
        fullView = false;
        setActive(null);
        focusYear(null);
        syncMode();
        positionAll();
    }

    function setFullView(full) {
        fullView = full;
        if (full) winStart = tlBounds().maxStart;         // la vista completa resalta la franja actual, y al salir se vuelve a ella
        setActive(null);
        focusYear(null);
        syncMode();
        positionAll();
    }

    // Unido / desglosado: puestos y formación sobre la línea o en carriles propios
    function setSplit(on) {
        split = on;
        assignLanes();
        syncMode();
        positionAll();
        const open = tlEntries.find(e => e.key === activeKey);
        if (open) setActive(activeKey);                 // la flecha de la tarjeta sigue al elemento
    }

    function syncMode() {
        if (tlStage) tlStage.classList.toggle('is-full', fullView);
        // Botones de icono: el icono muestra la acción que hará el botón y la etiqueta sale al pasar el ratón
        const iconBtn = (btn, icon, label) => {
            if (!btn) return;
            btn.innerHTML = '<i class="fas ' + icon + '" aria-hidden="true"></i>';
            btn.setAttribute('aria-label', label);
            btn.title = label;
        };
        iconBtn(tlSplitBtn, split ? 'fa-slash tl-ico-line' : 'fa-bars', tr(split ? 'tl.merge' : 'tl.split'));
        iconBtn(tlFullBtn, fullView ? 'fa-compress' : 'fa-expand', tr(fullView ? 'tl.window' : 'tl.full'));
    }

    // Botón circular. El recorrido es: franja más antigua … franja actual → vista completa.
    //  - Límite izquierdo (franja más antigua): solo avanzar.
    //  - Franja actual: avanzar lleva a la vista completa.
    //  - Límite derecho (vista completa): solo retroceder, que vuelve a la franja actual.
    // En un extremo se pliega la mitad que no sirve y la otra ocupa todo el círculo.
    function updateNav() {
        if (!tlNav) return;
        const b = tlBounds();
        const canPrev = fullView || winStart > b.minStart;
        const canNext = !fullView;
        const focused = document.activeElement;
        tlPrev.disabled = !canPrev;
        tlNext.disabled = !canNext;
        tlNav.classList.toggle('is-single', canPrev !== canNext);
        const nextLabel = tr(!fullView && winStart >= b.maxStart ? 'tl.full' : 'tl.next');
        const prevLabel = tr(fullView ? 'tl.band' : 'tl.prev');
        tlNext.setAttribute('aria-label', nextLabel); tlNext.title = nextLabel;
        tlPrev.setAttribute('aria-label', prevLabel); tlPrev.title = prevLabel;
        // Si la mitad que tenía el foco se pliega, el foco pasa a la otra
        if (focused === tlPrev && !canPrev && canNext) tlNext.focus();
        if (focused === tlNext && !canNext && canPrev) tlPrev.focus();
    }

    // Año sobre el que está el ratón (null = ninguno): se ilumina su franja de la línea del tiempo
    function focusYear(clientX) {
        if (!tlAxis) return;
        let y = null;
        if (clientX !== null && clientX !== undefined) {
            const r = tlCanvas.getBoundingClientRect();
            const padx = parseFloat(tlCanvas.style.getPropertyValue('--padx')) || 48;
            const { from, span } = tlView();
            const frac = (clientX - r.left - padx) / (r.width - 2 * padx);
            if (frac >= 0 && frac < 1) {
                y = Math.floor(from + frac * span);
                tlAxis.focus.style.left = (padx + (y - from) / span * (r.width - 2 * padx)) + 'px';
                tlAxis.focus.style.width = ((r.width - 2 * padx) / span) + 'px';
            }
        }
        hotYear = y;
        tlAxis.focus.classList.toggle('is-on', y !== null);
        updateYearLabels();
        updateYearBox();
    }
    function updateYearLabels() {
        if (tlAxis) tlAxis.years.forEach(l => l.classList.toggle('is-hot', l._y === hotYear));
    }

    function setupTimeline() {
        if (!tlCanvas) return;
        tlPrev.addEventListener('click', () => {
            if (fullView) setFullView(false);                                  // desde la vista completa: a la franja actual
            else setWindow(winStart - STEP);
        });
        tlNext.addEventListener('click', () => {
            if (winStart >= tlBounds().maxStart) setFullView(true);         // pasada la franja actual: vista completa
            else setWindow(winStart + STEP);
        });
        tlFullBtn.addEventListener('click', () => setFullView(!fullView));   // al salir de la vista completa se va a la franja actual
        tlSplitBtn.addEventListener('click', () => setSplit(!split));

        // Versión vertical: se activa/desactiva al cruzar los 700px y el año sigue al scroll
        vMQ.addEventListener('change', () => { renderVertical(); positionAll(); });
        let vTick = false;
        window.addEventListener('scroll', () => {
            if (!vState || vTick) return;
            vTick = true;
            requestAnimationFrame(() => { vTick = false; updateVerticalYear(); });
        }, { passive: true });

        tlCanvas.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') focusYear(e.clientX); });
        tlCanvas.addEventListener('pointerleave', () => focusYear(null));

        // Cerrar la tarjeta: clic fuera del cronograma interactivo o tecla Escape
        document.addEventListener('click', e => {
            if (activeKey !== null && !e.target.closest('.tl-detail, .tl-bar, .tl-node, .tl-label, .tl-nav, .tl-limit, .tl-full-btn, .tl-yearbox, .tl-window')) setActive(null);
        });
        document.addEventListener('keydown', e => {
            if (e.key !== 'Escape' || activeKey === null) return;
            const entry = tlEntries.find(x => x.key === activeKey);
            setActive(null);
            if (entry && tlStage.contains(document.activeElement)) entry.triggers[entry.triggers.length - 1].focus();
        });
    }

    /* ======================================================================
     * MODO OSCURO
     * ====================================================================== */
    // Pulsador luna/sol: la animación la hace el CSS según data-theme; aquí solo la etiqueta accesible
    const darkSwitch = document.getElementById('dark-switch');

    function isDark() { return root.dataset.theme !== 'light'; }

    function updateDarkState() {
        if (!darkSwitch) return;
        const label = tr(isDark() ? 'settings.toLight' : 'settings.toDark');
        darkSwitch.setAttribute('aria-label', label);
        darkSwitch.title = label;
    }

    function applyTheme(theme) {
        root.dataset.theme = (theme === 'light') ? 'light' : 'dark';
        store.set('theme', root.dataset.theme);
        updateDarkState();
    }

    /* ======================================================================
     * AJUSTES DEL MENÚ (IDIOMA DESPLEGABLE Y MODO OSCURO), NAVEGACIÓN MÓVIL Y CONTACTO
     * ====================================================================== */
    const langBox = document.getElementById('lang');
    const langBtn = document.getElementById('lang-btn');
    const langOpts = Array.from(document.querySelectorAll('.lang-opt'));

    // El botón muestra la bandera del idioma actual; en la lista solo quedan los demás
    function updateLangButton() {
        if (!langBtn) return;
        const cur = langOpts.find(o => o.dataset.lang === currentLang);
        if (cur) {
            document.getElementById('lang-btn-img').src = cur.querySelector('img').getAttribute('src');
            const label = tr('settings.language') + ': ' + cur.getAttribute('aria-label');
            langBtn.setAttribute('aria-label', label);
            langBtn.title = label;
        }
        langOpts.forEach(o => { o.parentElement.hidden = o.dataset.lang === currentLang; });
    }

    function setLangOpen(open) {
        if (!langBox) return;
        langBox.classList.toggle('is-open', open);
        langBtn.setAttribute('aria-expanded', String(open));
    }

    function setupSettings() {
        if (langBox) {
            langBtn.addEventListener('click', () => {
                const open = !langBox.classList.contains('is-open');
                setLangOpen(open);
                const first = langOpts.find(o => !o.parentElement.hidden);
                if (open && first) first.focus({ preventScroll: true });
            });
            langOpts.forEach(o => o.addEventListener('click', () => {
                applyLang(o.dataset.lang);
                setLangOpen(false);
                langBtn.focus();
            }));
            document.addEventListener('click', e => {
                if (langBox.classList.contains('is-open') && !langBox.contains(e.target)) setLangOpen(false);
            });
            document.addEventListener('keydown', e => {
                if (e.key === 'Escape' && langBox.classList.contains('is-open')) { setLangOpen(false); langBtn.focus(); }
            });
        }
        if (darkSwitch) {
            darkSwitch.addEventListener('click', () => applyTheme(isDark() ? 'light' : 'dark'));
        }
    }

    function setupNav() {
        const toggle = document.querySelector('.nav-toggle');
        const nav = document.getElementById('nav');
        if (!toggle || !nav) return;

        const setOpen = open => {
            nav.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', String(open));
        };
        toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
        // Los enlaces cierran el menú móvil; el de Proyectos no, porque despliega su franja (la cierra la opción elegida)
        nav.querySelectorAll('a:not(.reveal-btn)').forEach(a => a.addEventListener('click', () => setOpen(false)));
    }

    // Franjas deslizantes del menú (.reveal: Proyectos y Contacto). Al abrir una, lo que hay a su izquierda se
    // desliza como una tarjeta y deja ver la franja. --reveal-w = ancho de la franja (se mide; cambia con el idioma
    // y las fuentes). Pueden estar abiertas a la vez (abrir Contacto no pliega los carteles de Proyectos); cada una se
    // cierra con su botón, y todas con Escape o con un clic fuera de las franjas.
    function setupReveals() {
        const boxes = [...document.querySelectorAll('.reveal')].map(box => {
            const btn = box.querySelector('.reveal-btn');
            const panel = box.querySelector('.reveal-panel');
            const inner = box.querySelector('.reveal-inner');
            if (!btn || !panel || !inner) return null;
            const syncWidth = () => box.style.setProperty('--reveal-w', inner.offsetWidth + 'px');
            syncWidth();
            if ('ResizeObserver' in window) new ResizeObserver(syncWidth).observe(inner);
            panel.inert = true;                                 // cerrada: su contenido no se puede enfocar
            return { box, btn, panel };
        }).filter(Boolean);

        const isOpen = r => r.box.classList.contains('is-open');
        const setOpen = (r, open, focusBtn) => {
            if (open === isOpen(r)) return;
            // Ya abierta, la franja sigue al instante los cambios de ancho de su contenido (p. ej. el nombre de un
            // cartel que se despliega); la transición larga es solo para abrir y cerrar
            clearTimeout(r.settle);
            r.box.classList.remove('is-settled');
            if (open) r.settle = setTimeout(() => r.box.classList.add('is-settled'), 650);
            r.box.classList.toggle('is-open', open);
            r.btn.setAttribute('aria-expanded', String(open));
            r.panel.inert = !open;
            if (!open && focusBtn) r.btn.focus({ preventScroll: true });
        };
        boxes.forEach(r => {
            r.box._close = () => setOpen(r, false);
            r.btn.addEventListener('click', () => setOpen(r, !isOpen(r)));
        });
        document.addEventListener('click', e => {
            if (boxes.some(o => o.box.contains(e.target))) return;          // clic en una franja o en su botón
            boxes.forEach(r => { if (isOpen(r)) setOpen(r, false); });
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') boxes.forEach(r => { if (isOpen(r)) setOpen(r, false, true); });
        });
    }

    /* ---------- Ámbito de Proyectos (Profesional / Formación), elegido en la franja de Proyectos del menú ---------- */
    let currentScope = 'proj-edu';

    function selectScope(blockId) {
        const blocks = [...document.querySelectorAll('.proj-block')];
        const target = blocks.find(b => b.id === blockId) || blocks[blocks.length - 1];
        if (!target) return;
        blocks.forEach(b => {
            const on = b === target;
            if (!on && !b.hidden) pauseVideos(b);
            b.hidden = !on;
        });
        currentScope = target.id;
        const section = document.getElementById('proyectos');
        if (section) section.dataset.scope = target.dataset.scope;   // color de la sección
        // En la cabecera, el selector de subtipo del ámbito elegido
        document.querySelectorAll('.proj-kind[data-block]').forEach(k => { k.hidden = k.dataset.block !== target.id; });

        // Carteles del menú: el elegido, relleno de su color (y se balancea al elegirlo)
        document.querySelectorAll('.sign[data-block]').forEach(s => {
            const on = s.dataset.block === target.id;
            if (on && s.getAttribute('aria-pressed') !== 'true') {
                s.classList.remove('is-swinging'); void s.offsetWidth; s.classList.add('is-swinging');
                // Al acabar el balanceo se quita la clase, para que el cartel vuelva a oscilar con el ratón encima
                clearTimeout(s._swing); s._swing = setTimeout(() => s.classList.remove('is-swinging'), 1350);
            }
            s.setAttribute('aria-pressed', String(on));
        });
        updateScopeTexts();
    }

    // Título "Proyectos: <ámbito>" (al elegir y al cambiar de idioma)
    function updateScopeTexts() {
        const block = document.getElementById(currentScope);
        const name = document.getElementById('proj-scope-name');
        if (!block || !name) return;
        name.textContent = tr(block.dataset.scope === 'work' ? 'proj.pro' : 'proj.edu');
        name.dataset.scope = block.dataset.scope;
    }

    function setupScope() {
        const go = blockId => {
            if (!blockId) return;
            selectScope(blockId);
            const here = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (!here || !document.getElementById('proyectos').contains(here)) location.hash = '#proyectos';   // abre la pestaña
            // En el menú móvil, se cierra tras ver el balanceo
            const nav = document.getElementById('nav');
            if (nav && nav.classList.contains('open')) setTimeout(() => {
                nav.classList.remove('open');
                const t = document.querySelector('.nav-toggle');
                if (t) t.setAttribute('aria-expanded', 'false');
            }, 600);
        };
        document.querySelectorAll('.sign[data-block]').forEach(s => s.addEventListener('click', () => go(s.dataset.block)));
        selectScope(currentScope);
        document.querySelectorAll('.sign').forEach(s => s.classList.remove('is-swinging'));   // sin balanceo al cargar
    }

    /* ======================================================================
     * "SABER MÁS"
     * ====================================================================== */
    // "Saber más" / "Ocultar": círculo con una flecha abajo (ver más) o arriba (ver menos); el texto va en aria-label/title.
    // Al desplegar, la descripción deja de estar limitada a 5 líneas (.is-expanded).
    function updateReadMoreLabel(btn) {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const label = tr(expanded ? 'project.less' : 'project.more');
        // plegada: flecha abajo (ver más); desplegada: flecha arriba (ver menos). El botón no se mueve: el texto ampliado sale debajo
        btn.innerHTML = expanded ? '<i class="fas fa-chevron-up" aria-hidden="true"></i>' : '<i class="fas fa-chevron-down" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', label);
        btn.title = label;
        btn.classList.toggle('is-less', expanded);
        const desc = btn.closest('.car-desc');
        if (desc) desc.classList.toggle('is-expanded', expanded);
        const car = btn.closest('.carousel');
        if (car) car.classList.toggle('is-expanded', expanded);     // muestra el botón de volver al inicio de la descripción
    }

    function setupReadMore() {
        document.querySelectorAll('.read-more-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const box = document.getElementById(btn.getAttribute('aria-controls'));
                if (!box) return;
                const expanded = btn.getAttribute('aria-expanded') === 'true';
                btn.setAttribute('aria-expanded', String(!expanded));
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const wrap = box.parentElement;                         // .more: es lo que se despliega / repliega
                if (wrap.getAnimations) wrap.getAnimations().forEach(a => a.cancel());
                if (!expanded) {
                    // Desplegar: crece desde 0 y, a la vez, la página baja hasta el inicio del texto ampliado
                    box.hidden = false;
                    updateReadMoreLabel(btn);
                    if (!reduce && wrap.animate) {
                        const h = wrap.scrollHeight;
                        wrap.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }],
                            { duration: 450, easing: 'cubic-bezier(.4, 0, .2, 1)' });
                    }
                    // Baja hasta el inicio de la descripción (se ve el primer párrafo y ya no el clip). Se espera al
                    // final del despliegue: antes la página aún no es lo bastante alta para llegar ahí
                    const target = btn.closest('.car-shared') || box;
                    setTimeout(() => target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), reduce ? 0 : 460);
                } else {
                    // Replegar: se encoge hasta 0 y luego se oculta
                    let ended = false;
                    const done = () => { if (ended || btn.getAttribute('aria-expanded') === 'true') return; ended = true; box.hidden = true; updateReadMoreLabel(btn); };
                    if (!reduce && wrap.animate) {
                        const h = wrap.scrollHeight;
                        wrap.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
                            { duration: 380, easing: 'cubic-bezier(.4, 0, .2, 1)' }).onfinish = done;
                        setTimeout(done, 420);                          // por si el navegador no avisa del final
                    } else done();
                }
            });
        });
    }

    /* ======================================================================
     * PESTAÑAS: Experiencia y formación / Proyectos
     * Solo se ve una sección a la vez. La que toca sale del #ancla: #proyectos o el id de algo que esté
     * dentro de Proyectos (p. ej. #p-gloom-reaper, enlazado desde el resumen) → Proyectos; lo demás → Experiencia.
     * ====================================================================== */
    function setupViews() {
        const views = [...document.querySelectorAll('main > .view')];
        const links = [...document.querySelectorAll('.navbar a[data-view]')];
        if (views.length < 2) return;
        let current = null;

        const viewOf = hash => {
            const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
            return (el && views.find(v => v.contains(el))) || views[0];
        };
        const show = (hash, scroll) => {
            const view = viewOf(hash);
            if (view !== current) {
                views.forEach(v => { v.hidden = v !== view; });
                links.forEach(a => {
                    if (a.dataset.view === view.id) a.setAttribute('aria-current', 'page');
                    else a.removeAttribute('aria-current');
                });
                const first = current === null;
                current = view;
                // El cronograma no se puede medir mientras está oculto: se recoloca al volver a verse
                if (view.id === 'experiencia' && !first) { positionAll(); if (vMQ.matches) renderVertical(); }
            }
            if (!scroll) return;
            const target = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
            if (!target || target === view) window.scrollTo(0, 0);
            else (revealProject(target) || target).scrollIntoView();
        };
        window.addEventListener('hashchange', () => show(location.hash, true));
        // Pulsar la pestaña en la que ya se está (mismo #ancla, no hay hashchange) = volver arriba
        links.forEach(a => a.addEventListener('click', e => {
            if (location.hash === a.getAttribute('href')) { e.preventDefault(); window.scrollTo(0, 0); }
        }));
        show(location.hash, !!location.hash);
    }

    /* ======================================================================
     * PROYECTOS: pestañas de cada bloque (Tecnología / Videojuegos) y carruseles
     * ====================================================================== */
    // Pausa los vídeos de YouTube de un elemento (los iframes llevan enablejsapi=1)
    function pauseVideos(el) {
        el.querySelectorAll('video').forEach(v => v.pause());     // clips propios (carpeta media/)
        el.querySelectorAll('iframe').forEach(f => {
            try { f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*'); } catch (e) { /* aún sin cargar */ }
        });
    }

    // Subtipo de cada bloque (Tecnología / Videojuegos): pestañas dibujadas como un selector circular (.dial).
    // La pestaña actual va a la izquierda y en grande; la otra, a la derecha y apagada; --a = giro del círculo, que suma media vuelta en cada cambio para
    // girar siempre en el mismo sentido (los iconos giran al revés y se quedan derechos). Al lado, su nombre.
    function setupProjectTabs() {
        document.querySelectorAll('.proj-kind[role="tablist"]').forEach(list => {
            const tabs = [...list.querySelectorAll('[role="tab"]')];
            const dial = list.querySelector('.dial');
            const swap = list.querySelector('.dial-swap');
            const label = list.querySelector('.dial-label');
            const count = list.querySelector('.kind-count');
            const sync = () => {
                const cur = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
                if (label) label.textContent = cur.getAttribute('aria-label');
                // nº de proyectos del subtipo actual
                const panel = document.getElementById(cur.getAttribute('aria-controls'));
                const n = panel ? panel.querySelectorAll('.car-slide').length : 0;
                if (count) { count.textContent = n; count.title = n + ' ' + tr(n === 1 ? 'proj.count1' : 'proj.countN'); }
            };

            // Recorrido de un bloque por el borde del rectángulo, como por un rail (izquierda = activo, derecha = otro).
            // Horario (dir 1): de la izquierda sube, cruza por arriba y baja a la derecha; de la derecha baja, cruza
            // por abajo y sube a la izquierda. Antihorario (dir -1): al revés.
            const L = ['-22px', '50%'], R = ['calc(100% + 16px)', '50%'];        // fuera del rombo, como en el CSS
            const route = (from, to, dir) => {
                const viaTop = (from === 'l') === (dir === 1);       // horario desde la izquierda o antihorario desde la derecha
                const a = from === 'l' ? L : R, b = to === 'l' ? L : R;
                // por los lados del rombo: del vértice de su lado al de arriba (o abajo) y de ahí al del otro lado
                return [a, ['50%', viaTop ? '-20px' : 'calc(100% + 20px)'], b].map(([left, top]) => ({ left, top }));   // pasando por fuera del vértice
            };

            const FADE = 200;                                        // ms del fundido de salida del nombre y del contenido
            let first = true;
            // dir: 1 = sentido horario, -1 = antihorario
            const select = (tab, focus, dir = 1) => {
                const prev = tabs.find(t => t.getAttribute('aria-selected') === 'true');
                const changed = !first && prev && prev !== tab;
                tabs.forEach(t => {
                    const on = t === tab;
                    t.setAttribute('aria-selected', String(on));
                    t.tabIndex = on ? 0 : -1;
                    // posición en el rectángulo y, si cambia, recorrido por el borde
                    const pos = on ? 'l' : 'r';
                    if (changed && t.dataset.pos && t.dataset.pos !== pos && t.animate) {
                        t.animate(route(t.dataset.pos, pos, dir), { duration: 700, easing: 'cubic-bezier(.65, 0, .35, 1)' });
                    }
                    t.dataset.pos = pos;
                });
                // Contenido y nombre: el anterior se desvanece y luego aparece el nuevo
                const show = () => {
                    tabs.forEach(t => {
                        const panel = document.getElementById(t.getAttribute('aria-controls'));
                        if (!panel) return;
                        const on = t === tab;
                        if (!on && !panel.hidden) pauseVideos(panel);
                        panel.hidden = !on;
                        panel.classList.remove('is-leaving');
                    });
                    sync();
                    if (label) label.classList.remove('is-leaving');
                    if (count) count.classList.remove('is-leaving');
                };
                if (changed) {
                    const old = document.getElementById(prev.getAttribute('aria-controls'));
                    if (old) old.classList.add('is-leaving');
                    if (label) label.classList.add('is-leaving');
                    if (count) count.classList.add('is-leaving');
                    clearTimeout(list._fade);
                    list._fade = setTimeout(show, FADE);
                } else show();
                first = false;
                if (focus) tab.focus();
            };
            tabs.forEach((t, k) => {
                t.addEventListener('click', () => select(t));
                t.addEventListener('keydown', e => {
                    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
                    if (!d) return;
                    e.preventDefault();
                    select(tabs[(k + d + tabs.length) % tabs.length], true);
                });
            });
            // Cambiar al siguiente subtipo: el botón del centro y la flecha de arriba giran en sentido horario;
            // la flecha de abajo, en sentido antihorario
            const step = dir => {
                const cur = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
                select(tabs[(cur + dir + tabs.length) % tabs.length], false, dir);
            };
            if (swap) swap.addEventListener('click', () => {
                step(1);
                swap.classList.remove('is-spinning'); void swap.offsetWidth; swap.classList.add('is-spinning');
            });
            const swapBtn = list.querySelector('.dial-swap-btn');                // intercambiar, en sentido horario
            if (swapBtn) swapBtn.addEventListener('click', () => step(1));
            list._sync = sync;
            select(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
        });
    }

    // Carrusel: se ve un proyecto y asoman los vecinos. Flechas (y deslizar en el móvil) = cambiar de proyecto;
    // puntos bajo los clips = cambiar de clip (solo si el proyecto tiene más de uno).
    function setupCarousels() {
        document.querySelectorAll('.carousel').forEach(car => {
            const viewport = car.querySelector('.car-viewport');
            const track = car.querySelector('.car-track');
            const slides = [...track.querySelectorAll(':scope > .car-slide')];
            const prev = car.querySelector('.car-arrow.is-prev');
            const next = car.querySelector('.car-arrow.is-next');
            if (!slides.length || !prev || !next) return;
            // Barra para recorrer los proyectos, encima del nombre: una marca por proyecto y, como tirador, el
            // número del proyecto actual. Se puede arrastrar, pulsar una marca o usar las flechas del teclado.
            const N = slides.length;
            const pct = k => (N < 2 ? 0 : k / (N - 1) * 100) + '%';
            const scrub = mk('div', 'car-scrub');
            scrub.hidden = N < 2;
            const rail = mk('div', 'car-scrub-rail');
            const marks = slides.map((s, k) => {
                const m = mk('span', 'car-scrub-mark' + (k === 0 || k === N - 1 ? ' is-end' : ''));   // los extremos, en rombo
                m.style.left = pct(k);
                rail.appendChild(m);
                return m;
            });
            const knob = mk('button', 'car-scrub-knob');
            knob.type = 'button';
            knob.setAttribute('role', 'slider');
            knob.setAttribute('aria-valuemin', '1');
            knob.setAttribute('aria-valuemax', String(N));
            rail.appendChild(knob);
            scrub.appendChild(rail);
            viewport.before(scrub);
            let dragging = false;
            const ratioAt = x => { const b = rail.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - b.left) / b.width)); };
            const nearest = x => Math.round(ratioAt(x) * (N - 1));
            knob.addEventListener('pointerdown', e => {
                dragging = true;
                knob.setPointerCapture(e.pointerId);
                scrub.classList.add('is-dragging');
            });
            knob.addEventListener('pointermove', e => {
                if (!dragging) return;
                knob.style.left = (ratioAt(e.clientX) * 100) + '%';         // el tirador sigue al dedo o al ratón
                const k = nearest(e.clientX);
                if (k !== cur) go(k);
            });
            const endDrag = () => {
                if (!dragging) return;
                dragging = false;
                scrub.classList.remove('is-dragging');
                knob.style.left = pct(cur);                                  // y al soltar, se ajusta a su marca
            };
            knob.addEventListener('pointerup', endDrag);
            knob.addEventListener('pointercancel', endDrag);
            rail.addEventListener('click', e => { if (e.target !== knob) go(nearest(e.clientX)); });
            knob.addEventListener('keydown', e => {
                const to = { ArrowLeft: cur - 1, ArrowDown: cur - 1, ArrowRight: cur + 1, ArrowUp: cur + 1, Home: 0, End: N - 1 }[e.key];
                if (to === undefined) return;
                e.preventDefault();
                go(to);
            });            // Descripción (texto, "Saber más", descargar): una sola zona fija bajo el carrusel. Al cambiar de proyecto,
            // la del proyecto actual se coloca ahí y solo su texto aparece con fundido; el recuadro y los botones no se mueven.
            const shared = mk('div', 'car-shared');
            viewport.after(shared);
            // Al final del texto, un botón para volver arriba (a la cabecera de Proyectos)
            const toTop = mk('button', 'btn car-to-top');
            toTop.type = 'button';
            toTop.innerHTML = '<i class="fas fa-angle-double-up" aria-hidden="true"></i>';
            // lleva al inicio de la descripción; solo se ve con "ver más" desplegado (CSS)
            toTop.addEventListener('click', () => shared.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            shared.after(toTop);
            slides.forEach(s => { s._desc = s.querySelector('.car-desc'); });
            // Cabecera común (fija, encima de los clips): a la izquierda, título y subtítulo del proyecto actual, que
            // cambian con un fundido en el sentido del desplazamiento; a la derecha, los botones, que no se mueven:
            // ir a la descripción (oculto si el proyecto no tiene) y descargar (oculto si no hay enlace)
            const shead = mk('div', 'car-head car-shead');
            const slot = mk('div', 'car-head-slot');
            const acts = mk('div', 'car-head-actions');
            const toText = mk('button', 'btn car-to-text');
            toText.type = 'button';
            toText.innerHTML = '<i class="fas fa-align-justify" aria-hidden="true"></i>';   // solo icono; el nombre va en aria-label/title
            toText.addEventListener('click', () => shared.scrollIntoView({ behavior: 'smooth', block: 'center' }));
            const dl = mk('a', 'btn btn-download');
            dl.target = '_blank';
            dl.rel = 'noopener noreferrer';
            dl.innerHTML = '<i class="fas fa-download" aria-hidden="true"></i>';
            acts.append(toText, dl);
            shead.append(slot, acts);
            viewport.before(shead);
            slides.forEach(s => {
                const head = s.querySelector('.car-head');
                const txt = mk('div', 'car-head-text');
                if (head) while (head.firstChild) txt.appendChild(head.firstChild);
                s._txt = txt;                                      // título y subtítulo, para la cabecera común
                const link = s._desc && s._desc.querySelector('.btn-download');
                s._dl = link ? link.getAttribute('href') : '';
                if (link) link.remove();
                const intro = s._desc && s._desc.querySelector(':scope > .box-text p');
                s._hasDesc = !!(intro && intro.textContent.trim() && !intro.classList.contains('proj-empty'));
            });
            // Cambia el título y el subtítulo: el anterior sale y el nuevo entra, en el sentido del desplazamiento
            const swapHead = (s, dir) => {
                const old = slot.firstElementChild;
                if (old === s._txt) return;
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const put = () => {
                    slot.replaceChildren(s._txt);
                    if (dir && !reduce && s._txt.animate) {
                        s._txt.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }],
                            { duration: 260, easing: 'ease-out' });
                    }
                };
                clearTimeout(slot._t);
                if (old && dir && !reduce && old.animate) {
                    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 40}px)` }],
                        { duration: 180, easing: 'ease-in', fill: 'forwards' });
                    slot._t = setTimeout(() => { old.getAnimations().forEach(a => a.cancel()); put(); }, 180);
                } else put();
            };
            let cur = 0, started = false;

            // Alto del carrusel = el del proyecto más alto (así la página no sube y baja al cambiar de proyecto);
            // flechas a la altura del centro de los clips del proyecto visible
            const layout = () => {
                const s = slides[cur];
                if (!s.offsetHeight) return;                       // pestaña o sección oculta
                // La cabecera común toma el alto del título + subtítulo más altos (medidos con copias invisibles)
                let h = 0;
                slides.forEach(o => {
                    const c = o._txt.cloneNode(true);
                    c.style.cssText = 'position:absolute;left:0;right:0;bottom:0;visibility:hidden';
                    slot.appendChild(c); h = Math.max(h, c.offsetHeight); c.remove();
                });
                slot.style.minHeight = h + 'px';
                // (el alto lo da el propio carril: el del proyecto más alto; no se fija a mano para que no quede desfasado)
                const m = s.querySelector('.car-media');
                if (m) car.style.setProperty('--arrow-y', (viewport.offsetTop + m.offsetTop + m.offsetHeight / 2) + 'px');
            };

            slides.forEach((s, k) => {
                s.setAttribute('role', 'group');

                const media = s.querySelector('.car-media');
                const items = media ? [...media.querySelectorAll('.media-item')] : [];
                items.forEach((it, j) => { it.hidden = j !== 0; });
                if (items.length > 1) {
                    const dots = mk('div', 'car-dots');
                    const showItem = j => {
                        pauseVideos(media);
                        items.forEach((it, q) => { it.hidden = q !== j; });
                        [...dots.children].forEach((d, q) => d.setAttribute('aria-current', String(q === j)));
                    };
                    items.forEach((it, j) => {
                        const d = mk('button', 'car-dot');
                        d.type = 'button';
                        d.dataset.n = j + 1;
                        d.addEventListener('click', () => showItem(j));
                        dots.appendChild(d);
                    });
                    media.after(dots);
                    showItem(0);
                }
                // Pulsar un vecino (lo que asoma) lleva a él
                s.addEventListener('click', () => { if (k !== cur) go(k); });
            });

            function go(n) {
                const from = cur;
                cur = Math.max(0, Math.min(slides.length - 1, n));
                swapHead(slides[cur], started ? Math.sign(cur - from) : 0);
                dl.hidden = !slides[cur]._dl;
                if (slides[cur]._dl) dl.href = slides[cur]._dl;
                toText.hidden = !slides[cur]._hasDesc;
                track.style.setProperty('--i', cur);
                const d = slides[cur]._desc;
                if (d && d.parentNode !== shared) {
                    const old = shared.firstElementChild;                // la anterior vuelve a su proyecto (oculta)
                    if (old) { const owner = slides.find(s => s._desc === old); if (owner) owner.appendChild(old); }
                    shared.appendChild(d);
                    car.classList.toggle('is-expanded', d.classList.contains('is-expanded'));
                    if (started) { shared.classList.remove('is-swapping'); void shared.offsetWidth; shared.classList.add('is-swapping'); }
                }
                started = true;
                slides.forEach((s, k) => {
                    const on = k === cur;
                    if (!on && s.classList.contains('is-active')) pauseVideos(s);
                    s.classList.toggle('is-active', on);
                    s.classList.toggle('is-before', k < cur);           // para acercar los vecinos al centro (CSS)
                    s.classList.toggle('is-after', k > cur);
                    // Los vecinos no se pueden enfocar ni usar (el propio slide sí recibe el clic)
                    [...s.children].forEach(c => { c.inert = !on; });
                    if (s._desc) s._desc.inert = !on;
                    s.setAttribute('aria-hidden', String(!on));
                });
                prev.disabled = cur === 0;
                next.disabled = cur === slides.length - 1;
                // Tirador de la barra: número del proyecto actual, en su marca
                knob.textContent = cur + 1;
                knob.setAttribute('aria-valuenow', String(cur + 1));
                knob.setAttribute('aria-valuetext', (cur + 1) + ' ' + tr('proj.of') + ' ' + N);
                if (!dragging) knob.style.left = pct(cur);
                marks.forEach((m, k) => m.classList.toggle('is-past', k <= cur));
                layout();
            }

            const texts = () => slides.forEach((s, k) => {
                // botones de icono de la cabecera: su nombre, para lectores de pantalla y al pasar el ratón
                toText.setAttribute('aria-label', tr('proj.toText')); toText.title = tr('proj.toText');
                dl.setAttribute('aria-label', tr('project.download')); dl.title = tr('project.download');
                toTop.setAttribute('aria-label', tr('proj.toTop')); toTop.title = tr('proj.toTop');
                s.setAttribute('aria-label', (k + 1) + ' ' + tr('proj.of') + ' ' + slides.length);
                s.querySelectorAll('.car-dot').forEach(d => d.setAttribute('aria-label', tr('proj.clip') + ' ' + d.dataset.n));
            });

            prev.addEventListener('click', () => go(cur - 1));
            next.addEventListener('click', () => go(cur + 1));

            // Deslizar con el dedo
            let sx = null, sy = 0;
            viewport.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
            viewport.addEventListener('touchend', e => {
                if (sx === null) return;
                const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
                sx = null;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1));
            }, { passive: true });

            // Al mostrarse (pestaña, sección), abrir "Saber más" o cambiar el ancho, se vuelve a medir
            if ('ResizeObserver' in window) {
                const ro = new ResizeObserver(layout);
                slides.forEach(s => ro.observe(s));
                ro.observe(car);
            }

            car._goTo = el => go(slides.indexOf(el));
            car._texts = texts;
            texts();
            go(0);
        });
    }

    // Si el elemento está dentro de pestañas (ámbito Profesional/Formación y subtipo Tecnología/Videojuegos) o de
    // un carrusel de proyectos, abre esas pestañas y lleva el carrusel hasta él. Devuelve dónde hacer scroll
    // (la cabecera de Proyectos) o null si no está en ninguna pestaña.
    function revealProject(el) {
        const block = el.closest('.proj-block');
        if (block) selectScope(block.id);                       // ámbito (Profesional / Formación)
        const panel = el.closest('[role="tabpanel"]');          // subtipo (Tecnología / Videojuegos)
        if (!block && !panel) return null;
        if (panel) {
            const tab = document.querySelector('[role="tab"][aria-controls="' + panel.id + '"]');
            if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
        }
        const car = el.closest('.carousel'), slide = el.closest('.car-slide');
        if (car && slide && car._goTo) car._goTo(slide);
        return document.querySelector('.proj-head') || block || panel;
    }

    /* ---------- Arranque ---------- */
    collectI18n();
    setupSettings();
    setupProjectTabs();
    setupCarousels();
    setupScope();
    setupViews();
    setupNav();
    setupReveals();
    setupReadMore();
    setupTimeline();

    const savedLang = store.get('lang');
    applyLang(savedLang === 'en' ? 'en' : 'es');
    updateDarkState();

    // Recolocar el cronograma cuando cambie el ancho o terminen de cargar las fuentes (cambian las alturas)
    let resizeTimer;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        // En el móvil la barra del navegador cambia el alto al hacer scroll: la versión vertical solo se rehace si cambia el ancho
        resizeTimer = setTimeout(() => {
            positionAll();
            if (vMQ.matches && window.innerWidth !== lastWidth) renderVertical();
            lastWidth = window.innerWidth;
        }, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { positionAll(); if (vMQ.matches) renderVertical(); });
})();
