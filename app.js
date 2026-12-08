// modo editor: só carrega para quem tem a chave local; visitante normal nunca toca no localhost
try {
  const edHash = location.hash, edPort = edHash.match(/editor-port=(\d+)/);
  const ed = JSON.parse(localStorage.getItem('tales-editor') || 'null');
  if (ed || edHash.includes('editor=')) {
    const s = document.createElement('script');
    s.src = 'http://127.0.0.1:' + ((edPort && edPort[1]) || (ed && ed.port) || 4321) + '/assets/editor.js';
    document.head.appendChild(s);
  }
} catch (e) {}

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- showcase videos ---------- */
  // O poster e carregado como imagem; o arquivo de vídeo só entra quando a
  // demonstração está prestes a aparecer. Isso mantém a página inicial leve.
  if (!reduce && 'IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const video = entry.target;
        if (video.dataset.src) {
          // Garante as condições exigidas pelos navegadores para autoplay antes
          // de anexar o arquivo que foi adiado até o vídeo entrar na tela.
          video.muted = true;
          video.defaultMuted = true;
          video.autoplay = true;
          video.playsInline = true;
          video.src = video.dataset.src;
          delete video.dataset.src;
          video.load();
          video.addEventListener('canplay', () => video.play().catch(() => {}), { once: true });
        }
        observer.unobserve(video);
      });
    }, { rootMargin: '240px 0px' });
    $$('video[data-src]').forEach(video => {
      // Em um navegador que não reproduza o formato, volta ao poster em vez
      // de deixar um bloco de erro no principal asset do case.
      video.addEventListener('error', () => {
        video.removeAttribute('src');
        video.load();
      }, { once: true });
      videoObserver.observe(video);
    });
  }

  /* ---------- i18n ---------- */
  const EN = {
    'nav.products': 'Products', 'nav.articles': 'Blog', 'nav.games': 'Games', 'nav.hw': 'Hardware', 'nav.ai': 'AI', 'nav.stack': 'Stack', 'nav.journey': 'Journey', 'nav.contact': 'Contact',
    'hero.eyebrow': 'Full Stack Engineer · Fortaleza, Brazil · remote',
    'hero.l1': 'Your idea becomes', 'hero.l2': 'a real product.', 'hero.l3': 'See what I\'ve shipped.',
    'hero.sub': 'Node and TypeScript on the server, React and React Native on the screen, language models in between. In my spare time, I make games.',
    'hero.cta1': 'Message me on WhatsApp', 'hero.cta2': 'See the projects',
    'hero.me': 'me, in Fortaleza', 'note.desk': 'all of this is live', 'note.leap': 'real search, recorded from the app', 'note.phc': 'it cites the source. always.', 'note.hw': '512 MB. on the real device.', 'journey.cap': 'UECE, Fortaleza', 'stamp.live': 'in production',
    'stat.products': 'products in production', 'stat.doctors': 'people have accessed Leap Notes', 'stat.hn': '2.5M', 'stat.dn': '6,100+', 'stat.games': 'playable original games', 'stat.headlines': 'headlines with AI',
    'show.t1': '23K notes saved', 'show.t2': 'App Store · Play', 'show.t3': 'own ROM · 512 MB', 'show.t4': '2.5M headlines', 'show.t5': 'pure WebGL', 'show.t6': '100% procedural', 'show.t7': '3D anatomy', 'show.t8': 'a 2014 tablet', 'show.t9': 'school dashboard', 'show.t10': 'artificial life', 'show.t11': 'AI that cites sources', 'show.t12': 'voice tutor', 'show.t13': '7 med schools', 'show.t14': 'native reader', 'show.t15': 'in-house checkout', 'show.t16': 'native apps, no Gradle',
    'products.eyebrow': '01 · Products', 'products.title': 'Three products live,', 'products.title2': 'with people on the other side.',
    'badge.live': 'live', 'badge.stores': 'App Store · Play Store', 'link.visit': 'Open the product', 'link.play': 'Play in the browser', 'link.code': 'See the code',
    'leap.title': 'The clinical notebook of more than a thousand doctors and medical students.',
    'leap.role': 'Co-founder and lead engineer · Nov 2025 to date',
    'leap.p1': 'Leap Notes is where interns, residents and physicians keep the protocols, prescriptions and summaries they use on shift. I started the product with the founding team and own all of the engineering, from the editor to billing.',
    'leap.b1': 'Rich editor on TipTap with real-time collaboration, tables, images and PDF and DOCX export.',
    'leap.b2': '3D anatomy with 2,234 selectable structures, clinical calculators, a question feed and Leap AI, a clinically grounded assistant inside the note.',
    'leap.b3': 'Freemium model and an in-house checkout with three payment gateways (card, Pix and subscription), a capped lifetime plan and an observability panel for the partners.',
    'leap.b5': 'Organic growth: with a social media content strategy, we took the Leap Notes profile past 10,000 followers without paid ads.',
    'leap.b4': 'Same code in the browser and on the phone via Capacitor, with 46 TypeScript edge functions handling webhooks, uploads and email.',
    'leap.m1': 'people have accessed the platform', 'leap.m2': 'clinical notes saved', 'leap.m3': 'saves with version history', 'leap.m4': 'structures in the 3D anatomy',
    'woolly.panelbar': 'coordination panel',
    'woolly.title': 'A voice AI tutor, piloting with major school networks in Fortaleza.',
    'woolly.role': 'Product software engineer · Feb 2026 to date',
    'woolly.p1': 'Woolly is an app where students study by talking out loud with an AI tutor. I am the product\'s software engineer, and the job goes beyond writing code for the app, both back ends and the dashboards: I help shape the ideas, run tests with students and classes, and pick new teaching methods and technologies that help students learn more. We are piloting with major school networks in Fortaleza, in direct contact with students: the product improves every week based on what coordinators, teachers and the students themselves tell us.',
    'woolly.b0': 'From idea to classroom: every new mechanic is tested with real students and classes, and feedback from the teaching staff and students comes back into the product the following week.',
    'woolly.b1': 'Gamification layer: XP, leagues, streaks, missions, quizzes and a guided tour that lives on the server, with no client-side state machine.',
    'woolly.b2': 'Push-to-talk voice over a real-time STT → LLM → TTS pipeline, with a text fallback when native audio fails.',
    'woolly.b3': 'A coordination panel for schools, from login to a chat with the class, designed and built in one week for the pilot.',
    'woolly.b4': 'Sentry observability on all three layers, with personal data stripped before it leaves the server.',
    'woolly.m1': 'students in pilot, 3 classes, 2 schools', 'woolly.m2': 'activation in the pilot class', 'woolly.m3': 'services I work on: mobile, .NET, FastAPI and dashboards', 'woolly.m4': 'PRs merged since February',
    'phc.chatq': 'When did Ceará abolish slavery?', 'phc.chata': 'On March 25, 1884, four years before the Golden Law. I found 3 facts and 12 headlines from the time. Want to see the issues?', 'phc.chatmeta': 'with citation',
    'phc.name': 'Portal da História do Ceará',
    'phc.title': 'An archive of 250 thousand newspaper issues that answers questions.',
    'phc.role': 'Tech lead and author of IAcema · Sep 2025 to date · with Prof. Gildácio Sá',
    'phc.p1': 'The largest digital archive on the history of Ceará: newspapers since the 19th century, facts, biographies, books and magazines. I took over the platform, rebuilt the admin panel and created IAcema, an assistant that answers from the archive.',
    'phc.b1': 'IAcema is an agent with 16 SQL tools, not vector RAG: every answer cites the headline, issue and date it came from.',
    'phc.b2': 'OCR and PDF reconciliation pipeline that made thousands of academic articles searchable.',
    'phc.b3': 'Full-text search over 2.5 million headlines, a curation panel for conversations and an automatic monthly report for the stakeholder.',
    'phc.m1': 'searchable headlines', 'phc.m2': 'issues from 133 newspapers', 'phc.m3': 'conversations answered by IAcema', 'phc.m4': 'newspaper reading sessions',
    'articles.eyebrow': '02 · Blog', 'articles.title': 'From the first semester', 'articles.title2': 'to a product in production.',
    'articles.lead': 'Essays on career, product, engineering and AI in production (in Portuguese): starting Computer Science without knowing how to code, building Leap Notes and the Portal da História do Ceará, and the projects I build for myself.',
    'articles.all': 'Read all 17 posts →', 'articles.phc': 'I also write on the <a href="https://historiadoceara.com.br/blog" target="_blank" rel="noopener">Portal da História do Ceará blog ↗</a>',
    'games.eyebrow': '03 · Original games', 'games.title': 'Engines, art and sound', 'games.title2': 'built from scratch.',
    'games.lead': 'This is the authorial side of the work. None of the three uses an off-the-shelf engine or purchased assets: the engine, the art direction, the soundtrack and the physics came out of the same code editor. One of them won its course category at UECE.', 'games.s1': 'games published', 'games.s2': 'purchased assets', 'games.s3': 'hand-written WebGL engine',
    'game.fuel.k': 'Management sim · 3D · web and Android',
    'game.fuel.p': 'A Brazilian roadside gas station for you to run. Low-poly town, day and night cycle, rain, storms and wind dust, all generated in code: the game does not load a single art image. Customer queues, a tanker truck, electric cars and a progression track that closes the loop.',
    'game.fuel.f1': '100% procedural, zero binary assets', 'game.fuel.f2': 'Portuguese, English and Spanish', 'game.fuel.f3': 'Own telemetry with PostHog',
    'game.geo.k': 'Arena fighter · pure WebGL', 'game.geo.award': 'course champion in the 3D games category, UECE',
    'game.geo.p': 'Neon geometric shapes shove each other off a floating arena. Written in WebGL and GLSL with no engine: custom physics with percentage knockback and hitstun, ring-outs, combat AI on three difficulties and up to four opponents. The audio is synthesized live from musical scales. It started as a course project and won the 3D games category.',
    'game.geo.f1': 'Hand-written render and physics engine', 'game.geo.f2': '100% synthesized audio, no samples', 'game.geo.f3': '8 shapes, 12 palettes and 9 eyes, all procedural',
    'game.hylo.k': 'Artificial life sim · pixel art · Phaser',
    'game.hylo.p': 'You are the scientist: combine matter, form and energy to create geometric golems, then observe, breed and evolve them. Underneath there is Mendelian genetics with mutation, steering behaviors and real formulas for the stats, inspired by Aristotle\'s hylomorphism. Original pixel art direction, soundtrack and opening video, with a full GDD behind it.',
    'game.hylo.f1': 'Genetics with variable dominance and mutation', 'game.hylo.f2': 'Original art, music and script', 'game.hylo.f3': 'Published on GitHub Pages',
    'hw.eyebrow': '04 · Low level', 'hw.title': 'A 2014 tablet headed for the trash', 'hw.title2': 'became an operating system.', 'hw.live': 'on the real device',
    'hw.lead': 'The Multilaser M7s has 512 MB of RAM, two cores at 1 GHz and no alternative ROM anywhere. I wrote the first one: Taleszin OS, with a reproducible build from the official firmware, shell boot services, hooks into the Android UI and five native apps built without Gradle. All over a USB cable, without opening the device.',
    'hw.l1.t': 'Hardware and flashing', 'hw.l1.p': 'Rockchip RK3026, NAND and partitions mapped by reverse engineering the official firmware. Full backup in loader mode and flashing from a Mac with rkflashtool, verified block by block with sha256.',
    'hw.l2.t': 'Kernel and drivers', 'hw.l2.p': 'The kernel battery sensor freezes between percentage steps, so the real voltage comes straight from the ADC (× 6.06 mV). The power button is read as a raw evdev event and, held for 8 s, forces a clean reboot through sysrq, a reset the device never had.',
    'hw.l3.t': 'Boot and services', 'hw.l3.p': 'Shell services started by init: 128 MB zRAM, KSM, a tuned CPU governor, a sentinel that kills the right process before an out-of-memory freeze, a black box that explains on the next boot why the last session ended, and a stepped battery guard.',
    'hw.l4.t': 'System and UI', 'hw.l4.p': 'A system.img reproducible from the official zip, with no firmware or third-party APKs in version control. Xposed hooks into SystemUI swap the tablet layout for the phone one, SELinux contexts are fixed so the hook loads, plus a custom boot animation.',
    'hw.l5.t': 'Native apps', 'hw.l5.p': 'Home screen, theme, Diagnostics, the Estante book reader (column pagination in a 2013 WebView) and Fliperama, which launches homebrew games straight into the emulator. Plain Java built with aapt2 and d8, no Gradle: most apps weigh under 120 KB.',
    'hw.m1': 'of RAM, with zRAM and KSM to make it fit', 'hw.m2': 'alternative ROMs for this device before this one', 'hw.m3': 'native apps of my own, none using Gradle', 'hw.m4': 'on Super Nintendo, with a compatibility shim for the emulator',
    'hw.cap': 'The battery guard lowers CPU and brightness before the blackout.',
    'ai.eyebrow': '05 · AI in production', 'ai.title': 'Five LLM integrations', 'ai.title2': 'with a user at the end.',
    'ai.lead': 'Not demos. Each one has monitored token cost, a versioned prompt and a product problem it solves.',
    'ai.c1': 'Agent with a tool loop: 16 SQL tools with prepared statements query newspapers, facts and authors. Every answer ships with a citation from the archive. Versioned prompt and conversations curated in a dedicated panel.',
    'ai.c2t': 'Woolly voice tutor', 'ai.c2': 'Spoken conversation in real time: transcription, model and speech synthesis chained over WebSocket, with multiple tutor personalities and latency treated as a product requirement.',
    'ai.c3': 'Clinical assistant inside the Leap Notes editor, with answers anchored in protocols and a sales mode that presents the product to visitors who have not subscribed yet.',
    'ai.c4': 'Structured generation of tests, lesson plans and educational games with validated output and PDF and DOCX export.',
    'ai.c5': 'Socratic tutor for the ENEM exam: the model is instructed to ask before answering, with adaptive difficulty and gamification.',
    'ai.c6t': 'How I work with AI', 'ai.c6': 'I use coding agents daily, with multi-agent audits before implementing and adversarial review before every PR. The speed only counts when the tests pass and a human review approves.',
    'stack.eyebrow': '06 · Stack', 'stack.title': 'What I reach for', 'stack.title2': 'when the product is serious.',
    'stack.h1': 'Server', 'stack.h2': 'Screen', 'stack.h3': 'Data and operations',
    'stack.s1': '46 Leap Notes edge functions, FUELMANIA Vercel Functions, Edutopia and ENEMBot APIs in Next.js',
    'stack.s2': 'Woolly main back-end: gamification, domain events, server-authoritative APIs',
    'stack.s3': 'Woolly real-time voice service, WebSocket and audio streaming',
    'stack.s4': 'Portal da História do Ceará, where it all started',
    'stack.s5': 'Leap Notes, Woolly dashboards, Basquete Cearense',
    'stack.s6': 'the Woolly app on both stores, with Expo Router, Zustand and TanStack Query',
    'stack.s7': 'Edutopia and ENEMBot', 'stack.s8': 'three published games, one with its own engine',
    'stack.s9': 'auth, RLS, migrations versioned with Sqitch, edge functions',
    'stack.s10': 'full-text index over 2.5 million rows', 'stack.s11': 'five integrations in production',
    'stack.s12': 'subscription, card and Pix, with an in-house checkout',
    'stack.s13': 'deploy, monitoring and telemetry across every product',
    'journey.eyebrow': '07 · Journey', 'journey.title': 'Four and a half years', 'journey.title2': 'of code that shipped.',
    'journey.bio': 'I am from Fortaleza. I study Computer Science at UECE, finishing the degree, and have worked as an engineer since 2022. I like sitting between product and engineering: designing the engagement mechanic and then implementing it end to end. I prefer a lean solution to showcase architecture.',
    'journey.j1': 'Product software engineer. Idea shaping, tests with students and classes, a voice tutoring app on both stores, gamification and a coordination panel.',
    'journey.j2': 'Co-founder and lead engineer. Clinical SaaS with more than a thousand doctors and students, payments and mobile.',
    'journey.j3t': 'Portal da História do Ceará', 'journey.j3': 'Tech lead. Admin rebuild, archive OCR and IAcema.',
    'journey.j4': 'Software engineering and SLA support. PHP, JavaScript and Figma prototyping.',
    'journey.j5': 'Research and process management. Machine learning for clinical risk prediction in the CONCERN project.',
    'journey.j6time': 'in progress', 'journey.j6t': 'Computer Science · UECE', 'journey.j6': 'Bachelor\'s degree. Fluent English, intermediate Spanish.',
    'contact.eyebrow': '08 · Contact', 'contact.title': 'Have a product to build?', 'contact.title2': 'Let\'s talk.',
    'contact.lead': 'Available for remote roles and on-site in Fortaleza, full stack or mobile. I reply within 24 hours.',
    'footer.made': 'Designed and built by Tales Santiago.', 'footer.tech': 'No framework, no template: HTML, CSS and JavaScript.', 'footer.src': 'source of this page',
  };
  const PT = {};
  $$('[data-i18n]').forEach(el => { PT[el.dataset.i18n] = el.innerHTML; });
  const META = {
    pt: { title: document.title, desc: $('meta[name="description"]').content },
    en: { title: 'Tales Santiago | Full Stack Engineer · Node, React, React Native and AI in production', desc: 'Full Stack Engineer from Fortaleza, Brazil. Node/TypeScript, React, React Native and AI in production: a voice tutoring app on the stores, a clinical SaaS with 1,000+ doctors, a historical archive with 2.5 million headlines and three original games.' },
  };
  let lang = 'pt';
  const setLang = (l) => {
    lang = l;
    const dict = l === 'en' ? EN : PT;
    $$('[data-i18n]').forEach(el => { const v = dict[el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
    document.title = META[l].title;
    $('meta[name="description"]').content = META[l].desc;
    $$('#lang span').forEach((s, i) => s.classList.toggle('on', (i === 0) === (l === 'pt')));
    $('#lang').setAttribute('aria-label', l === 'pt' ? 'Switch to English' : 'Mudar para português');
    $('#mosaic').setAttribute('aria-label', l === 'pt' ? 'Telas reais dos projetos' : 'Real screens from the projects');
    try { localStorage.setItem('lang', l); } catch (e) {}
  };
  $('#lang').addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  setLang(saved === 'en' ? 'en' : 'pt');

  /* ---------- mobile nav ---------- */
  const burger = $('#burger'), nav = $('.nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

  /* ---------- topbar + progress ---------- */
  const topbar = $('.topbar');
  const onScroll = () => { topbar.classList.toggle('scrolled', window.scrollY > 40); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- counters ---------- */
  const fmt = (n, d) => n.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; cio.unobserve(el);
      const target = parseFloat(el.dataset.count), d = parseInt(el.dataset.decimals || '0', 10);
      if (reduce) { el.textContent = fmt(target, d); return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(target * e, d);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  $$('.count').forEach(el => cio.observe(el));

  /* ---------- accent per section ---------- */
  // Cada seção usa a própria cor de caneta.
  $$('[data-accent]').forEach(el => el.style.setProperty('--accent', el.dataset.accent));


  /* ---------- caderno vivo ---------- */
  // Traços se desenham ao entrar na tela, carimbo bate no hero, giz segue o cursor no topo.
  if (!reduce && 'IntersectionObserver' in window) {
    const root = document.documentElement;
    root.classList.add('live');
    requestAnimationFrame(() => setTimeout(() => root.classList.add('booted'), 60));
    const svgNS = 'http://www.w3.org/2000/svg';
    const doodle = (id, cls) => {
      const s = document.createElementNS(svgNS, 'svg'), u = document.createElementNS(svgNS, 'use');
      u.setAttribute('href', '#' + id); s.appendChild(u); s.setAttribute('aria-hidden', 'true');
      if (cls) s.setAttribute('class', cls);
      return s;
    };

    // traço de giz embaixo do menu, cresce com a rolagem
    const bar = document.createElement('i'); bar.className = 'ink-progress'; bar.setAttribute('aria-hidden', 'true'); topbar.appendChild(bar);

    // rabiscos de margem, um por seção, sem ficar em cima do conteúdo
    [['#produtos', 'd-spiral', 'right:3%;top:40px'], ['#artigos', 'd-squiggle', 'left:2%;top:30px', 1],
     ['#jogos', 'd-star', 'right:5%;top:60px'], ['#hardware', 'd-spark', 'left:3%;top:50px'],
     ['#ia', 'd-heart', 'right:4%;top:24px'], ['#stack', 'd-squiggle', 'right:3%;top:70px', 1],
     ['#contato', 'd-spiral', 'right:8%;top:80px']].forEach(([sel, id, pos, wide]) => {
      const sec = $(sel); if (!sec) return;
      if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
      const d = doodle(id, 'margin-doodle' + (wide ? ' wide' : '')); d.style.cssText = pos;
      sec.appendChild(d);
    });

    const inkIO = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('inked'); inkIO.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
    $$('.scribble, .circled, .doodle, .margin-doodle, em.serif, .sticker').forEach(el => inkIO.observe(el));

    // menu acompanha a seção em leitura
    const navLinks = $$('.nav a[href^="#"]');
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(a => { const t = $(a.getAttribute('href')); if (t) spy.observe(t); });

    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

    // giz de cera seguindo o cursor no hero: grão irregular que some devagar
    const hero = $('.hero');
    if (fine && hero) {
      const cv = document.createElement('canvas'); cv.className = 'crayon-trail'; cv.setAttribute('aria-hidden', 'true');
      hero.prepend(cv);
      const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 1.5);
      const size = () => { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      size(); addEventListener('resize', size, { passive: true });
      let last = null, idle = 0, running = false;
      const ink = getComputedStyle(hero).getPropertyValue('--accent').trim() || '#2f5bd0';
      const grain = (x0, y0, x1, y1) => {
        const dist = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(dist / 1.6));
        ctx.fillStyle = ink;
        for (let i = 0; i < n; i++) {
          const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
          for (let k = 0; k < 5; k++) {
            ctx.globalAlpha = .1 + Math.random() * .22;
            ctx.fillRect(x + (Math.random() - .5) * 5, y + (Math.random() - .5) * 5, 1.3, 1.3);
          }
        }
      };
      const tick = () => {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = .045; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        if (++idle < 140) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, W, H); }
      };
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (last) grain(last[0], last[1], x, y);
        last = [x, y]; idle = 0;
        if (!running) { running = true; requestAnimationFrame(tick); }
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { last = null; });
    }

    // clique no papel em branco deixa um rabisco que se desenha e some
    if (fine) {
      const marks = ['d-star', 'd-heart', 'd-spark', 'd-spiral', 'd-check'];
      const inks = ['#2f5bd0', '#cf4436', '#e0742b', '#2f8a57', '#7350c2'];
      let m = 0;
      document.addEventListener('click', (e) => {
        if (e.target.closest('a, button, input, textarea, img, video, figure, .snap, .chat-card, [contenteditable]')) return;
        if (getSelection && String(getSelection()).length) return;
        const d = doodle(marks[m % marks.length]), wrap = document.createElement('div');
        wrap.className = 'ink-dot'; wrap.style.cssText = `left:${e.pageX}px;top:${e.pageY}px;color:${inks[m % inks.length]};rotate:${(Math.random() * 40 - 20).toFixed(0)}deg`;
        m++; wrap.appendChild(d); d.style.cssText = 'width:100%;height:100%;overflow:visible';
        document.body.appendChild(wrap);
        d.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
        wrap.animate([{ opacity: 1, scale: .8 }, { opacity: 1, scale: 1, offset: .25 }, { opacity: 0, scale: 1.05 }], { duration: 1600, easing: 'ease-in', fill: 'forwards' }).onfinish = () => wrap.remove();
      });
    }
  }

})();
