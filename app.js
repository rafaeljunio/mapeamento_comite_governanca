// ---------- Configuração ----------
// Comitês: o que tem angle === null é o núcleo; os demais orbitam ao redor.
const COMMITTEES = [
  { name: 'Gestão Administrativa',   label: ['Gestão', 'Administrativa'], color: '#0072B2', text: '#FFFFFF', angle: null },
  { name: 'Capacitação',             label: ['Capacitação'],              color: '#E69F00', text: '#1A1A1A', angle: -135 },
  { name: 'Comunicação e Informação', label: ['Comunicação', 'e Informação'], color: '#56B4E9', text: '#1A1A1A', angle: -45 },
  { name: 'Técnico-Científico',      label: ['Técnico-', 'Científico'],   color: '#CC79A7', text: '#1A1A1A', angle: 45 },
  { name: 'Sustentabilidade',        label: ['Sustenta-', 'bilidade'],    color: '#009E73', text: '#1A1A1A', angle: 135 },
];

const C = 500;            // centro do diagrama
const ORBIT = 330;        // distância centro → satélites
const R_NUCLEUS = 74;     // raio do círculo do núcleo
const R_SAT = 60;         // raio dos círculos satélites
const RING_NUCLEUS = 112; // raio do anel de pessoas no núcleo
const RING_SAT = 104;     // raio do anel de pessoas nos satélites
const R_PERSON = 21;      // raio da bolinha de cada pessoa
const ROLE_ORDER = { 'Líder': 0, 'Suplente': 1 };

// ---------- Dados ----------
const members = window.MEMBROS_COMITES || [];
const byName = Object.fromEntries(COMMITTEES.map(c => [c.name, c]));

const membersOf = name => members
  .filter(m => m.comite === name)
  .sort((a, b) => (ROLE_ORDER[a.funcao] ?? 2) - (ROLE_ORDER[b.funcao] ?? 2));

const otherCommittees = m => members
  .filter(o => o.comite !== m.comite && (m.email
    ? o.email.toLowerCase() === m.email.toLowerCase()
    : o.nome === m.nome))
  .map(o => byName[o.comite])
  .filter(Boolean);

function initials(name) {
  const p = name.split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w));
  return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

// ---------- SVG helpers ----------
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
const polar = (p, r, deg) => {
  const a = deg * Math.PI / 180;
  return { x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) };
};
const posOf = c => c.angle === null ? { x: C, y: C } : polar({ x: C, y: C }, ORBIT, c.angle);

function asButton(g, label, onActivate) {
  g.setAttribute('role', 'button');
  g.setAttribute('tabindex', '0');
  g.setAttribute('aria-label', label);
  g.addEventListener('click', onActivate);
  g.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate(); }
  });
}

// ---------- Diagrama ----------
const svg = document.getElementById('network');
let selected = null;
const groups = {};
const spokes = {};

function draw() {
  const nucleus = COMMITTEES.find(c => c.angle === null);
  const satellites = COMMITTEES.filter(c => c.angle !== null);

  // órbitas decorativas
  [45, -45].forEach((rot, i) => el('ellipse', {
    cx: C, cy: C, rx: ORBIT, ry: 150, class: 'orbit fade',
    transform: `rotate(${rot} ${C} ${C})`, style: `animation-delay:${.1 + i * .2}s`,
  }, svg));

  // ligações núcleo → satélites
  satellites.forEach((c, i) => {
    const p = posOf(c);
    spokes[c.name] = el('line', {
      x1: C, y1: C, x2: p.x, y2: p.y, stroke: c.color, class: 'spoke draw', opacity: .75,
      style: `--len:${ORBIT};animation-delay:${.3 + i * .1}s`,
    }, svg);
  });

  [nucleus, ...satellites].forEach((c, i) => drawCommittee(c, i));
}

function drawCommittee(c, index) {
  const isNucleus = c.angle === null;
  const p = posOf(c);
  const list = membersOf(c.name);
  const r = isNucleus ? R_NUCLEUS : R_SAT;
  const ring = isNucleus ? RING_NUCLEUS : RING_SAT;
  const start = isNucleus ? -90 : c.angle + 180 + 360 / list.length / 2;
  const delay = .5 + index * .12;
  const origin = `transform-origin:${p.x}px ${p.y}px`;

  const g = groups[c.name] = el('g', { class: 'group' }, svg);
  el('circle', { cx: p.x, cy: p.y, r: ring, fill: 'none', stroke: c.color, 'stroke-opacity': .45, 'stroke-width': 1.5 }, g);

  // círculo do comitê (clicável: destaca o comitê)
  const btn = el('g', { class: 'btn committee pop', style: `${origin};animation-delay:${delay - .2}s` }, g);
  asButton(btn, `Comitê de ${c.name}, ${list.length} membros`, () => select(selected === c.name ? null : c.name));
  el('circle', { cx: p.x, cy: p.y, r: r + 9, 'stroke-width': 3, class: 'ring-focus' }, btn);
  el('circle', { cx: p.x, cy: p.y, r, fill: c.color }, btn);
  const t = el('text', { x: p.x, y: p.y, 'text-anchor': 'middle', fill: c.text, 'font-size': isNucleus ? 17 : 15, class: 'committee-label' }, btn);
  c.label.forEach((line, n) => {
    el('tspan', { x: p.x, dy: n === 0 ? -(c.label.length - 1) * 9 - 2 : 18 }, t).textContent = line;
  });
  const count = el('tspan', { x: p.x, dy: 20, 'font-size': 12, 'font-weight': 600, opacity: .85 }, t);
  count.textContent = `${list.length} membros`;

  // bolinhas das pessoas
  list.forEach((m, n) => {
    const q = polar(p, ring, start + 360 / list.length * n);
    const leader = m.funcao === 'Líder';
    const deputy = m.funcao === 'Suplente';
    const wrap = el('g', { class: 'pop', style: `transform-origin:${q.x}px ${q.y}px;animation-delay:${delay + n * .03}s` }, g);
    const b = el('g', { class: 'btn person', style: `transform-origin:${q.x}px ${q.y}px` }, wrap);
    asButton(b, `${m.nome}, ${m.funcao}, ${m.escritorio}`, () => openModal(m));
    el('title', {}, b).textContent = `${m.nome} — ${m.funcao}`;
    el('circle', { cx: q.x, cy: q.y, r: 27, 'stroke-width': 2.5, class: 'ring-focus' }, b);
    el('circle', {
      cx: q.x, cy: q.y, r: R_PERSON, stroke: c.color,
      'stroke-width': deputy ? 4 : 3,
      ...(deputy && { 'stroke-dasharray': '4 3' }),
      ...(leader ? { fill: c.color } : { class: 'bg' }),
    }, b);
    const txt = el('text', {
      x: q.x, y: q.y + 4.5, 'text-anchor': 'middle',
      ...(leader ? { fill: c.text, 'font-size': 12.5, 'font-weight': 700 } : { class: 'txt' }),
    }, b);
    txt.textContent = initials(m.nome);
  });
}

function select(name) {
  selected = name;
  for (const c of COMMITTEES) {
    const dim = selected !== null && selected !== c.name;
    groups[c.name].classList.toggle('dimmed', dim);
    groups[c.name].querySelector('.committee').classList.toggle('active', selected === c.name);
    groups[c.name].querySelector('.committee').setAttribute('aria-pressed', selected === c.name);
    if (spokes[c.name]) spokes[c.name].setAttribute('opacity', dim ? .2 : .75);
  }
}

// ---------- Modal ----------
const modal = document.getElementById('modal');
const $ = id => document.getElementById(id);
let lastFocus = null;

function openModal(m) {
  const c = byName[m.comite];
  lastFocus = document.activeElement;

  const head = $('mHead');
  head.style.background = c.color;
  head.style.color = c.text;
  $('mAvatar').textContent = initials(m.nome);
  $('mName').textContent = m.nome;
  $('mCommittee').textContent = `Comitê de ${c.name}`;
  $('mRole').textContent = m.funcao;
  $('mOffice').textContent = m.escritorio || 'Não informado';

  const email = $('mEmail');
  email.replaceChildren();
  if (m.email) {
    const box = document.createElement('div');
    box.className = 'email';
    const a = document.createElement('a');
    a.href = `mailto:${m.email}`;
    a.textContent = m.email;
    const copy = document.createElement('button');
    copy.className = 'copy';
    copy.setAttribute('aria-label', 'Copiar email');
    copy.innerHTML = '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(m.email); toast('Email copiado'); }
      catch { toast('Não foi possível copiar o email'); }
    });
    box.append(a, copy);
    email.append(box);
  } else {
    email.textContent = 'Não informado';
  }

  const others = otherCommittees(m);
  $('mAlso').hidden = others.length === 0;
  $('mAlsoList').replaceChildren(...others.map(o => {
    const li = document.createElement('li');
    li.textContent = o.name;
    li.style.background = o.color;
    li.style.color = o.text;
    return li;
  }));

  modal.hidden = false;
  $('mClose').focus();
}

function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  lastFocus?.focus();
}

let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

$('mClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

draw();
