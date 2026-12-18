// Builds index.html (English) and es/index.html (Spanish) from the content below.
// Run: node build.mjs
// Every figure on the page comes from job-bot/antecedentes/hechos-verificados.md. Change it there first.
import { writeFileSync, mkdirSync } from 'node:fs';

const L = (en, es) => ({ en, es });

const ui = {
  title: L('Juan Pablo Casado, AI product builder', 'Juan Pablo Casado, AI product builder'),
  desc: L(
    'I build AI products end to end and measure them before I trust them: Travel Smarter, an evidence-bound SEO agent, a factory order platform with vision, an audited chatbot platform, and more.',
    'Construyo productos con IA de principio a fin y los mido antes de fiarme de ellos: Travel Smarter, un agente SEO que solo recomienda con pruebas, una plataforma de pedidos de fábrica con visión artificial y más.'
  ),
  h1: L('I build AI products end to end, and I measure them before I trust them.', 'Construyo productos con IA de principio a fin, y los mido antes de fiarme de ellos.'),
  intro: L(
    'I am the CTO and founding engineer of Travel Smarter and I build AI products for clients in the UK, Dubai and Chile. I work across product, engineering and applied AI: I decide what to build, build it, put it in front of users and check that it works. Based in Sevilla, working remotely since 2018.',
    'Soy CTO e ingeniero fundador de Travel Smarter y construyo productos con IA para clientes del Reino Unido, Dubái y Chile. Trabajo entre producto, ingeniería e IA aplicada: decido qué construir, lo construyo, lo pongo delante de usuarios y compruebo que funciona. Vivo en Sevilla y trabajo en remoto desde 2018.'
  ),
  nav: { email: L('Email', 'Correo'), cv: L('CV', 'CV'), other: L('Español', 'English') },
  labels: {
    problem: L('The problem', 'El problema'),
    built: L('What I built', 'Qué construí'),
    decision: L('A decision that mattered', 'Una decisión que importó'),
    result: L('Result', 'Resultado'),
    stack: L('Stack', 'Tecnologías'),
    work: L('Selected work', 'Proyectos'),
    contact: L('Contact', 'Contacto'),
  },
  expTitle: L('Experiment', 'Experimento'),
  how: {
    title: L('How I work', 'Cómo trabajo'),
    cols: [
      [L('AI agents as a team, with gates', 'Agentes de IA como equipo, con controles'),
       L('I run several AI coding agents in parallel, each in its own isolated copy of the code, and I release only a candidate that was validated at its exact revision. My own time goes to what they cannot judge: what to build and what is safe to ship.',
         'Dirijo varios agentes de código en paralelo, cada uno en su propia copia aislada del código, y solo publico una versión que se ha validado en su revisión exacta. Mi tiempo va a lo que ellos no pueden juzgar: qué construir y qué es seguro publicar.')],
      [L('Measure before trusting', 'Medir antes de fiarse'),
       L('Evaluation harnesses for AI features, a battery of test personas for the advisor, and a real £1 payment check in production that charges, verifies access and refunds. A passing test has to mean the thing works for a user.',
         'Baterías de evaluación para las funciones con IA, perfiles de prueba para el asesor y un cobro real de 1 £ en producción que cobra, verifica el acceso y reembolsa. Una prueba en verde tiene que significar que funciona para un usuario.')],
      [L('The business behind the code', 'El negocio detrás del código'),
       L('Years in marketing engineering taught me acquisition, conversion and attribution. I build features with the funnel and the operator in mind, and I say so when the right answer is less AI.',
         'Años en ingeniería de marketing me enseñaron captación, conversión y atribución. Construyo pensando en el embudo y en quien opera el sistema, y lo digo cuando la respuesta correcta es menos IA.')],
    ],
  },
  bg: {
    title: L('Background', 'Trayectoria'),
    rows: [
      [L('2025 to now', '2025 a hoy'), L('<b>Travel Smarter</b>, CTO and founding engineer. Sevilla.', '<b>Travel Smarter</b>, CTO e ingeniero fundador. Sevilla.')],
      [L('2021 to now', '2021 a hoy'), L('<b>Freelance software and AI engineer</b> for clients in the UK, EU, Dubai and Chile.', '<b>Ingeniero de software e IA independiente</b> para clientes del Reino Unido, la UE, Dubái y Chile.')],
      [L('2021 to 2023', '2021 a 2023'), L("<b>Master's in Digital Humanities</b>, University of Bologna.", '<b>Máster en Humanidades Digitales</b>, Universidad de Bolonia.')],
      [L('2017 to 2021', '2017 a 2021'), L('<b>Content and SEO/SEM manager</b>, I2B Technologies, Santiago. Coordinated a six-person digital team.', '<b>Responsable de contenidos y SEO/SEM</b>, I2B Technologies, Santiago. Coordiné un equipo digital de seis personas.')],
      [L('2009 to 2015', '2009 a 2015'), L('<b>Journalism and Hispanic Literature</b>, Pontificia Universidad Católica de Chile.', '<b>Periodismo y Literatura Hispánica</b>, Pontificia Universidad Católica de Chile.')],
    ],
  },
  footer: {
    h: L('Building something with AI? Let us talk.', '¿Construyes algo con IA? Hablemos.'),
    cv: L('Download CV', 'Descargar CV'),
    small: L('Spanish, English and Italian. EU citizen.', 'Español, inglés e italiano. Ciudadano de la UE.'),
  },
};

// ---------- diagrams (inline SVG, themed by the page CSS) ----------
const box = (x, y, w, h, t, sub) =>
  `<rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text x="${x + w / 2}" y="${y + (sub ? h / 2 - 2 : h / 2 + 5)}" text-anchor="middle">${t}</text>` +
  (sub ? `<text class="muted" x="${x + w / 2}" y="${y + h / 2 + 17}" text-anchor="middle" font-size="12">${sub}</text>` : '');
const core = (x, y, w, h, lines) =>
  `<rect class="core" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>` +
  lines.map((t, i) => `<text class="core-t" x="${x + w / 2}" y="${y + h / 2 - (lines.length - 1) * 10 + i * 20 + 5}" text-anchor="middle" font-size="${i === 0 ? 16 : 13}">${t}</text>`).join('');
const svg = (vb, body) => `<svg viewBox="${vb}" aria-hidden="true"><g font-size="14">${body}</g></svg>`;

const diagrams = {
  seo: (g) => svg('0 0 560 300',
    box(10, 40, 170, 56, 'Search Console', g('observed queries', 'consultas observadas')) +
    box(10, 200, 170, 56, g('Site content', 'Contenido del sitio'), g('pages and offer', 'páginas y oferta')) +
    `<path class="line" d="M180 68 C 215 68, 215 148, 240 148 M180 228 C 215 228, 215 148, 240 148"/>` +
    core(240, 98, 140, 100, [g('AI adviser', 'Asesor con IA'), g('evidence IDs only', 'solo IDs de evidencia')]) +
    `<path class="line" d="M380 148 C 392 148, 392 78, 402 78 M380 148 C 392 148, 392 222, 402 222"/>` +
    box(402, 44, 154, 68, g('Up to 5 actions', 'Hasta 5 acciones'), g('each with its source', 'cada una con su fuente')) +
    box(402, 188, 154, 68, g('Or an empty list', 'O una lista vacía'), g('when evidence is missing', 'si faltan pruebas'))),
  mp: (g) => svg('0 0 560 360',
    ['Amazon', 'eBay', 'Shopify', 'Temu'].map((t, i) => box(10, 30 + i * 80, 130, 50, t)).join('') +
    `<path class="line" d="M140 55 C 180 55, 180 175, 210 175 M140 135 C 180 135, 180 175, 210 175 M140 215 C 180 215, 180 175, 210 175 M140 295 C 180 295, 180 175, 210 175"/>` +
    core(210, 95, 160, 160, ['Master Processor', g('SKU matching', 'Cruce de SKU'), g('Factory rules', 'Reglas de fábrica'), g('One process, 4 channels', 'Un proceso, 4 canales')]) +
    `<path class="line" d="M370 175 C 400 175, 400 55, 412 55 M370 175 C 400 175, 400 135, 412 135 M370 175 C 400 175, 400 215, 412 215 M370 175 C 400 175, 400 295, 412 295"/>` +
    [g('Production files', 'Archivos de fábrica'), g('Barcodes', 'Códigos de barras'), g('Tracking', 'Seguimiento'), g('Label matcher', 'Emparejador')].map((t, i) => box(412, 30 + i * 80, 144, 50, t)).join('')),
  labels: (g) => {
    const bar = (y, label, value, w, cls) =>
      `<text x="0" y="${y + 17}" font-size="13">${label}</text><rect class="${cls}" x="200" y="${y}" width="${w}" height="24" rx="4"/><text x="${208 + w}" y="${y + 17}" font-size="13">${value}</text>`;
    return svg('0 0 560 132',
      bar(8, g('Cheaper hybrid OCR', 'OCR híbrido, más barato'), g('35 of 76', '35 de 76'), 115, 'bar-muted') +
      bar(52, g('Vision model', 'Modelo de visión'), g('52 of 76', '52 de 76'), 171, 'bar-muted') +
      bar(96, g('Vision, in daily use today', 'Visión, en uso diario hoy'), '100%', 250, 'core'));
  },
  i2b: (g) => svg('0 0 560 300',
    box(10, 112, 150, 76, g('Old site', 'Web antigua'), g('legacy URLs', 'URL antiguas')) +
    `<path class="line" d="M160 150 C 185 150, 185 60, 205 60 M160 150 L 205 150 M160 150 C 185 150, 185 240, 205 240"/>` +
    box(205, 30, 160, 60, g('Article recovered', 'Artículo recuperado'), g('same URL keeps working', 'la misma URL sigue viva')) +
    box(205, 120, 160, 60, g('Redirect', 'Redirección'), g('to the closest page', 'a la página más afín')) +
    box(205, 210, 160, 60, g('No copy left', 'Sin copia'), g('gap written down', 'hueco documentado')) +
    `<path class="line" d="M365 60 C 390 60, 390 150, 405 150 M365 150 L 405 150 M365 240 C 390 240, 390 150, 405 150"/>` +
    core(405, 100, 145, 100, [g('New site', 'Web nueva'), 'Astro + NestJS', g('routes checked', 'rutas comprobadas')])),
  jur: (g) => svg('0 0 560 150',
    box(10, 45, 110, 60, g('Question', 'Pregunta')) +
    `<path class="line" d="M120 75 L 145 75"/>` +
    box(145, 45, 125, 60, g('Retrieve', 'Recuperar'), g('up to 8 articles', 'hasta 8 artículos')) +
    `<path class="line" d="M270 75 L 295 75"/>` +
    box(295, 45, 115, 60, g('Draft', 'Borrador'), g('with citations', 'con citas')) +
    `<path class="line" d="M410 75 L 430 75"/>` +
    core(430, 35, 120, 80, [g('Server check', 'Control'), g('citation in the', 'cita dentro de lo'), g('retrieved set?', 'recuperado')])),
};

// ---------- projects ----------
const projects = [
  {
    id: 'travel-smarter', name: 'Travel Smarter',
    tag: L('A live product with paying subscribers, and an AI advisor I rebuilt without the model', 'Un producto en vivo con suscriptores de pago, y un asesor de IA que rehíce sin el modelo'),
    role: L('CTO and founding engineer, 2025 to now', 'CTO e ingeniero fundador, de 2025 a hoy'),
    problem: L(
      'Frequent flyers lose status and points because airline loyalty rules are scattered and hard to read. Travel Smarter tracks status and points, compares programmes and calculates what each flight earns.',
      'Los viajeros frecuentes pierden estatus y puntos porque las reglas de los programas de fidelización están dispersas y son difíciles de leer. Travel Smarter sigue el estatus y los puntos, compara programas y calcula lo que acredita cada vuelo.'),
    built: [
      L('Nearly the entire product: I wrote 94% of the frontend and backend code that is in production.', 'Casi todo el producto: escribí el 94 % del código de la web y la API que está en producción.'),
      L('Loyalty calculations, flight search, Stripe subscriptions and the Smart Advisor.', 'Los cálculos de fidelización, la búsqueda de vuelos, las suscripciones con Stripe y el Smart Advisor.'),
      L('Split the Next.js monolith into a web app and a NestJS API in 40 days, with 179 of 179 API contracts verified before switching traffic.', 'Separé el monolito Next.js en una web y una API NestJS en 40 días, con 179 de 179 contratos de API verificados antes de cambiar el tráfico.'),
      L('An enterprise API in beta, designed for many customers: three layers (company, integration, key), six scopes combined by intersection, viewer and admin roles, row-level security in the database and revocation on the next request.', 'Una API para empresas en beta, diseñada para muchos clientes: tres capas (empresa, integración y clave), seis permisos que se combinan por intersección, roles de lectura y de administración, seguridad por fila en la base de datos y revocación en la siguiente llamada.'),
      L('An iOS beta on TestFlight, built in React Native.', 'Una beta de iOS en TestFlight, hecha en React Native.'),
    ],
    decision: L(
      'The first Smart Advisor was an LLM agent with 16 read-only tools, 11 guards and a grounding check, and I took its evaluation harness from 8/15 to 15/15. In production that was not enough. Some answers were still only partly correct, slow turns retried until they timed out, quality varied in ways that were hard to debug, and it did not move any KPI. So I rebuilt the advisor as a guided flow with no model call at runtime: every figure comes from the member\'s own data and the programme rules, and a recommendation only appears when the data supports it.',
      'El primer Smart Advisor era un agente con LLM: 16 herramientas de solo lectura, 11 controles y una comprobación de evidencia, y llevé su batería de evaluación de 8/15 a 15/15. En producción no bastó. Algunas respuestas seguían siendo correctas solo en parte, los turnos lentos reintentaban hasta agotar el tiempo, la calidad variaba de formas difíciles de depurar y no movió ningún KPI. Así que rehíce el asesor como un recorrido guiado sin llamada al modelo: cada cifra sale de los datos del socio y de las reglas del programa, y una recomendación solo aparece cuando los datos la respaldan.'),
    result: [
      L('145 paying subscribers on a $99 annual plan and nearly 2,000 registered users.', '145 suscriptores de pago en un plan anual de 99 $ y cerca de 2.000 usuarios registrados.'),
      L('The guided advisor passes a battery of 46 test personas and 607,771 states with zero findings.', 'El asesor guiado supera una batería de 46 perfiles de prueba y 607.771 estados sin ningún hallazgo.'),
      L('Early signal after the change: bounce rate down 20% and sessions 30 seconds longer. Not an A/B test.', 'Señal temprana tras el cambio: el rebote baja un 20 % y las sesiones duran 30 segundos más. No es un test A/B.'),
      L('Selected for Plug and Play Travel and Hospitality, Batch 22.', 'Seleccionada para Plug and Play Travel and Hospitality, Batch 22.'),
    ],
    stack: ['Next.js', 'TypeScript', 'NestJS', 'Supabase', 'Stripe', 'React Native', 'Vercel', 'Railway'],
    link: ['https://travel-smarter.com', L('Visit travel-smarter.com', 'Ver travel-smarter.com')],
    figs: [
      { img: 'advisor-v1.jpg', w: 1000, h: 1250, alt: L('Diagram of the first Smart Advisor: scope filter, model router, tool-calling agent, deterministic guards, grounding check and streamed response, with evaluation alongside.', 'Diagrama del primer Smart Advisor: filtro de alcance, selección de modelo, agente con herramientas, controles deterministas, comprobación de evidencia y respuesta en streaming, con evaluación en paralelo.'), cap: L('Version 1: an LLM agent kept honest by tools, guards and a grounding check.', 'Versión 1: un agente con LLM contenido por herramientas, controles y una comprobación de evidencia.') },
      { img: 'advisor-v2.jpg', w: 1000, h: 1250, alt: L('The guided Smart Advisor: a status forecast built from the member\'s own data, with recommendations that only appear when the data supports them.', 'El Smart Advisor guiado: una previsión de estatus hecha con los datos del socio, con recomendaciones que solo aparecen cuando los datos las respaldan.'), cap: L('Version 2: no model at runtime. Each message is a template filled with verified numbers.', 'Versión 2: sin modelo en ejecución. Cada mensaje es una plantilla con cifras verificadas.') },
    ],
  },
  {
    id: 'rag-prototype', name: L('Publisher RAG prototype', 'Prototipo RAG sobre artículos'),
    tag: L('A RAG where "almost right" counts as wrong, built evaluation first', 'Un RAG donde "casi bien" cuenta como mal, construido empezando por la evaluación'),
    role: L('Travel Smarter, internal prototype, December 2026', 'Travel Smarter, prototipo interno, diciembre de 2026'),
    problem: L(
      'An assistant that answers loyalty-points questions using only one specialist publisher\'s articles, and cites every article it uses. In this field an almost-right answer is a wrong answer: a welcome bonus changed last month, status rules change in April, and there are five near-identical articles from different years.',
      'Un asistente que responde preguntas sobre puntos y programas de fidelización usando solo los artículos de un medio especializado, y cita cada artículo que usa. Aquí una respuesta casi correcta es una respuesta incorrecta: un bono de bienvenida cambió el mes pasado, las reglas de estatus cambian en abril y hay cinco artículos casi idénticos de años distintos.'),
    built: [
      L('Hybrid retrieval (semantic plus keyword search) over tens of thousands of articles, with no dedicated vector database: a well-used SQLite index.', 'Búsqueda híbrida (semántica y por palabras clave) sobre decenas de miles de artículos, sin base de datos vectorial dedicada: un índice SQLite bien aprovechado.'),
      L('A short "what makes this article different" note per article, so the assistant can tell near-duplicates apart and cite the right one.', 'Una nota breve por artículo sobre "qué lo diferencia", para que el asistente distinga artículos casi idénticos y cite el correcto.'),
      L('Routing in code: when a question matches a fact already verified, a small model answers it in one step; the large model only handles questions that need reading and reasoning.', 'Enrutado en código: si la pregunta coincide con un dato ya verificado, un modelo pequeño responde en un paso; el modelo grande solo atiende preguntas que requieren leer y razonar.'),
      L('A grounding check in code: every sentence with a figure or a link must appear in the retrieved evidence, or it is held back. Every fact carries its date, and the answer says how old its source is.', 'Una verificación en código: cada frase con una cifra o un enlace debe aparecer en la evidencia recuperada, o no se muestra. Cada dato lleva su fecha y la respuesta dice qué antigüedad tiene su fuente.'),
    ],
    decision: L(
      'I wrote the questions before the system. Before tuning anything, I built 182 evaluation questions, many of them deliberate traps: outdated versions of an offer, near-duplicate articles and questions the publisher simply does not cover, plus a held-out set that development never sees. Every later decision came from that set, not from gut feeling. The most valuable thing I built was not the chat, it was the evaluation set: it lets me change any piece and know whether things got better or worse.',
      'Escribí las preguntas antes que el sistema. Antes de ajustar nada, construí 182 preguntas de evaluación, muchas de ellas trampas deliberadas: versiones antiguas de una oferta, artículos casi idénticos y preguntas que el medio simplemente no cubre, además de un conjunto reservado que el desarrollo nunca ve. Cada decisión posterior salió de ese conjunto, no de la intuición. Lo más valioso que construí no fue el chat, fue el conjunto de evaluación: me permite cambiar cualquier pieza y saber si mejoró o empeoró.'),
    result: [
      L('145 of 150 answerable test questions answered correctly across five test sets.', '145 de 150 preguntas de prueba con respuesta contestadas correctamente en cinco conjuntos de prueba.'),
      L('Answers with an unsupported claim fell from 13 in 30 to 1 in 30 after the code check.', 'Las respuestas con una afirmación sin respaldo bajaron de 13 de 30 a 1 de 30 tras la verificación en código.'),
      L('Chance that the right article is in the top three went from 51% to 66% with hybrid search.', 'La probabilidad de que el artículo correcto esté entre los tres primeros pasó del 51% al 66% con la búsqueda híbrida.'),
      L('Fact questions show their first words in about four seconds at the median. Multi-article questions are slower and are the next thing to improve.', 'Las preguntas de datos muestran sus primeras palabras en unos cuatro segundos de mediana. Las que necesitan varios artículos tardan más y son lo siguiente a mejorar.'),
      L('Internal prototype, not in production.', 'Prototipo interno, no está en producción.'),
    ],
    stack: ['Python', 'SQLite', 'Hybrid search', 'LLM APIs', 'Evals'],
    figs: [{ img: 'rag-prototype.jpg', w: 1000, h: 1250, alt: L('Lessons from a RAG prototype: 182 evaluation questions, recall at three from 51% to 66%, unsupported claims from 13 to 1 in 30, and 145 of 150 answerable questions correct.', 'Lecciones de un prototipo RAG: 182 preguntas de evaluación, recall a tres del 51% al 66%, afirmaciones sin respaldo de 13 a 1 de 30, y 145 de 150 preguntas con respuesta correctas.') }],
  },
  {
    id: 'seo-agent', name: L('SEO agent', 'Agente SEO'),
    tag: L('An AI adviser that is allowed to return nothing', 'Un asesor con IA al que se le permite no responder'),
    role: L('Product engineer for I2B Technologies, Chile', 'Ingeniero de producto para I2B Technologies, Chile'),
    problem: L(
      'AI tools for SEO tend to invent keywords and traffic numbers. A marketing team needs to know which search opportunities are real, and whether the changes it made actually reached the site.',
      'Las herramientas de IA para SEO tienden a inventar palabras clave y cifras de tráfico. Un equipo de marketing necesita saber qué oportunidades de búsqueda son reales y si los cambios que hizo llegaron de verdad al sitio.'),
    built: [
      L('A console that works with any site, WordPress or managed in Git. In weekly use for two brands of a gas distributor in Colombia, and on I2B\'s own website.', 'Una consola que funciona con cualquier sitio, en WordPress o gestionado en Git. En uso semanal para dos marcas de un distribuidor de gas en Colombia, y en la propia web de I2B.'),
      L('Recommendations tied to observed Search Console queries, with the metrics copied from the source.', 'Recomendaciones atadas a consultas observadas en Search Console, con las métricas copiadas del origen.'),
      L('Editing in WordPress staging with checks on the public pages, and a pull request workflow for sites managed in Git.', 'Edición en un WordPress de pruebas con comprobación en las páginas públicas, y un flujo de pull requests para sitios gestionados en Git.'),
      L('A user guide and seven video tutorials, so the team could run it without me.', 'Un manual y siete tutoriales en vídeo, para que el equipo lo usara sin mí.'),
    ],
    decision: L(
      'I designed the adviser so it can return an empty list. The model may only pick from evidence the backend hands it, by ID: up to five recommendations from 25 observed candidates, and the backend rejects any reference it did not issue. New keyword ideas are shown apart, as hypotheses to validate. A team stops trusting a tool the first time it finds an invented number, so abstaining had to be a feature.',
      'Diseñé el asesor para que pueda devolver una lista vacía. El modelo solo puede elegir entre la evidencia que le entrega el backend, por identificador: hasta cinco recomendaciones de 25 candidatos observados, y el backend rechaza cualquier referencia que no haya emitido. Las ideas nuevas de palabras clave se muestran aparte, como hipótesis por validar. Un equipo deja de fiarse de una herramienta la primera vez que encuentra una cifra inventada, así que abstenerse tenía que ser una función.'),
    result: [
      L('On five articles the team updated, impressions went from 848 to 2,994 and clicks from 6 to 27 across two 14-day windows.', 'En cinco artículos que el equipo actualizó, las impresiones pasaron de 848 a 2.994 y los clics de 6 a 27 entre dos ventanas de 14 días.'),
      L('Optimised content pages rose 124% to 164% in clicks, 28 days against the previous 28.', 'Las páginas de contenido optimizadas subieron entre un 124 % y un 164 % en clics, 28 días frente a los 28 anteriores.'),
      L('The sample is small and other changes ran at the same time, so I report it as a direction, not as proof.', 'La muestra es pequeña y hubo otros cambios a la vez, así que lo presento como una dirección, no como una prueba.'),
    ],
    stack: ['FastAPI', 'React', 'PostgreSQL', 'Docker', 'Google Cloud Run', 'WordPress', 'Search Console'],
    figs: [{ img: 'seo-console.jpg', w: 1400, h: 546, alt: L('The SEO agent console: an AI-assisted maintenance screen with automatic diagnosis, a WordPress check and a site security review. Client name removed.', 'La consola del agente SEO: una pantalla de mantenimiento asistido por IA con diagnóstico automático, revisión de WordPress y revisión de seguridad. Nombre del cliente retirado.'), cap: L('The console, themed for one client brand. Corrections are prepared for review and are never published on their own.', 'La consola, con el tema de la marca de un cliente. Las correcciones se preparan para revisión y nunca se publican solas.') },
      { diagram: 'seo', alt: L('Diagram: observed Search Console queries and the site content are the only evidence the AI adviser can use. It returns up to five actions, each with its source, or an empty list when evidence is missing.', 'Diagrama: las consultas observadas en Search Console y el contenido del sitio son la única evidencia que puede usar el asesor. Devuelve hasta cinco acciones, cada una con su fuente, o una lista vacía si faltan pruebas.') }],
  },
  {
    id: 'master-processor', name: 'Master Processor',
    tag: L('Four sales channels, one factory process, and vision on the packing floor', 'Cuatro canales de venta, un proceso de fábrica y visión artificial en el empaquetado'),
    role: L('Architect and engineer for Scotspeed, UK', 'Arquitecto e ingeniero para Scotspeed, Reino Unido'),
    problem: L(
      'A car mat manufacturer sells made-to-order mats on Amazon, eBay, Shopify and Temu. Every order has to become the right carpet, trim, clips and embroidery on the factory floor, and the packing team has to find the right shipping label for each finished mat.',
      'Un fabricante de alfombrillas vende a medida en Amazon, eBay, Shopify y Temu. Cada pedido tiene que convertirse en la moqueta, el ribete, los clips y el bordado correctos en la fábrica, y el equipo de empaquetado tiene que encontrar la etiqueta de envío de cada alfombrilla terminada.'),
    built: [
      L('One platform that pulls orders from the four channels and turns them into production files, barcodes and tracking uploads.', 'Una plataforma que recoge los pedidos de los cuatro canales y los convierte en archivos de fábrica, códigos de barras y subidas de seguimiento.'),
      L('SKU matching against a reference of 97,510 Amazon SKUs, with separate rules for each channel.', 'Cruce de SKU contra una referencia de 97.510 SKU de Amazon, con reglas propias para cada canal.'),
      L('A label matcher: it reads the courier labels with a vision model, links each one to its order and prints it when a worker scans the barcode.', 'Un emparejador de etiquetas: lee las etiquetas del transportista con un modelo de visión, enlaza cada una con su pedido y la imprime cuando un operario escanea el código de barras.'),
      L('Safeguards for bulk catalogue updates, after a routine script reported success while damaging listings.', 'Salvaguardas para las actualizaciones masivas del catálogo, después de que un script rutinario informara de éxito mientras dañaba anuncios.'),
    ],
    decision: L(
      'To cut cost, I tried a hybrid that read labels with local OCR first. On a real courier batch it matched 35 of 76 orders, against 52 of 76 with the vision model. Every unmatched label is a worker searching by hand, which costs more than the model call, so I made vision the default again and worked on the misses from there.',
      'Para bajar el coste probé un híbrido que leía primero las etiquetas con OCR local. En una tanda real del transportista emparejó 35 de 76 pedidos, frente a 52 de 76 con el modelo de visión. Cada etiqueta sin emparejar es un operario buscando a mano, que cuesta más que la llamada al modelo, así que volví a dejar la visión por defecto y trabajé sobre los fallos desde ahí.'),
    result: [
      L('The label matcher now matches 100% of labels in daily use on the packing floor.', 'El emparejador casa hoy el 100 % de las etiquetas en el uso diario de la planta.'),
      L('The operation handles more than €3M in annual sales and more than 10,000 orders a month.', 'La operación gestiona más de 3 M € en ventas anuales y más de 10.000 pedidos al mes.'),
      L('Saves 3 to 4 hours of manual work every day.', 'Ahorra de 3 a 4 horas de trabajo manual cada día.'),
    ],
    stack: ['TypeScript', 'NestJS', 'Next.js', 'MongoDB', 'OpenAI vision', 'Railway'],
    figs: [
      { img: 'master-processor-app.jpg', w: 1305, h: 300, alt: L('Master Processor dashboard: quick actions to process Amazon, eBay and Shopify orders, and the connection mode of each channel.', 'Panel de Master Processor: acciones rápidas para procesar pedidos de Amazon, eBay y Shopify, y el modo de conexión de cada canal.'), cap: L('The operator\'s dashboard. Each channel connects by API, file upload or both.', 'El panel del operario. Cada canal se conecta por API, por archivo o de las dos formas.') },
      { diagram: 'mp', alt: L('Diagram: Amazon, eBay, Shopify and Temu feed the Master Processor, which produces production files, barcodes, tracking and the label matcher.', 'Diagrama: Amazon, eBay, Shopify y Temu alimentan el Master Processor, que genera archivos de fábrica, códigos de barras, seguimiento y el emparejador de etiquetas.') },
      { diagram: 'labels', alt: L('Chart: hybrid OCR matched 35 of 76 orders, the vision model 52 of 76, and vision in daily use today matches 100%.', 'Gráfico: el OCR híbrido emparejó 35 de 76 pedidos, el modelo de visión 52 de 76, y la visión en uso diario hoy empareja el 100 %.'), cap: L('Orders matched to their shipping label. The first two bars are the same courier batch.', 'Pedidos emparejados con su etiqueta de envío. Las dos primeras barras son la misma tanda del transportista.') },
    ],
  },
  {
    id: 'conversawith', name: 'Conversawith',
    tag: L('A chatbot platform where no answer is shown until it passes an audit', 'Una plataforma de chatbots donde ninguna respuesta se muestra sin pasar una auditoría'),
    role: L('Lead engineer for Brightlily AI, Dubai', 'Responsable técnico para Brightlily AI, Dubái'),
    problem: L(
      'Small businesses cannot answer customers around the clock, and a chatbot that makes up a price or a service is worse than no chatbot. Conversawith gives each business a website assistant that answers from its own content.',
      'Las pymes no pueden atender a sus clientes a todas horas, y un chatbot que se inventa un precio o un servicio es peor que no tener ninguno. Conversawith da a cada negocio un asistente web que responde con su propio contenido.'),
    built: [
      L('Real-time web chat with retrieval scoped to each business, so one business never sees another\'s knowledge.', 'Chat web en tiempo real con recuperación acotada a cada negocio, para que ninguno vea el conocimiento de otro.'),
      L('A media library that captions and tags images and video, and suggests the right one during a conversation.', 'Una biblioteca de medios que describe y etiqueta imágenes y vídeo, y sugiere el adecuado durante la conversación.'),
      L('Contact forms, appointment requests and NPS surveys, managed from an admin console, with optional HubSpot sync.', 'Formularios de contacto, solicitudes de cita y encuestas NPS, gestionados desde una consola de administración, con sincronización opcional con HubSpot.'),
      L('Moved hosting from Google Cloud Run to Railway, with Playwright, Vitest and pytest suites guarding each release.', 'Pasé el alojamiento de Google Cloud Run a Railway, con baterías de Playwright, Vitest y pytest vigilando cada entrega.'),
    ],
    decision: L(
      'We reproduced replies that listed services a business did not offer. I made every generated draft private until it passes an audit: a second model call checks it against the retrieved sources, the server confirms the quoted passages exist, and a rejected draft gets one private correction and a second audit. The audit added waiting time, so I isolated it and tested a faster auditor: median audit time fell from 6.38 to 2.37 seconds, with both passing 30 of 30 cases.',
      'Reprodujimos respuestas que ofrecían servicios que el negocio no tenía. Hice que cada borrador generado sea privado hasta pasar una auditoría: una segunda llamada al modelo lo contrasta con las fuentes recuperadas, el servidor confirma que los pasajes citados existen, y un borrador rechazado tiene una corrección privada y una segunda auditoría. La auditoría añadía espera, así que la aislé y probé un auditor más rápido: la mediana bajó de 6,38 a 2,37 segundos, con ambos aprobando 30 de 30 casos.'),
    result: [
      L('Live at conversawith.ai.', 'En vivo en conversawith.ai.'),
      L('The correction flow passed 11 of 11 cases in its full test.', 'El flujo de corrección aprobó 11 de 11 casos en su prueba completa.'),
      L('1,470 backend tests passing at the last release.', '1.470 pruebas de servidor aprobadas en la última entrega.'),
    ],
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'Firebase', 'Railway'],
    link: ['https://conversawith.ai', L('Visit conversawith.ai', 'Ver conversawith.ai')],
    figs: [{ img: 'conversawith-hero.jpg', w: 800, h: 500, alt: L('Conversawith home page: an AI agent for a business website.', 'Portada de Conversawith: un agente de IA para la web de un negocio.') }],
  },
  {
    id: 'bella', name: 'Bella',
    tag: L('A health-adjacent assistant that explains and does not diagnose', 'Un asistente cercano a la salud que explica y no diagnostica'),
    role: L('Lead engineer for Brightlily AI, Dubai', 'Responsable técnico para Brightlily AI, Dubái'),
    problem: L(
      'People researching aesthetic treatments find marketing, not answers. Bella is a Spanish-first guide for Peru that explains treatments in plain language and helps people find a clinic.',
      'Quien investiga tratamientos estéticos encuentra publicidad, no respuestas. Bella es una guía en español para Perú que explica los tratamientos con claridad y ayuda a encontrar una clínica.'),
    built: [
      L('Turned four mock-ups into a public beta with three journeys: consumer, clinic and admin.', 'Convertí cuatro maquetas en una beta pública con tres recorridos: usuario, clínica y administración.'),
      L('Passwordless email sign-in, a five-step onboarding questionnaire, private chat history and a clinic directory.', 'Acceso por correo sin contraseña, un cuestionario inicial de cinco pasos, historial privado de chat y un directorio de clínicas.'),
      L('A portal for clinics to manage leads, their chatbot and campaigns, and an admin area with an audit trail.', 'Un portal para que las clínicas gestionen sus contactos, su chatbot y sus campañas, y un área de administración con registro de auditoría.'),
    ],
    decision: L(
      'Bella talks about treatments on people\'s faces and bodies, so I drew the line at explaining, never diagnosing. The chat with Claude retrieves up to six reviewed passages per question, and when there is no reviewed source it shows a visible notice instead of answering as if there were one. The directory profiles are labelled as demonstration data until real clinics are onboarded.',
      'Bella habla de tratamientos sobre la cara y el cuerpo de las personas, así que puse el límite en explicar, nunca diagnosticar. El chat con Claude recupera hasta seis fragmentos revisados por pregunta, y cuando no hay una fuente revisada muestra un aviso visible en lugar de responder como si la hubiera. Las fichas del directorio están marcadas como datos de demostración hasta que entren clínicas reales.'),
    result: [
      L('Public beta at beta.bella.pe, with eight demonstration clinic profiles.', 'Beta pública en beta.bella.pe, con ocho fichas de clínicas de demostración.'),
      L('36 of 36 local tests passing at the last review.', '36 de 36 pruebas locales aprobadas en la última revisión.'),
    ],
    stack: ['Next.js', 'Cloudflare Workers', 'D1', 'Drizzle', 'Claude'],
    link: ['https://beta.bella.pe', L('Visit beta.bella.pe', 'Ver beta.bella.pe')],
    figs: [{ img: 'bella-hero.jpg', w: 800, h: 500, alt: L('Bella home page in Spanish: a guide to aesthetic treatments.', 'Portada de Bella en español: una guía de tratamientos estéticos.') }],
  },
  {
    id: 'i2b-website', name: L('I2B website', 'Web de I2B'),
    tag: L('A rebuild that kept what people still found through search', 'Una reconstrucción que conservó lo que la gente seguía encontrando en buscadores'),
    role: L('Product engineer for I2B Technologies, Chile', 'Ingeniero de producto para I2B Technologies, Chile'),
    problem: L(
      'I2B needed a new site to explain its AI and automation services and give buyers a clear way to get in touch, without losing the pages that still brought visitors from search.',
      'I2B necesitaba una web nueva para explicar sus servicios de IA y automatización y dar a los compradores una forma clara de contactar, sin perder las páginas que seguían trayendo visitas desde buscadores.'),
    built: [
      L('Rebuilt the public site in Astro and NestJS: service pages, case studies, a blog and landing pages for search campaigns.', 'Reconstruí la web pública en Astro y NestJS: páginas de servicio, casos de estudio, un blog y páginas de aterrizaje para campañas de búsqueda.'),
      L('A blog reader for articles managed through the SEO agent, which also prepares changes to this site as pull requests for review.', 'Un lector de blog para artículos gestionados con el agente SEO, que además prepara cambios en esta web como pull requests para revisión.'),
    ],
    decision: L(
      'I treated the old URLs as users, not as debris. Before launch I went through the legacy routes one by one: recovered the historical articles that still existed, redirected the rest to the closest page, and wrote down the cases where no copy survived. I checked 49 legacy mappings and 53 sitemap URLs before the switch.',
      'Traté las URL antiguas como usuarios, no como restos. Antes de publicar revisé las rutas antiguas una a una: recuperé los artículos históricos que aún existían, redirigí el resto a la página más afín y dejé por escrito los casos en que no quedaba copia. Comprobé 49 correspondencias antiguas y 53 URL del mapa del sitio antes del cambio.'),
    result: [
      L('Search Console impressions up 88% and clicks up 46%, last 28 days against the previous 28 (checked 25 November 2026).', 'En Search Console, las impresiones suben un 88 % y los clics un 46 %, últimos 28 días frente a los 28 anteriores (comprobado el 25 de noviembre de 2026).'),
    ],
    stack: ['Astro', 'TypeScript', 'NestJS', 'Bitbucket Pipelines', 'AWS ECS'],
    link: ['https://www.i2btech.com', L('Visit i2btech.com', 'Ver i2btech.com')],
    figs: [{ img: 'i2b-home.jpg', w: 1300, h: 825, alt: L('Home page of i2btech.com: artificial intelligence applied to business results.', 'Portada de i2btech.com: inteligencia artificial aplicada a resultados de negocio.') },
      { diagram: 'i2b', alt: L('Diagram: each legacy URL from the old site was either recovered as an article, redirected to the closest page, or documented as a gap, before the new Astro and NestJS site went live.', 'Diagrama: cada URL de la web antigua se recuperó como artículo, se redirigió a la página más afín o se documentó como hueco, antes de publicar la web nueva en Astro y NestJS.') }],
  },
];

const experiment = {
  id: 'juristica', name: 'Jurística',
  role: L('Private pilot, lead engineer', 'Piloto privado, responsable técnico'),
  text: L(
    'A legal information assistant for Peru, built as a restricted pilot with no public users. It searches a dataset of 49 legal documents and 10,167 article records, sends up to eight retrieved articles to the model as labelled excerpts, and then checks on the server that every citation in the answer points to one of those excerpts. The check proves the answer cites what was retrieved. It does not prove the legal reasoning is right, and the pilot says so.',
    'Un asistente de información jurídica para Perú, hecho como piloto restringido y sin usuarios públicos. Busca en un conjunto de 49 documentos legales y 10.167 registros de artículos, envía al modelo hasta ocho artículos recuperados como extractos etiquetados y después comprueba en el servidor que cada cita de la respuesta apunta a uno de esos extractos. El control demuestra que la respuesta cita lo recuperado. No demuestra que el razonamiento jurídico sea correcto, y el piloto lo dice.'),
  stack: ['React', 'TypeScript', 'Cloudflare Workers', 'D1', 'Vectorize', 'OpenAI'],
  shotAlt: L('Jurística chat in Spanish answering a question about the divorce process in Peru, with the article cited after each point.', 'Chat de Jurística respondiendo en español a una pregunta sobre el proceso de divorcio en Perú, con el artículo citado tras cada punto.'),
  alt: L('Diagram: question, retrieval of up to eight articles, draft with citations, and a server check that each citation is in the retrieved set.', 'Diagrama: pregunta, recuperación de hasta ocho artículos, borrador con citas y un control en servidor de que cada cita está entre lo recuperado.'),
};

// ---------- rendering ----------
const CSS = `
  :root { --paper:#F5F6F8; --ink:#16192A; --cobalt:#2340B5; --slate:#59627A; --rule:#D5D9E2; --tile:#E6EAF5;
    --display:"Bricolage Grotesque",system-ui,sans-serif; --text:"Source Serif 4",Georgia,serif; }
  @media (prefers-color-scheme: dark) { :root { --paper:#12141F; --ink:#E9EBF2; --cobalt:#8EA3F5; --slate:#9AA2B8; --rule:#2B3043; --tile:#1C2133; } }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
  body { margin:0; background:var(--paper); color:var(--ink); font-family:var(--text); font-size:1.08rem; line-height:1.6; }
  a { color: inherit; }
  a:focus-visible { outline:3px solid var(--cobalt); outline-offset:3px; }
  .wrap { max-width:1120px; margin:0 auto; padding:0 20px; }
  .top { display:flex; justify-content:space-between; align-items:baseline; gap:12px 16px; padding:24px 0; flex-wrap:wrap; }
  .top .name { font-family:var(--display); font-weight:600; font-size:1.05rem; text-decoration:none; }
  .top nav { display:flex; gap:20px; font-family:var(--display); font-size:.98rem; flex-wrap:wrap; }
  .top nav a { text-decoration:none; color:var(--slate); padding:4px 0; }
  .top nav a:hover { color:var(--cobalt); }
  .intro { padding:48px 0 24px; max-width:800px; }
  .intro h1 { font-family:var(--display); font-weight:800; font-size:clamp(2.1rem,5.2vw,3.9rem); line-height:1.03; letter-spacing:-0.02em; margin:0 0 22px; text-wrap:balance; }
  .intro p { font-size:1.18rem; color:var(--slate); margin:0; max-width:64ch; }
  .index { list-style:none; margin:36px 0 0; padding:0; border-top:2px solid var(--ink); }
  .index li { border-bottom:1px solid var(--rule); }
  .index a { display:grid; grid-template-columns:minmax(0,5fr) minmax(0,6fr); align-items:baseline; gap:6px 24px; padding:16px 0 14px; text-decoration:none; }
  .index .p { font-family:var(--display); font-weight:800; font-size:clamp(1.7rem,4.6vw,3.1rem); line-height:1; letter-spacing:-0.03em; transition:color .2s; }
  .index .r { font-family:var(--display); font-size:1rem; color:var(--slate); }
  .index a:hover .p, .index a:focus-visible .p { color:var(--cobalt); }
  .case { display:grid; grid-template-columns:minmax(0,6fr) minmax(0,5fr); gap:48px; padding:88px 0 16px; align-items:start; scroll-margin-top:12px; }
  .case h2 { font-family:var(--display); font-weight:800; font-size:clamp(1.9rem,4vw,2.8rem); letter-spacing:-0.02em; line-height:1.02; margin:0 0 6px; }
  .case .role { font-family:var(--display); color:var(--cobalt); font-size:1rem; margin:0 0 20px; }
  .case h3 { font-family:var(--display); font-size:.8rem; font-weight:600; letter-spacing:.09em; text-transform:uppercase; color:var(--slate); margin:22px 0 6px; }
  .case p { margin:0 0 10px; }
  .case ul { margin:0; padding-left:1.1em; }
  .case li { margin-bottom:6px; }
  .decision { border-left:3px solid var(--cobalt); padding:2px 0 2px 16px; }
  .result li { font-weight:600; }
  .result li.note { font-weight:400; color:var(--slate); }
  .case ul.stack, .stack { display:flex; flex-wrap:wrap; gap:6px; margin:4px 0 0; padding:0; list-style:none; }
  .stack li { font-family:var(--display); font-size:.86rem; background:var(--tile); border-radius:4px; padding:3px 9px; margin:0; }
  .visit { font-family:var(--display); display:inline-block; margin-top:18px; color:var(--cobalt); font-weight:600; }
  .figs { display:grid; gap:20px; position:sticky; top:20px; }
  figure { margin:0; }
  figure img { width:100%; height:auto; display:block; border-radius:10px; border:1px solid var(--rule); }
  figcaption { font-size:.92rem; color:var(--slate); margin-top:8px; }
  .diagram { background:var(--tile); border-radius:10px; padding:20px; }
  @media (max-width: 520px) { .diagram { padding:10px; } }
  .diagram svg { width:100%; height:auto; display:block; }
  .diagram text { font-family:"Bricolage Grotesque",system-ui,sans-serif; fill:var(--ink); }
  .diagram .muted { fill:var(--slate); }
  .diagram .box { fill:var(--paper); stroke:var(--rule); stroke-width:1.5; }
  .diagram .core { fill:var(--cobalt); }
  .diagram .core-t { fill:var(--paper); font-weight:600; }
  .diagram .bar-muted { fill:var(--slate); opacity:.55; }
  .diagram .line { stroke:var(--slate); stroke-width:1.5; fill:none; }
  .section { padding:96px 0 16px; }
  .section > h2 { font-family:var(--display); font-weight:800; font-size:clamp(1.9rem,4vw,2.8rem); letter-spacing:-0.02em; margin:0 0 28px; line-height:1.02; }
  .exp { display:grid; grid-template-columns:minmax(0,6fr) minmax(0,5fr); gap:48px; align-items:start; }
  .exp h3 { font-family:var(--display); font-size:1.5rem; margin:0 0 4px; }
  .exp .role { font-family:var(--display); color:var(--cobalt); font-size:1rem; margin:0 0 14px; }
  .cols { display:grid; grid-template-columns:repeat(3,1fr); gap:36px; }
  .cols h3 { font-family:var(--display); font-size:1.2rem; margin:0 0 8px; }
  .cols p { margin:0; color:var(--slate); }
  .timeline { list-style:none; margin:0; padding:0; border-top:1px solid var(--rule); }
  .timeline li { display:grid; grid-template-columns:150px 1fr; gap:24px; padding:14px 0; border-bottom:1px solid var(--rule); }
  .timeline .y { font-family:var(--display); color:var(--slate); }
  .timeline b { font-family:var(--display); font-weight:600; }
  footer { padding:104px 0 56px; }
  footer h2 { font-family:var(--display); font-weight:800; font-size:clamp(2rem,6vw,4.2rem); letter-spacing:-0.03em; line-height:1; margin:0 0 24px; text-wrap:balance; }
  footer .links { display:flex; flex-wrap:wrap; gap:12px 28px; font-family:var(--display); font-size:1.1rem; }
  footer .links a { color:var(--cobalt); font-weight:600; overflow-wrap:anywhere; }
  footer small { display:block; margin-top:48px; color:var(--slate); font-size:.9rem; }
  @media (max-width: 860px) {
    .case, .exp { grid-template-columns:1fr; gap:24px; }
    .case { padding-top:64px; }
    .figs { position:static; }
    .cols { grid-template-columns:1fr; gap:24px; }
    .index a { grid-template-columns:1fr; }
    .timeline li { grid-template-columns:1fr; gap:2px; }
    .section { padding-top:72px; }
  }
`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function page(lang) {
  const t = (v) => (typeof v === 'string' ? v : v[lang]);
  const g = (en, es) => (lang === 'en' ? en : es);
  const base = lang === 'en' ? '' : '../';
  const fig = (f) =>
    f.diagram
      ? `<figure><div class="diagram" role="img" aria-label="${esc(t(f.alt))}">${diagrams[f.diagram](g)}</div>${f.cap ? `<figcaption>${t(f.cap)}</figcaption>` : ''}</figure>`
      : `<figure><img src="${base}img/${f.img}" alt="${esc(t(f.alt))}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async">${f.cap ? `<figcaption>${t(f.cap)}</figcaption>` : ''}</figure>`;
  const li = (items, cls) => items.map((i) => { const s = t(i); const note = cls === 'result' && /(Not an A\/B test|No es un test A\/B|not as proof|no como una prueba|Internal prototype|Prototipo interno)/.test(s); return `<li${note ? ' class="note"' : ''}>${s}</li>`; }).join('');
  const cases = projects.map((p) => `
  <article class="case" id="${p.id}">
    <div class="text">
      <h2>${t(p.name)}</h2>
      <p class="role">${t(p.role)}</p>
      <h3>${t(ui.labels.problem)}</h3>
      <p>${t(p.problem)}</p>
      <h3>${t(ui.labels.built)}</h3>
      <ul>${li(p.built)}</ul>
      <h3>${t(ui.labels.decision)}</h3>
      <p class="decision">${t(p.decision)}</p>
      <h3>${t(ui.labels.result)}</h3>
      <ul class="result">${li(p.result, 'result')}</ul>
      <h3>${t(ui.labels.stack)}</h3>
      <ul class="stack">${p.stack.map((s) => `<li>${s}</li>`).join('')}</ul>
      ${p.link ? `<a class="visit" href="${p.link[0]}">${t(p.link[1])}</a>` : ''}
    </div>
    <div class="figs">${p.figs.map(fig).join('')}</div>
  </article>`).join('\n');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t(ui.title)}</title>
<meta name="description" content="${esc(t(ui.desc))}">
<link rel="canonical" href="https://pablo751.github.io/${lang === 'en' ? '' : 'es/'}">
<link rel="alternate" hreflang="en" href="https://pablo751.github.io/">
<link rel="alternate" hreflang="es" href="https://pablo751.github.io/es/">
<meta property="og:title" content="${esc(t(ui.title))}">
<meta property="og:description" content="${esc(t(ui.desc))}">
<meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="name" href="#">Juan Pablo Casado</a>
    <nav aria-label="${t(ui.labels.contact)}">
      <a href="mailto:jpcasadob@gmail.com">${t(ui.nav.email)}</a>
      <a href="https://www.linkedin.com/in/juan-pablo-casado">LinkedIn</a>
      <a href="${base}Juan_Pablo_Casado_CV.pdf">${t(ui.nav.cv)}</a>
      <a href="${lang === 'en' ? 'es/' : '../'}" lang="${lang === 'en' ? 'es' : 'en'}" hreflang="${lang === 'en' ? 'es' : 'en'}">${t(ui.nav.other)}</a>
    </nav>
  </header>

  <section class="intro">
    <h1>${t(ui.h1)}</h1>
    <p>${t(ui.intro)}</p>
  </section>

  <ol class="index" aria-label="${t(ui.labels.work)}">
    ${projects.map((p) => `<li><a href="#${p.id}"><span class="p">${t(p.name)}</span><span class="r">${t(p.tag)}</span></a></li>`).join('\n    ')}
  </ol>
${cases}

  <section class="section" id="${experiment.id}">
    <h2>${t(ui.expTitle)}</h2>
    <div class="exp">
      <div>
        <h3>${experiment.name}</h3>
        <p class="role">${t(experiment.role)}</p>
        <p>${t(experiment.text)}</p>
        <ul class="stack">${experiment.stack.map((s) => `<li>${s}</li>`).join('')}</ul>
      </div>
      <div class="figs" style="position:static"><figure><img src="${base}img/juristica-chat.jpg" alt="${esc(t(experiment.shotAlt))}" width="1400" height="677" loading="lazy" decoding="async"></figure>
      <figure><div class="diagram" role="img" aria-label="${esc(t(experiment.alt))}">${diagrams.jur(g)}</div></figure></div>
    </div>
  </section>

  <section class="section" id="how">
    <h2>${t(ui.how.title)}</h2>
    <div class="cols">
      ${ui.how.cols.map(([h, p]) => `<div><h3>${t(h)}</h3><p>${t(p)}</p></div>`).join('\n      ')}
    </div>
  </section>

  <section class="section" id="background">
    <h2>${t(ui.bg.title)}</h2>
    <ol class="timeline">
      ${ui.bg.rows.map(([y, d]) => `<li><span class="y">${t(y)}</span><span>${t(d)}</span></li>`).join('\n      ')}
    </ol>
  </section>

  <footer id="contact">
    <h2>${t(ui.footer.h)}</h2>
    <div class="links">
      <a href="mailto:jpcasadob@gmail.com">jpcasadob@gmail.com</a>
      <a href="https://www.linkedin.com/in/juan-pablo-casado">LinkedIn</a>
      <a href="${base}Juan_Pablo_Casado_CV.pdf">${t(ui.footer.cv)}</a>
    </div>
    <small>${t(ui.footer.small)}</small>
  </footer>
</div>
</body>
</html>
`;
}

writeFileSync(new URL('./index.html', import.meta.url), page('en'));
mkdirSync(new URL('./es/', import.meta.url), { recursive: true });
writeFileSync(new URL('./es/index.html', import.meta.url), page('es'));
console.log('built index.html and es/index.html');
