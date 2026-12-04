/*
 * Datos del cronograma de "Experiencia laboral".
 *
 * Cada elemento de `items` es un hito o periodo. Campos:
 *   id        identificador único (= columna ID del Excel: fila - 3)
 *   type      'job'     -> puesto de trabajo (círculos + barra azul sobre la línea)
 *             'project' -> proyecto (rombo)
 *             'study'   -> formación (círculos + barra verde)
 *   scope     solo proyectos: 'study' (formación, verde; por defecto) o 'work' (laboral, azul)
 *   from      'AAAA-MM' o 'AAAA'   (inicio, o fecha del hito). Lo anterior a `start` no se dibuja (las barras que empiezan antes salen cortadas por la izquierda).
 *   to        'AAAA-MM' | 'present' | (omitido = hito puntual)
 *   title     { es, en }  título de la tarjeta
 *   short     { es, en } o texto único: nombre corto que se escribe sobre la línea del tiempo (si falta, se usa title)
 *   org       { es, en } o texto único (empresa / centro / evento)    [opcional]
 *   desc      { es, en }  qué se hizo o desarrolló                    [opcional]
 *   tags      [ ... ] o { es: [...], en: [...] }  palabras clave      [opcional]
 *   image     ruta de la imagen de la tarjeta (logo de la empresa, título de la formación...), p. ej. 'img/telefonica.jpg'.
 *             Si se omite se usa la imagen provisional img/placeholder.svg                         [opcional]
 *   imageBg   color de fondo de la imagen (cualquier color CSS). La imagen se muestra entera dentro de un hexágono y
 *             lo que sobra se rellena con este color: usar el del fondo del propio logo         [opcional]
 *   imageFit  'cover' = la imagen llena todo el hexágono (se recortan los bordes), para fotos sin fondo liso [opcional]
 *   example   true  -> tarjeta de ejemplo (borde discontinuo y etiqueta "Ejemplo"); quitar al poner datos reales
 *
 * Colores: trabajo actual (to: 'present') = azul vivo con brillo; trabajos anteriores = azul apagado;
 * formación = verde; proyectos = rombo del color de su ámbito (scope).
 *
 * La fuente de edición es contenido/contenido.xlsx (hoja Experiencia): la web NO lo lee, se vuelca aquí a mano.
 */
window.TIMELINE = {
    start: 2020,                         // primer año que muestra el cronograma
    end: 2030,
    items: [
        {
            id: '0',
            type: 'project',
            scope: 'study',
            from: '2021',
            title: { es: 'Lineage of Deities: Tale of Arges', en: 'Lineage of Deities: Tale of Arges' },
            short: 'Lineage of Deities',
            org: { es: 'UAM, asignatura de videojuegos', en: 'UAM, video game course' },
            desc: {
                es: 'Mi primer proyecto de videojuegos: redacté el GDD, diseñé la mazmorra y creé arte y animaciones.',
                en: 'My first video game project: I wrote the GDD, designed the dungeon and made art and animations.'
            },
            tags: ['GDD', 'Level Design', 'Unity']
        },
        {
            id: '1',
            type: 'project',
            scope: 'study',
            from: '2023-02',
            title: { es: 'The Root', en: 'The Root' },
            short: 'The Root',
            org: { es: 'Global Game Jam', en: 'Global Game Jam' },
            desc: {
                es: 'Premio al juego con la mejor temática. Diseñador y artista durante 48 horas.',
                en: 'Award for the game with the best theme. Designer and artist over 48 hours.'
            },
            tags: ['Game Jam', 'Unity', 'Design']
        },
        {
            id: '2',
            type: 'project',
            scope: 'study',
            from: '2023-10',
            title: { es: 'The Endless Fishing Sheep', en: 'The Endless Fishing Sheep' },
            short: 'Endless Fishing Sheep',
            org: { es: 'JAM, Madrid in Game', en: 'JAM, Madrid in Game' },
            desc: {
                es: 'Diseño de mecánicas y flujo de juego, y programación de la interfaz.',
                en: 'Mechanics and game flow design, plus UI programming.'
            },
            tags: ['Game Jam', 'Unity', 'UI']
        },
        {
            id: '3',
            type: 'job',
            from: '2024-05',
            to: '2025-05',
            title: { es: 'QA Tester en dispositivos móviles (programa Talentum)', en: 'Mobile QA Tester (Talentum programme)' },
            short: 'QA · Telefónica',
            org: 'Telefónica',
            image: 'img/telefonica.jpg',
            imageFit: 'cover',
            desc: {
                es: '1 año ejecutando pruebas en las aplicaciones de televisión de pago de Telefónica: 8 meses manuales y 4 automáticas.',
                en: "1 year testing Telefónica's pay-TV applications: 8 months manual and 4 automated."
            },
            tags: { es: ['QA', 'Pruebas manuales', 'Pruebas automáticas'], en: ['QA', 'Manual testing', 'Test automation'] }
        },
        {
            id: '4',
            type: 'job',
            from: '2025-05',
            to: 'present',
            title: { es: 'Ingeniero de QA', en: 'QA Engineer' },
            short: 'QA · Hi-Iberia',
            org: 'Hi-Iberia',
            image: 'img/hi-iberia.jpg',
            imageBg: '#ffffff',
            desc: {
                es: 'Ejecución de pruebas automáticas en las aplicaciones de televisión de pago de Telefónica, continuando el trabajo iniciado en Talentum.',
                en: "Running automated tests on Telefónica's pay-TV applications, continuing the work started at Talentum."
            },
            tags: { es: ['QA', 'Pruebas automáticas'], en: ['QA', 'Test automation'] }
        },
        {
            id: '5',
            type: 'study',
            from: '2016-09',
            to: '2023-09',
            title: { es: 'Grado en Ingeniería Informática', en: "Bachelor's Degree in Computer Engineering" },
            short: { es: 'Grado Informática · UAM', en: 'BSc Computer Eng. · UAM' },
            org: 'Universidad Autónoma de Madrid',
            image: 'img/uam.jpg',
            imageBg: '#4b772a'
        },
        {
            id: '6',
            type: 'study',
            from: '2022-10',
            to: '2023-10',
            title: { es: 'Máster en Diseño y Desarrollo de Videojuegos', en: "Master's Degree in Video Game Design and Development" },
            short: { es: 'Máster Videojuegos · UCM', en: 'MSc Video Games · UCM' },
            org: 'Universidad Complutense de Madrid',
            image: 'img/ucm.jpg',
            imageBg: '#ffffff'
        }
    ]
};
