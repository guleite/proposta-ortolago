/* Ortolago · interações */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const UNITS = {
    norte: { name: 'Lago Norte', full: 'Ortolago Lago Norte', phone: '(61) 98659-0948', wa: '5561986590948', desc: 'Clínica e Academia Ortolago 60+, com vista para a orla.', maps: 'Ortolago Lago Norte, Brasília - DF' },
    sul:   { name: 'Lago Sul',   full: 'Ortolago Lago Sul',   phone: '(61) 98519-1001', wa: '5561985191001', desc: 'Consultas de ortopedia, fisioterapia e terapias integrativas.', maps: 'Ortolago Lago Sul, Brasília - DF' },
    eptg:  { name: 'EPTG',       full: 'Centro Clínico by Ortolago · EPTG', phone: '(61) 99183-7542', wa: '5561991837542', desc: 'EPTG, Chácara 35, Lote 18A. Clínica e Academia 60+.', maps: 'EPTG Chácara 35 Lote 18A, Brasília - DF' }
  };

  const painWord = v => v === 0 ? 'sem dor' : v <= 3 ? 'leve' : v <= 6 ? 'moderada' : v <= 9 ? 'intensa' : 'a pior possível';

  /* ---------- Header ---------- */
  const top = $('#top');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    top.classList.toggle('is-hidden', y > 400 && y > lastY && !$('.nav').classList.contains('is-open'));
    lastY = y;
    $('.fab').classList.toggle('is-away', y < innerHeight * .6 || (innerHeight + y) > document.body.scrollHeight - 200);
  }, { passive: true });
  const toggle = $('.menu-toggle');
  toggle.addEventListener('click', () => {
    const open = $('.nav').classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => { $('.nav').classList.remove('is-open'); toggle.setAttribute('aria-expanded', false); }));

  $('.fab').classList.add('is-away');

  /* ---------- Hero · escala da dor ---------- */
  const hero = $('.hero');
  const pain = $('#pain');
  const ticks = $$('.scale-ticks li');
  const titles = $$('.ht');
  let userTouched = false;

  function setPain(v) {
    v = Math.round(v * 10) / 10;
    const n = Math.round(v);
    hero.style.setProperty('--p', v / 10);
    pain.value = n;
    $('.scale-value b').textContent = n;
    $('.scale-word').textContent = painWord(n);
    ticks.forEach((t, i) => t.classList.toggle('is-on', i === n));
    const range = n >= 7 ? 'high' : n >= 4 ? 'mid' : 'low';
    titles.forEach(t => { const on = t.dataset.range === range; t.classList.toggle('is-on', on); t.setAttribute('aria-hidden', !on); });
    pain.setAttribute('aria-valuetext', `${n} de 10, ${painWord(n)}`);
    hero.dataset.range = range;
    $('.hv-num').textContent = n;
    $('.hv-word').textContent = n === 0 ? 'sem dor' : 'dor ' + painWord(n);
  }
  pain.addEventListener('input', () => { userTouched = true; setPain(+pain.value); });
  setPain(8);

  // Momento de abertura: a escala desce sozinha de 9 até 2
  if (!reduce) {
    setTimeout(() => {
      const from = 9, to = 2, dur = 4200, t0 = performance.now();
      const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      (function frame(now) {
        if (userTouched) return;
        const t = Math.min(1, (now - t0) / dur);
        setPain(from + (to - from) * ease(t));
        if (t < 1) requestAnimationFrame(frame);
      })(t0);
    }, 900);
  } else setPain(2);

  /* ---------- Baralho de sinais ---------- */
  const deck = $('.deck');
  let cards = $$('.card-sign', deck);
  const total = cards.length;
  let current = 0;
  $('.deck-count span').textContent = total;

  function layoutDeck() {
    cards.forEach((c, i) => {
      const pos = (i - current + total) % total;
      const k = Math.min(pos, 3), off = innerWidth < 640 ? 7 : 14;
      c.style.zIndex = total - pos;
      c.style.opacity = pos > 3 ? 0 : 1;
      c.style.transform = `translate(${k * off}px, ${k * -12}px) rotate(${k * 2.5}deg) scale(${1 - k * .04})`;
      c.setAttribute('aria-hidden', pos !== 0);
    });
    $('.deck-count b').textContent = current + 1;
  }
  function go(dir) { current = (current + dir + total) % total; layoutDeck(); }
  function sizeDeck() {
    cards.forEach(c => { c.style.height = 'auto'; });
    const h = Math.max(innerWidth < 640 ? 0 : 420, ...cards.map(c => c.offsetHeight));
    cards.forEach(c => { c.style.height = h + 'px'; });
    deck.style.height = h + 40 + 'px';
  }
  sizeDeck();
  addEventListener('resize', sizeDeck);
  document.fonts && document.fonts.ready.then(sizeDeck);
  $('[data-deck="next"]').addEventListener('click', () => go(1));
  $('[data-deck="prev"]').addEventListener('click', () => go(-1));
  layoutDeck();

  let drag = null;
  deck.addEventListener('pointerdown', e => {
    const card = e.target.closest('.card-sign');
    if (!card || card !== cards[current]) return;
    drag = { card, x: e.clientX, dx: 0 };
    card.classList.add('is-dragging');
    card.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x;
    drag.card.style.transform = `translate(${drag.dx}px, ${Math.abs(drag.dx) * -.05}px) rotate(${drag.dx * .05}deg)`;
  });
  const endDrag = () => {
    if (!drag) return;
    const { card, dx } = drag;
    card.classList.remove('is-dragging');
    drag = null;
    if (Math.abs(dx) > 90) {
      card.style.transform = `translate(${dx > 0 ? 600 : -600}px, -40px) rotate(${dx > 0 ? 24 : -24}deg)`;
      card.style.opacity = 0;
      setTimeout(() => go(1), 260);
    } else layoutDeck();
  };
  deck.addEventListener('pointerup', endDrag);
  deck.addEventListener('pointercancel', endDrag);

  /* ---------- Manifesto palavra a palavra ---------- */
  const man = $('[data-words]');
  man.innerHTML = man.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span> `).join('');
  const words = $$('.w', man);

  /* ---------- Método · rolagem horizontal ---------- */
  const method = $('.method');
  const rail = $('.method-rail');
  const wide = matchMedia('(min-width: 921px)');

  function onScroll() {
    // manifesto
    const r = man.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const lit = Math.round(prog * words.length);
    words.forEach((w, i) => w.classList.toggle('is-lit', i < lit || reduce));

    // método
    if (wide.matches) {
      const mr = method.getBoundingClientRect();
      const span = method.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -mr.top / span));
      const max = rail.scrollWidth - innerWidth;
      rail.style.transform = `translate3d(${-max * p}px,0,0)`;
      method.style.setProperty('--mp', p);
    } else rail.style.transform = '';
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Tabela de cuidados ---------- */
  const CARE = [
    { s: 'Or', n: 'Ortopedia', g: 'dor', img: 'joelho', t: 'Consulta com ortopedista para investigar a origem da dor em coluna, ombro, quadril, joelho, mãos e pés. É a porta de entrada do plano de tratamento.', i: ['Dor articular', 'Lesões', 'Artrose', 'Coluna'] },
    { s: 'Fi', n: 'Fisioterapia', g: 'mov', img: 'fisio', t: 'Reabilitação individualizada para recuperar movimento, força e confiança — de uma entorse ao pós-operatório.', i: ['Pós-cirúrgico', 'Entorses', 'Tendinites', 'Lombalgia'] },
    { s: 'Rp', n: 'RPG', g: 'mov', img: 'rpg', t: 'Reeducação Postural Global: trabalha cadeias musculares inteiras para corrigir compensações e aliviar a sobrecarga da coluna.', i: ['Postura', 'Hérnia de disco', 'Escoliose', 'Cervicalgia'] },
    { s: 'Os', n: 'Osteopatia', g: 'dor', img: 'osteo', t: 'Terapia manual que avalia o corpo como um sistema e devolve mobilidade a articulações, músculos e fáscias.', i: ['Dor lombar', 'Tensão cervical', 'Dor de cabeça tensional'] },
    { s: 'Pi', n: 'Pilates', g: 'prev', img: 'pilates', t: 'Fortalecimento do centro do corpo com controle e respiração. Ideal para prevenir recaídas e melhorar a postura.', i: ['Core', 'Prevenção', 'Gestantes', 'Mobilidade'] },
    { s: 'Ac', n: 'Acupuntura', g: 'dor', img: 'acupuntura', t: 'Agulhas finas em pontos específicos ajudam a modular a dor e reduzir tensões musculares, como complemento ao tratamento.', i: ['Dor crônica', 'Ansiedade', 'Fibromialgia'] },
    { s: 'Oc', n: 'Ondas de choque', g: 'dor', img: 'ondas', t: 'Ondas acústicas estimulam a regeneração de tendões e tecidos. Sessões rápidas, sem cortes e sem anestesia.', i: ['Fascite plantar', 'Tendinite de ombro', 'Epicondilite', 'Calcificações'] },
    { s: 'Mg', n: 'Magneto­terapia', g: 'dor', img: 'fisio2', t: 'Campos magnéticos de baixa frequência auxiliam na redução de inflamação e na consolidação de tecidos.', i: ['Inflamação', 'Consolidação óssea', 'Dor articular'] },
    { s: 'Lm', n: 'Liberação miofascial', g: 'dor', img: 'osteo', t: 'Técnicas manuais e instrumentais que soltam pontos de tensão e devolvem elasticidade à musculatura.', i: ['Contraturas', 'Pontos-gatilho', 'Atletas'] },
    { s: 'Ap', n: 'Avaliação postural', g: 'mov', img: 'consulta', t: 'Análise detalhada da postura e dos movimentos para entender por que a dor aparece — e o que corrigir primeiro.', i: ['Trabalho sentado', 'Uso de celular', 'Assimetrias'] },
    { s: 'Es', n: 'Ortopedia do esporte', g: 'mov', img: 'corrida', t: 'Prevenção, tratamento de lesões e retorno seguro ao beach tennis, à corrida, ao ciclismo e à academia.', i: ['Beach tennis', 'Corrida', 'Ciclismo', 'Musculação'] },
    { s: 'Rg', n: 'Terapias regenerativas', g: 'mov', img: 'raiox', t: 'Tratamentos que estimulam a recuperação do próprio tecido. Antes de qualquer indicação, explicamos o que cada técnica realmente faz.', i: ['Artrose', 'Lesões de cartilagem', 'Tendinopatias'] },
    { s: 'Tb', n: 'Toxina botulínica', g: 'dor', img: 'toxina', t: 'Aplicações com finalidade terapêutica — para dores musculares, enxaqueca e bruxismo — e também estética.', i: ['Enxaqueca', 'Bruxismo', 'Espasticidade', 'Estética'] },
    { s: 'Vi', n: 'Vitaminas injetáveis', g: 'prev', img: 'medico', t: 'Reposição orientada por exames quando há deficiência. A via injetável age diferente do comprimido em muitos casos.', i: ['Formigamento', 'Cansaço', 'Deficiência de B12 e D'] },
    { s: 'Nu', n: 'Nutrição', g: 'prev', img: 'nutricao', t: 'Alimentação anti-inflamatória, controle de peso e saúde óssea. O que você come também influencia a dor.', i: ['Inflamação', 'Osteoporose', 'Peso', 'Performance'] },
    { s: 'Ps', n: 'Psicologia', g: 'mente', img: 'psico', t: 'Cuidado que vai além do físico: dor crônica, ansiedade e estresse caminham juntos e precisam ser tratados juntos.', i: ['Dor crônica', 'Ansiedade', 'Estresse', 'Sono'] },
    { s: '60+', n: 'Academia Ortolago 60+', g: 'prev', img: 'senior', wide: true, t: 'Treinos de força, equilíbrio e autonomia para quem tem 60 anos ou mais, acompanhados pela mesma equipe que cuida da sua dor.', i: ['Força', 'Equilíbrio', 'Prevenção de quedas', 'Socialização'] }
  ];
  const GROUPS = { dor: 'Aliviar a dor', mov: 'Recuperar movimento', prev: 'Prevenir', mente: 'Corpo e mente' };
  const table = $('#care-table');
  table.innerHTML = CARE.map((c, i) => `
    <button class="el${c.wide ? ' is-wide' : ''}" data-group="${c.g}" data-i="${i}" aria-label="${c.n}: ver detalhes">
      <span class="el-num">${String(i + 1).padStart(2, '0')}</span><i class="el-dot"></i>
      <span class="el-sym">${c.s}</span><span class="el-name">${c.n}</span>
    </button>`).join('');
  table.insertAdjacentHTML('afterend', `<div class="legend">${Object.entries(GROUPS).map(([k, v]) =>
    `<span><i style="background:${{ dor: 'var(--pain)', mov: 'var(--turq)', prev: '#5AAE8E', mente: '#8D7BC8' }[k]}"></i>${v}</span>`).join('')}</div>`);

  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-selected', x === b));
    const f = b.dataset.filter;
    $$('.el', table).forEach(el => el.classList.toggle('is-dim', f !== 'all' && el.dataset.group !== f));
  }));

  const drawer = $('#drawer');
  let lastFocus = null;
  function openDrawer(i) {
    const c = CARE[i];
    $('#drawer-img').src = `assets/img/${c.img}.jpg`;
    $('#drawer-img').alt = c.n;
    $('#drawer-symbol').textContent = c.s;
    $('#drawer-title').textContent = c.n;
    $('#drawer-text').textContent = c.t;
    $('#drawer-list').innerHTML = c.i.map(x => `<li>${x}</li>`).join('');
    $('#drawer-cta').dataset.motivo = c.s === '60+' ? 'academia' : c.g === 'mente' ? 'mente' : '';
    lastFocus = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', false);
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.drawer-close').focus(), 50);
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', true);
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  }
  table.addEventListener('click', e => { const el = e.target.closest('.el'); if (el) openDrawer(+el.dataset.i); });
  $$('[data-close-drawer]').forEach(b => b.addEventListener('click', closeDrawer));

  /* ---------- Academia · equilíbrio ---------- */
  const academy = $('.academy');
  const bw = $$('.balance-word');
  if (!reduce) [-26, 18, -10].forEach((t, i) => bw[i].style.setProperty('--tilt', t));
  new IntersectionObserver((en, ob) => en.forEach(e => {
    if (e.isIntersecting) {
      academy.classList.add('is-balanced');
      bw.forEach(w => w.style.setProperty('--tilt', 0));
      ob.disconnect();
    }
  }), { threshold: .45 }).observe(academy);

  /* ---------- Esporte · painéis ---------- */
  const panels = $$('.panel');
  const openPanel = p => panels.forEach(x => x.classList.toggle('is-open', x === p));
  panels.forEach(p => {
    p.addEventListener('click', () => openPanel(p));
    p.addEventListener('focus', () => openPanel(p));
    p.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && openPanel(p));
  });

  /* ---------- Unidades ---------- */
  function showUnit(key) {
    const u = UNITS[key];
    $$('.unit-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.unit === key));
    $$('.pin').forEach(p => p.classList.toggle('is-active', p.dataset.unit === key));
    const card = $('.unit-card');
    card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
    $('.unit-name').textContent = u.full;
    $('.unit-desc').textContent = u.desc;
    $('.unit-phone').textContent = u.phone;
    const wa = $('.unit-wa');
    wa.href = `https://wa.me/${u.wa}?text=${encodeURIComponent('Olá, Ortolago! Vim pelo site e gostaria de agendar uma avaliação.')}`;
    wa.lastChild.textContent = `Falar com ${key === 'eptg' ? 'a EPTG' : 'o ' + u.name}`;
    $('.unit-map').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.maps)}`;
    $('.map').dataset.unit = key;
  }
  $$('.unit-tabs button').forEach(b => b.addEventListener('click', () => showUnit(b.dataset.unit)));
  $$('.pin').forEach(p => p.addEventListener('click', () => showUnit(p.dataset.unit)));
  showUnit('norte');

  /* ---------- Chat ---------- */
  const QA = [
    ['Preciso de pedido médico para a fisioterapia?', 'Não necessariamente. Você pode começar com uma avaliação aqui mesmo — e, se for preciso, o nosso ortopedista entra no caso.'],
    ['Vocês atendem convênio?', 'Atendemos alguns convênios e também particular. Na ficha do site você marca que quer saber os valores e a unidade responde com as opções.'],
    ['Qual a diferença entre RPG e pilates?', 'O RPG corrige a postura trabalhando cadeias musculares inteiras, com o terapeuta conduzindo. O pilates fortalece e dá controle ao corpo. Muitas vezes, um prepara o outro.'],
    ['Ondas de choque doem?', 'Há um incômodo leve durante a aplicação, que dura poucos minutos. A intensidade é ajustada ao seu limite em cada sessão.'],
    ['Quem pode treinar na Academia 60+?', 'Pessoas a partir de 60 anos, em qualquer nível de condicionamento. Antes de começar, fazemos uma avaliação para montar um treino seguro.'],
    ['Em quanto tempo a dor melhora?', 'Depende da causa. Muitas pessoas sentem alívio nas primeiras sessões, mas o objetivo é que a dor não volte — por isso o plano inclui fortalecer e manter.']
  ];
  const feed = $('#chat-feed');
  const qWrap = $('#chat-questions');
  qWrap.innerHTML = QA.map((q, i) => `<button type="button" data-q="${i}">${q[0]}</button>`).join('');
  let busy = false;
  qWrap.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    busy = true;
    const [q, a] = QA[+b.dataset.q];
    b.disabled = true;
    feed.insertAdjacentHTML('beforeend', `<div class="bubble bubble-out">${q}</div>`);
    const typing = document.createElement('div');
    typing.className = 'bubble bubble-in typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    setTimeout(() => { feed.appendChild(typing); feed.scrollTop = feed.scrollHeight; }, 300);
    $('.phone-status').textContent = 'digitando…';
    setTimeout(() => {
      typing.remove();
      feed.insertAdjacentHTML('beforeend', `<div class="bubble bubble-in">${a}</div>`);
      feed.scrollTop = feed.scrollHeight;
      $('.phone-status').textContent = 'online';
      busy = false;
    }, reduce ? 300 : 1500);
    feed.scrollTop = feed.scrollHeight;
  });

  /* ==========================================================
     Formulário · ficha de triagem
     ========================================================== */
  const modal = $('#modal');
  const form = $('#flow');
  const stages = $$('.stage[data-stage]', form).filter(s => s.dataset.stage !== 'done');
  const bars = $$('.flow-bar i');
  const nextBtn = $('#next');
  const backBtn = $('#back');
  const fPain = $('#f-pain');
  let step = 1, waLink = '';

  const d = new Date();
  $('#ficha-date').textContent = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  function openModal(opts = {}) {
    if (drawer.classList.contains('is-open')) { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', true); }
    lastFocus = document.activeElement;
    if (opts.pain != null) { fPain.value = opts.pain; fPain.dataset.touched = '1'; }
    if (opts.motivo) {
      const map = { academia: 'Academia 60+', mente: 'Nutrição ou psicologia' };
      const r = $(`input[name="motivo"][value="${map[opts.motivo]}"]`);
      if (r && !form.classList.contains('is-done')) r.checked = true;
    }
    syncFicha();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', false);
    document.body.style.overflow = 'hidden';
    setTimeout(() => (form.classList.contains('is-done') ? $('#done-wa') : $('.stage.is-active input'))?.focus(), 80);
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', true);
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  }
  $$('[data-open-form]').forEach(b => b.addEventListener('click', () => (userTouched = true) && openModal({
    pain: b.hasAttribute('data-from-scale') ? +pain.value : null,
    motivo: b.dataset.motivo
  })));
  $$('[data-close-modal]').forEach(b => b.addEventListener('click', closeModal));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('is-open')) closeModal();
    else if (drawer.classList.contains('is-open')) closeDrawer();
  });
  // mantém o foco dentro do diálogo aberto
  addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const box = modal.classList.contains('is-open') ? $('.modal-box') : drawer.classList.contains('is-open') ? $('.drawer-panel') : null;
    if (!box) return;
    const f = $$('button, a[href], input, [tabindex]:not([tabindex="-1"])', box).filter(x => x.offsetParent !== null && !x.disabled);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });

  const val = n => form.querySelector(`input[name="${n}"]:checked`)?.value || '';
  const vals = n => $$(`input[name="${n}"]:checked`, form).map(i => i.value);

  function syncFicha() {
    const set = (k, v) => {
      const row = $(`.ficha-list [data-k="${k}"]`);
      row.querySelector('dd').textContent = v || '—';
      row.classList.toggle('is-filled', !!v);
    };
    set('motivo', val('motivo'));
    set('regiao', vals('regiao').join(', '));
    set('tempo', val('tempo'));
    set('unidade', val('unidade') ? UNITS[val('unidade')].name + (val('periodo') ? ` · ${val('periodo').toLowerCase()}` : '') : '');
    set('nome', $('#f-nome').value.trim());
    const p = +fPain.value;
    $('#f-pain-val').textContent = p;
    $('#f-pain-word').textContent = painWord(p);
    const touched = fPain.dataset.touched || step > 2;
    $('#meter-num').textContent = touched ? p : '–';
    $('#meter-word').textContent = touched ? painWord(p) : 'a definir';
    if (step === 5) renderPreview();
    const fg = $('#meter-fg');
    fg.style.strokeDashoffset = touched ? 326.7 * (1 - p / 10) : 326.7;
    fg.style.stroke = p >= 7 ? 'var(--pain)' : p >= 4 ? '#E3A2AE' : 'var(--turq)';
  }
  form.addEventListener('input', e => { if (e.target === fPain) fPain.dataset.touched = '1'; syncFicha(); clearErr(); });
  form.addEventListener('change', syncFicha);

  // máscara de telefone
  $('#f-tel').addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) v = `(${v.slice(0, 2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}`;
    else if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    else if (v.length) v = `(${v}`;
    e.target.value = v;
  });

  function clearErr() { $$('.err', form).forEach(x => x.classList.remove('is-shown')); $$('.field', form).forEach(x => x.classList.remove('has-error')); }
  function showErr(n) { const e = $(`[data-err="${n}"]`); e.classList.remove('is-shown'); void e.offsetWidth; e.classList.add('is-shown'); }

  function valid(n) {
    if (n === 1) return !!val('motivo');
    if (n === 2) return vals('regiao').length > 0;
    if (n === 3) return !!val('tempo');
    if (n === 4) return !!val('unidade');
    if (n === 5) {
      const okN = $('#f-nome').value.trim().length >= 2;
      const okT = $('#f-tel').value.replace(/\D/g, '').length >= 10;
      $('#f-nome').parentElement.classList.toggle('has-error', !okN);
      $('#f-tel').parentElement.classList.toggle('has-error', !okT);
      return okN && okT;
    }
    return true;
  }

  function show(n, back = false) {
    step = n;
    stages.forEach(s => s.classList.remove('is-active', 'is-back'));
    const s = stages[n - 1];
    s.classList.add('is-active');
    if (back) s.classList.add('is-back');
    $('#step-num').textContent = n;
    bars.forEach((b, i) => b.classList.toggle('is-done', i < n));
    $('.flow-nav').classList.toggle('has-back', n > 1);
    nextBtn.innerHTML = n === 5 ? '<svg><use href="#wa"/></svg>Enviar<span class="hide-sm">&nbsp;pelo WhatsApp</span>' : 'Continuar';
    nextBtn.classList.toggle('btn-wa', n === 5);
    syncFicha();
    setTimeout(() => s.querySelector('input')?.focus({ preventScroll: true }), 60);
  }

  nextBtn.addEventListener('click', () => {
    clearErr();
    if (!valid(step)) return showErr(step);
    if (step < 5) return show(step + 1);
    finish();
  });
  backBtn.addEventListener('click', () => { clearErr(); if (step > 1) show(step - 1, true); });
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); nextBtn.click(); } });
  // avança sozinho na etapa 1 ao escolher
  $$('input[name="motivo"]').forEach(r => r.addEventListener('change', () => setTimeout(() => step === 1 && show(2), 380)));

  function buildLines() {
    const u = UNITS[val('unidade')];
    const nome = $('#f-nome').value.trim();
    return [
      `Olá, Ortolago! Vim pelo site e preenchi a ficha de triagem.`,
      ``,
      `*Nome:* ${nome || '…'}`,
      `*WhatsApp:* ${$('#f-tel').value || '…'}`,
      `*Motivo:* ${val('motivo')}`,
      `*Região:* ${vals('regiao').join(', ')}`,
      `*Intensidade da dor:* ${fPain.value}/10 (${painWord(+fPain.value)})`,
      `*Há quanto tempo:* ${val('tempo')}`,
      val('antes') ? `*Já tratou antes:* ${val('antes')}` : null,
      `*Unidade:* ${u ? u.name : ''}`,
      val('periodo') ? `*Melhor período:* ${val('periodo')}` : null,
      $('input[name="convenio"]').checked ? `Quero saber sobre convênios e valores.` : null,
      ``,
      `Podem me ajudar a agendar uma avaliação?`
    ].filter(l => l !== null);
  }
  const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function renderPreview() {
    $('#preview').innerHTML = buildLines().map(l => esc(l).replace(/\*(.+?)\*/g, '<b>$1</b>')).join('\n');
  }

  function finish() {
    const u = UNITS[val('unidade')];
    const nome = $('#f-nome').value.trim();
    const lines = buildLines();
    waLink = `https://wa.me/${u.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
    $('#done-name').textContent = nome.split(' ')[0];
    $('#done-unit').textContent = u.name;
    $('#done-wa').href = waLink;
    form.classList.add('is-done');
    stages.forEach(s => s.classList.remove('is-active'));
    const done = $('.stage-done');
    done.classList.add('is-active');
    done.focus();
    window.open(waLink, '_blank', 'noopener');
  }

  $('#restart').addEventListener('click', () => {
    form.reset();
    delete fPain.dataset.touched;
    form.classList.remove('is-done');
    $('.stage-done').classList.remove('is-active');
    show(1);
  });

  show(1);
})();
