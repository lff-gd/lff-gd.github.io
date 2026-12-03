/*
 * Lógica de la página: idioma (ES/EN), modo oscuro, menú de ajustes, ventana de contacto,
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
        'settings.toLight': 'Cambiar a modo claro',
        'settings.toDark': 'Cambiar a modo oscuro',
        'tl.split': 'Desglosar puestos y formación',
        'tl.merge': 'Unir en la línea del tiempo',
        'tl.today': 'Hoy',
        'tl.present': 'Actualidad',
        'tl.example': 'Ejemplo',
        'tl.close': 'Cerrar',
        'tl.full': 'Ver cronograma completo',
        'tl.window': 'Ver por franjas de 4 años',
        'tl.projects': 'proyectos',
        'tl.jobs': 'puestos o estudios',
        'tl.earlier': 'en años anteriores (pulsa para verlos)',
        'tl.later': 'en años posteriores (pulsa para verlos)'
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

        document.querySelectorAll('[data-lang]').forEach(btn => {
            btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLang));
        });
        document.querySelectorAll('.read-more-btn').forEach(updateReadMoreLabel);
        updateDarkState();
        renderTimeline();
    }

    /* ======================================================================
     * CRONOGRAMA HORIZONTAL POR FRANJAS
     *  - Muestra una franja de 4 años (el año enfocado es el 2.º). Los botones laterales la
     *    mueven de 2 en 2 años; el último año visible es, como mucho, el siguiente al actual.
     *    Al llegar al final, el botón derecho pasa a ser un ojo (vista completa).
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
    const tlPrev = document.getElementById('tl-prev');
    const tlNext = document.getElementById('tl-next');
    const tlFullBtn = document.getElementById('tl-full');
    const tlSplitBtn = document.getElementById('tl-split');
    const PLACEHOLDER_IMG = 'img/placeholder.svg';

    const WIN = 4;                     // años visibles por franja
    const STEP = 2;                    // años que avanzan los botones laterales
    let winStart = null;               // primer año de la franja
    let fullView = false;              // true = vista completa
    let split = false;                 // true = puestos y formación fuera de la línea, en carriles propios
    let tlEntries = [];                // un registro por proyecto / puesto / estudio
    let tlAxis = null;                 // elementos del eje (línea, años, hoy...)
    let tlYearBox = null;              // recuadro superior: año enfocado y nº de proyectos
    let limitBoxes = null;             // contenedores de los iconos de los extremos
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
        axis.append(A.focus, A.past, A.future);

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
        tlYearBox.append(tlYearBox._year, tlYearBox._count);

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
                el.setAttribute('aria-controls', cardId);
                el.setAttribute('aria-expanded', 'false');
                el.setAttribute('aria-label', title + ', ' + periodText);
                el.addEventListener('click', () => setActive(activeKey === key ? null : key));
                triggers.push(el);
                return el;
            };

            const entry = { key, type, x1, x2, cx: x1, vis: true, lane: 0, triggers };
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
            tlEntries.push(entry);
        });

        assignLanes();

        // Iconos de los extremos (cuántos proyectos / puestos quedan fuera de la franja)
        limitBoxes = { '-1': mk('div', 'tl-limit tl-limit-left'), '1': mk('div', 'tl-limit tl-limit-right') };
        tlCanvas.append(limitBoxes['-1'], limitBoxes['1']);

        syncMode();
        positionAll();
        const open = tlEntries.find(e => e.key === activeKey);
        setActive(open && open.vis ? activeKey : null);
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
            ['job', 'study'].forEach(type => {
                const laneEnd = [];
                ranged.filter(e => e.type === type).forEach(e => {
                    let l = 0;
                    while (laneEnd[l] !== undefined && laneEnd[l] - e.x1 > 0.1) l++;
                    laneEnd[l] = e.x2;
                    setLane(e, base + l, 0);
                });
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

        // Altura del lienzo: franja de "hoy", carriles superiores, línea y etiquetas
        const cs = getComputedStyle(tlStage);
        const node = parseFloat(cs.getPropertyValue('--node')) || 34;
        const maxLane = Math.max(0, ...tlEntries.map(e => e.lane));
        const topZone = 40;
        const lineY = topZone + maxLane * (node + 14) + node / 2;
        tlStage.style.setProperty('--line-y', lineY + 'px');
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
        const label = y + ': ' + n + ' ' + tr('tl.projects');
        tlYearBox._count.title = label;
        tlYearBox._count.setAttribute('aria-label', label);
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
        if (tlSplitBtn) {
            tlSplitBtn.textContent = tr(split ? 'tl.merge' : 'tl.split');
            tlSplitBtn.setAttribute('aria-pressed', String(split));
        }
        if (tlFullBtn) {
            tlFullBtn.textContent = tr(fullView ? 'tl.window' : 'tl.full');
            tlFullBtn.setAttribute('aria-pressed', String(fullView));
        }
    }

    // Botones laterales. Al llegar al final por la derecha, el botón "siguiente" pasa a ser un ojo
    // (vista completa); en la vista completa los dos botones desaparecen (lo gestiona el CSS).
    function updateNav() {
        const b = tlBounds();
        const atEnd = !fullView && winStart >= b.maxStart;
        tlPrev.disabled = fullView || winStart <= b.minStart;
        tlNext.classList.toggle('is-eye', atEnd);
        tlNext.firstElementChild.className = 'fas ' + (atEnd ? 'fa-eye' : 'fa-chevron-right');
        const label = tr(atEnd ? 'tl.full' : 'tl.next');
        tlNext.setAttribute('aria-label', label);
        tlNext.title = atEnd ? label : '';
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
        tlPrev.addEventListener('click', () => setWindow(winStart - STEP));
        tlNext.addEventListener('click', () => {
            if (!fullView && winStart >= tlBounds().maxStart) setFullView(true);
            else setWindow(winStart + STEP);
        });
        tlFullBtn.addEventListener('click', () => setFullView(!fullView));   // al volver se recupera la franja anterior
        tlSplitBtn.addEventListener('click', () => setSplit(!split));

        tlCanvas.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') focusYear(e.clientX); });
        tlCanvas.addEventListener('pointerleave', () => focusYear(null));

        // Cerrar la tarjeta: clic fuera del cronograma interactivo o tecla Escape
        document.addEventListener('click', e => {
            if (activeKey !== null && !e.target.closest('.tl-detail, .tl-bar, .tl-node, .tl-nav, .tl-limit, .tl-full-btn, .tl-yearbox')) setActive(null);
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
     * MENÚ DE AJUSTES, NAVEGACIÓN MÓVIL Y CONTACTO
     * ====================================================================== */
    function setupSettings() {
        const btn = document.getElementById('settings-btn');
        const menu = document.getElementById('settings-menu');
        if (!btn || !menu) return;

        const setOpen = open => {
            menu.hidden = !open;
            btn.setAttribute('aria-expanded', String(open));
        };

        btn.addEventListener('click', () => setOpen(menu.hidden));
        document.addEventListener('click', e => {
            if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); }
        });

        document.querySelectorAll('[data-lang]').forEach(b => {
            b.addEventListener('click', () => applyLang(b.dataset.lang));
        });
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
        nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    }

    function setupContact() {
        const dialog = document.getElementById('contact-dialog');
        const openBtn = document.getElementById('contact-open');
        const closeBtn = document.getElementById('contact-close');
        if (!dialog || !openBtn) return;

        openBtn.addEventListener('click', () => {
            document.getElementById('nav').classList.remove('open');
            if (typeof dialog.showModal === 'function') dialog.showModal();
            else dialog.setAttribute('open', '');
        });
        closeBtn.addEventListener('click', () => dialog.close());
        // Clic fuera del contenido (en el fondo oscuro) = cerrar
        dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    }

    /* ======================================================================
     * "SABER MÁS"
     * ====================================================================== */
    function updateReadMoreLabel(btn) {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.textContent = tr(expanded ? 'project.less' : 'project.more');
    }

    function setupReadMore() {
        document.querySelectorAll('.read-more-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const box = document.getElementById(btn.getAttribute('aria-controls'));
                if (!box) return;
                const expanded = btn.getAttribute('aria-expanded') === 'true';
                btn.setAttribute('aria-expanded', String(!expanded));
                box.hidden = expanded;
                updateReadMoreLabel(btn);
            });
        });
    }

    /* ---------- Arranque ---------- */
    collectI18n();
    setupSettings();
    setupNav();
    setupContact();
    setupReadMore();
    setupTimeline();

    const savedLang = store.get('lang');
    applyLang(savedLang === 'en' ? 'en' : 'es');
    updateDarkState();

    // Recolocar el cronograma cuando cambie el ancho o terminen de cargar las fuentes (cambian las alturas)
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(positionAll, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionAll);
})();
