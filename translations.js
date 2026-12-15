/*
 * Traducciones al inglés.
 *
 * El texto en español vive en index.html (es la fuente de verdad); aquí solo está el inglés.
 * Cada clave coincide con un atributo data-i18n="clave" del HTML (o con un data-i18n-attr="atributo:clave").
 * Si falta una clave en inglés, se muestra el español.
 */
window.TRANSLATIONS = {
    en: {
        /* Cabecera, ajustes, meta */
        'meta.title': 'Portfolio: LFF, Game Designer',
        'meta.description': 'Portfolio of Luis Fernández Freire, Game Designer: work experience, video game projects and contact.',
        'nav.menu': 'Open menu',
        'nav.main': 'Main',
        'nav.experience': 'Experience & education',
        'nav.projects': 'Projects',
        'nav.contact': 'Contact',
        'nav.settings': 'Settings',
        'settings.language': 'Language',
        'settings.toLight': 'Switch to light mode',
        'settings.toDark': 'Switch to dark mode',

        /* Experiencia laboral / cronograma */
        'tl.title': 'Experience & education',
        'tl.intro': 'My education and career over time. Select any item to see the details.',
        'tl.split': 'Separate jobs and education',
        'tl.merge': 'Merge onto the timeline',
        'tl.nav': 'Browse the years',
        'tl.band': 'View this 4-year window',
        'tl.prev': 'Previous years',
        'tl.next': 'Next years',
        'tl.close': 'Close',
        'tl.full': 'View full timeline',
        'tl.window': 'Back to the current window',
        'tl.yb.projects': 'Projects',
        'tl.yb.project1': 'Project',
        'tl.group.job': 'Work',
        'tl.group.study': 'Education',
        'tl.projects': 'projects',
        'tl.project1': 'project',
        'tl.jobs': 'jobs or studies',
        'tl.earlier': 'in earlier years (select to view them)',
        'tl.later': 'in later years (select to view them)',
        'tl.today': 'Today',
        'tl.present': 'Present',
        'tl.example': 'Example',
        'tl.legend.exp': 'Experience',
        'tl.legend.edu': 'Education',
        'tl.legend.job': 'Previous job',
        'tl.legend.project': 'Project',
        'tl.legend.projectWork': 'Work project',
        'tl.legend.current': 'Current job',
        'tl.legend.study': 'Academic studies',
        /* Letra inicial de las etiquetas del cronograma */
        /* El contenido de las tarjetas (puestos, proyectos) vive en timeline-data.js, con ES y EN. */

        /* Resumen en texto bajo el cronograma (mantener sincronizado con timeline-data.js) */
        'cv.title': 'At a glance',
        'cv.experience': 'Experience',
        'cv.education': 'Education',
        'cv.projects': 'Selected projects',
        'cv.hi.role': 'QA Engineer',
        'cv.hi.desc': "Running automated tests on Telefónica's pay-TV applications, continuing the work started at Talentum.",
        'cv.tal.role': 'Mobile QA Tester (Talentum programme)',
        'cv.tal.desc': "1 year testing Telefónica's pay-TV applications: 8 months manual and 4 automated.",
        'cv.tag.manual': 'Manual testing',
        'cv.tag.auto': 'Test automation',
        'cv.ucm.title': "Master's Degree in Video Game Design and Development",
        'cv.uam.title': "Bachelor's Degree in Computer Engineering",
        'cv.dhm.desc': 'Professional project (Python, Jenkins): a module to generate the builds of the Movistar TV applications automatically; UI/UX design, programming and QA using AI.',
        'cv.gr.desc': "Master's final project (UE 4.27, beat 'em up): enemy and level design, and lead of the Design department in a team of 35 people.",
        'cv.root.desc': 'Global Game Jam 2023 (Unity): award for the game with the best theme. Design and art in 48 hours.',
        'cv.efs.desc': 'Madrid in Game JAM, October 2023 (Unity): mechanics and game flow design, plus UI programming.',
        'cv.lod.desc': 'UAM, 2021 (Unity, metroidvania): GDD, level design, art and animation. My first video game.',

        /* Proyectos */
        'proj.title': 'Projects',
        'proj.scope': 'Scope',
        'proj.pro': 'Professional',
        'proj.edu': 'Education',
        'proj.tech': 'Technology',
        'proj.games': 'Video games',
        'proj.empty': 'No projects in this category yet.',
        'proj.prev': 'Previous project',
        'proj.next': 'Next project',
        'proj.of': 'of',
        'proj.clip': 'Clip',
        'proj.noMedia': 'Images coming soon',
        'proj.count1': 'project',
        'proj.countN': 'projects',
        'proj.kindUp': 'Switch subtype (turn clockwise)',
        'proj.kindDown': 'Switch subtype (turn anticlockwise)',
        'proj.toText': 'Read description',
        'proj.toTop': 'Back to top',
        'proj.kindSwap': 'Switch between Technology and Video games',
        'p.dhm.sub': 'Python | Developed with Claude Code',
        'p.dhm.intro': 'Development, in <strong class="hl">1 month</strong>, of a module to <strong class="hl">generate builds in a simpler, automated and more intuitive way</strong> for the Movistar TV applications across different regions and devices, using <strong class="hl">Jenkins</strong>. Main roles:<span class="li"><strong class="hl">UI/UX designer</strong>.</span><span class="li"><strong class="hl">Programmer and QA using AI</strong>.</span>',
        'p.dhm.more': 'This module came about because of how much time it took to generate a build and install it on the test devices.<br /><br />Throughout the day, builds were generated in Jenkins by filling in a form by hand: most of the time it was a repetitive, tedious task, with a risk of making mistakes when entering the data.<br /><br />On my own initiative, I added this feature to an internal tool my team lead had developed to install builds remotely on devices from files that were uploaded manually.',
        'project.more': 'Read more',
        'project.less': 'Hide',
        'project.download': 'Download',
        'project.videolead': 'The following video shows the gameplay of the game:',

        /* Gloom Reaper */
        'p.gr.sub': "Developed in UE 4.27 | Beat 'em up | Master's Final Project",
        'p.gr.intro': '<strong class="hl">8 months</strong> developing this project with a team of <strong class="hl">35 people</strong>. Main roles:<span class="li"><strong class="hl">Enemy design</strong>: the 2 enemies in the game, along with their parameter tuning.</span><span class="li"><strong class="hl">Level design</strong>.</span><span class="li">Player parameter tuning.</span><span class="li"><strong class="hl">QA duties</strong>, taking part in several playtests to gather information and improve the game.</span>',
        'p.gr.more': 'As mentioned, it was made in collaboration with people from different departments, 6 to be precise: Design, Programming, Production, Marketing, Art and Audio.<br /><br />However, despite how many of us there were, the participation, the cooperation and the number of people actually involved came down to just a few. Because of this, and given the direction the development was taking, we had to establish leadership roles in each department. In the case of Design, I had to take on that responsibility.<br /><br />Thanks to this measure, to the reprioritisation of tasks and to the coordination with the Programming lead, Marco Expósito Pérez, we were able to deliver and finish the game.<br /><br />As a designer I designed the behaviour and functionality of several enemies; the final version of the game has only 2. In addition, because of the circumstances, the enemies went through various changes compared with what was originally planned, driven more by the need to adapt to the difficulties that came up than by the design itself (e.g. we had to remove the weak points of the worm enemy because of modelling and animation problems).<br /><br />I also designed the levels for most of what is in the final version. Together with Marco Expósito, I coordinated with him on polishing and designing the combat zones.<br /><br />Another relevant thing I did was to structure the work of the Design and Art departments in UE: to work on the same area of a level without overlapping, we had to split the areas and subdivide them into a design part and an art part; later, once validated, they were loaded into a single scene that made up the level. I also had to make sure that whatever was implemented on the art side never interfered with the Design scenes.<br /><br />Finally, it is worth mentioning that I took part in several playtests, gathering information to fix the various mistakes we had made or had not taken into account, as well as doing QA on the game, providing visual material of the error or bug I found along with its corresponding report, following the procedure we had in place.',

        /* The Root */
        'p.root.sub': 'Developed in Unity 2021.3.18f1 | Arcade, Puzzle | Global Game Jam: 2023',
        'p.root.intro': 'In 48 hours I developed this project for the GG JAM together with 6 other people. My role during that whole time was <strong class="hl">designer and artist</strong>.',
        'p.root.more': 'The team consisted of 4 programmers, 2 musicians who supported us remotely by providing sound effects and music, and one designer (yours truly).<br /><br />At the end of the event we won the <strong class="hl">award for the game with the best theme</strong> of the JAM at the Complutense University of Madrid, where we took part. <strong class="hl">The theme was <i>"roots"</i></strong>; many focused on topics related to vegetation, whereas we decided to take a risk with something bolder and relate it to the root folder or directory of computers.<br /><br />In this project I worked with my teammates to implement the game design, mainly with the programming team lead, Marco Expósito. Once the mechanics and the game flow were established, I focused on the art side because the team had no artists, creating the scene backgrounds as well as several icons to show the state of the server and the files.<br /><br />The experience we wanted to give the player was that of using an old computer, trying to evoke a time close to the end of the 20th century.',

        /* The Endless Fishing Sheep */
        'p.efs.sub': 'Developed in Unity 2021.3.18f1 | Arcade, Survival | JAM, Madrid in Game: October 2023',
        'p.efs.intro': 'Worked with 5 teammates to develop a video game in <strong class="hl">48 hours</strong> during a Madrid in Game JAM. Main roles:<span class="li"><strong class="hl">Designer</strong>.</span><span class="li"><strong class="hl">UI programmer</strong>.</span>',
        'p.efs.more': 'On this project I teamed up with 2 programmers, 2 artists and 1 musician who supported us by providing music.<br /><br /><strong class="hl">Our theme was Tetris and, on top of that, the team wanted the game to revolve around fishing.</strong> Based on these requirements, I proposed to the team a game similar to the undersea treasure-hunting minigame in <a href="https://youtu.be/C2UqUImgTiA?t=1278"><strong class="hl">The Legend of Zelda: Phantom Hourglass</strong></a>.<br /><br />From there I looked at the references for both themes and, together with my team, defined the different mechanics we had to implement. Thanks to Diego Giménez, who also acted as producer, we set several milestones throughout the game\'s development so that we would reach, at the very least, the minimum requirements. <strong class="hl">The end result was not just meeting those minimum requirements, but almost everything we had set out to do.</strong><br /><br /><strong class="hl">My contribution to the team was quite broad:</strong> I worked closely with every member of the team, whether on the programming side with Miguel Ángel Torrijos (the programming lead), building the interface, the menus and the background scrolling during the game while he took care of the rest, or with the art team on the colour language, or with the audio programmer on the game\'s sound feedback.<br /><br /><strong class="hl">On the design side</strong> I set the mechanics, the game flow, sizes and proportions, etc. <strong class="hl">One of the most important design contributions I made, in my opinion, was introducing horizontal events</strong>: Tetris is a vertical game, which means a large part of the screen is wasted as playable area; by adding enemies that appeared from the horizontal edges, those areas became warning zones that informed the player. They were later also used to show the player the game controls and gave horizontal gameplay while keeping the foundations of Tetris.',

        /* Lineage of Deities */
        'p.lod.sub': 'Developed in Unity | Metroidvania | UAM, video game course 2021',
        'p.lod.intro': 'For 4 months I worked on this project with a classmate in a course of my degree, which was <strong class="hl">my first encounter with the world of video game development.</strong><br /><br />I played several roles, but mainly <strong class="hl">I was GDD writer, level designer, artist and animator.</strong>',
        'p.lod.more': 'The game consisted of clearing a dungeon in the style of The Legend of Zelda, mixed with the gameplay of the old Castlevania games.<br /><br />The dungeon was divided into 3 parts: first, obtaining the dungeon\'s key item; second, obtaining the key that gave access to the final area; and last, defeating the dungeon\'s boss.<br /><br />However, the goals we set for what was our first game were very ambitious. In the end we had to make severe cuts to deliver an alpha version of the game.<br /><br />As a designer I designed the dungeon from start to finish, although its implementation never came to fruition. As an artist I made several sprites such as the pillars, bookshelves, cobwebs, banners, ceiling chandeliers, the heart and the mana bar. As an animator I took care of the animations of the protagonist, as well as those of the goblin at the beginning of the game, the collectible items and the bonfire.',

        /* Contacto */
        'contact.title': 'Contact',
        'contact.email': 'Email',
        'contact.close': 'Close'
    }
};
