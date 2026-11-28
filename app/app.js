// Home Ledger — rendering, editing, totals math, hash routing.
// One job: turn the household's numbers into four working pages and keep
// every figure on screen consistent with the numbers the user types.
import { EXAMPLE, CATEGORIES, GUIDE, MONTHS } from './data.js';

const STORE_KEY = 'home-ledger-v1';
// The query lives inside the hash (e.g. #/plan?stage=plan-edit), so parse
// it out of location.hash — location.search is empty for hash routes.
// ?stage=plan-edit stages the planner screenshot (Dining out $240 -> $200)
// in memory only; staged loads never write to localStorage.
const hashParts = (location.hash.replace(/^#/, '') || '/').split('?');
const params = new URLSearchParams(hashParts[1] || '');
let stagedMode = params.get('stage') === 'plan-edit';

const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const ordinal = (d) => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');

function defaultState() {
  return {
    income: EXAMPLE.income,
    expenses: EXAMPLE.expenses.map((e) => ({ ...e })),
    paid: {},
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    const state = defaultState();
    if (Number.isFinite(saved.income) && saved.income > 0) state.income = saved.income;
    if (Array.isArray(saved.expenses)) {
      state.expenses = saved.expenses
        .filter((e) => e && typeof e.name === 'string' && Number.isFinite(e.amount) && CATEGORIES[e.category])
        .map((e) => ({ id: String(e.id), name: String(e.name).slice(0, 40), amount: Math.max(0, Math.round(e.amount)), category: e.category }));
    }
    if (saved.paid && typeof saved.paid === 'object') state.paid = saved.paid;
    return state;
  } catch {
    return defaultState();
  }
}

let state = loadState();
if (stagedMode) {
  const dining = state.expenses.find((e) => e.id === 'dining');
  if (dining) dining.amount = 200;
}

function save() {
  if (stagedMode) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch { /* private mode: edits still work for the session */ }
}

function totals() {
  const byCat = { needs: 0, wants: 0, savings: 0 };
  for (const e of state.expenses) byCat[e.category] += e.amount;
  const spent = byCat.needs + byCat.wants;
  const saved = byCat.savings;
  return { byCat, spent, saved, left: state.income - spent - saved };
}

function pctOfIncome(amount) {
  return state.income > 0 ? (amount / state.income) * 100 : 0;
}

function goalMonthly(goalId) {
  const row = state.expenses.find((e) => e.id === goalId);
  return row ? row.amount : 0;
}

function monthsLeft(goal) {
  const monthly = goalMonthly(goal.id);
  if (monthly <= 0) return null;
  const remaining = goal.target - goal.have;
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / monthly);
}

function monthLabel(monthsAhead) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1);
  return MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}
// --- shared bits ---

function donutHTML(t) {
  const n = pctOfIncome(t.byCat.needs);
  const w = pctOfIncome(t.byCat.wants);
  const s = pctOfIncome(t.byCat.savings);
  const total = n + w + s;
  const scale = total > 100 ? 100 / total : 1;
  const a = n * scale, b = w * scale, c = s * scale;
  const gradient = `conic-gradient(${CATEGORIES.needs.color} 0 ${a}%, ${CATEGORIES.wants.color} ${a}% ${a + b}%, ${CATEGORIES.savings.color} ${a + b}% ${a + b + c}%, #e3ddcb ${a + b + c}% 100%)`;
  const legend = Object.keys(CATEGORIES).map((key) => {
    const v = t.byCat[key];
    return `<div class="legend-row"><span class="swatch" style="background:${CATEGORIES[key].color}"></span>${CATEGORIES[key].label} <b>${money(v)}</b> · ${pctOfIncome(v).toFixed(0)}% <span class="muted">guide ${GUIDE[key]}%</span></div>`;
  }).join('');
  return `<div class="donut-wrap">
    <div class="donut" style="background:${gradient}"><div class="donut-hole"><span>${Math.round(n)} / ${Math.round(w)} / ${Math.round(s)}</span><small>needs / wants / savings</small></div></div>
    <div class="legend">${legend}</div>
  </div>`;
}

function overviewCards(t) {
  const card = (label, value, note) => `<div class="card stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
  return `<div class="cards">
    ${card('Take-home', money(state.income), 'per month, after tax')}
    ${card('Spent', money(t.spent), 'needs + wants')}
    ${card('Saved', money(t.saved), pctOfIncome(t.saved).toFixed(0) + '% of take-home')}
    ${card('Left over', money(t.left), t.left === 0 ? 'every dollar has a job' : t.left > 0 ? 'unassigned — give it a job' : 'over budget — trim something')}
  </div>`;
}

function categoryBars(t) {
  return Object.keys(CATEGORIES).map((key) => {
    const v = t.byCat[key];
    const rows = state.expenses.filter((e) => e.category === key)
      .map((e) => `<div class="bar-row"><span>${esc(e.name)}</span><span class="num">${money(e.amount)}</span></div>`).join('');
    return `<div class="cat-block">
      <div class="card-title"><span class="swatch" style="background:${CATEGORIES[key].color}"></span>${CATEGORIES[key].label} — ${money(v)} <span class="muted">(${pctOfIncome(v).toFixed(1)}% · guide ${GUIDE[key]}%)</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, pctOfIncome(v))}%;background:${CATEGORIES[key].color}"></div></div>
      ${rows}
    </div>`;
  }).join('');
}

function billsDueSoon() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = EXAMPLE.bills.map((b) => {
    let d = new Date(now.getFullYear(), now.getMonth(), b.day);
    if (d < today) d = new Date(now.getFullYear(), now.getMonth() + 1, b.day);
    return { ...b, date: d };
  }).sort((a, b) => a.date - b.date);
  const week = upcoming.filter((b) => (b.date - today) / 86400000 <= 7);
  const show = week.length ? week : upcoming.slice(0, 1);
  const items = show.map((b) => `<li><b>${esc(b.name)}</b> — ${money(b.amount)} <span class="muted">due ${ordinal(b.date.getDate())} ${MONTHS[b.date.getMonth()]}</span></li>`).join('');
  return `<div class="card strip"><div class="card-title">Bills due in the next 7 days</div><ul class="bills-soon">${items}</ul><a href="#/bills">See all bills &rarr;</a></div>`;
}

// --- pages ---

function renderDashboard() {
  const t = totals();
  return `<h1>November budget, at a glance</h1>
  <p class="lede">Example household — take-home ${money(state.income)} a month. Needs run hot at ${pctOfIncome(t.byCat.needs).toFixed(0)}% (housing is the squeeze), wants are lean at ${pctOfIncome(t.byCat.wants).toFixed(0)}%, savings are strong at ${pctOfIncome(t.byCat.savings).toFixed(0)}%.</p>
  ${overviewCards(t)}
  <div class="grid-2">
    <div class="card"><div class="card-title">Where the money goes</div>${categoryBars(t)}</div>
    <div>
      <div class="card"><div class="card-title">Against the 50 / 30 / 20 guide</div>${donutHTML(t)}
        <p class="fine">The guide says 50% needs, 30% wants, 20% savings. This household spends more on needs and less on wants — and still saves nearly a third. Drag the numbers in the <a href="#/plan">Planner</a> and watch this gauge move.</p></div>
      ${billsDueSoon()}
    </div>
  </div>
  <div class="card note"><div class="card-title">How this household budgets</div>
    <p>Every dollar gets a job before the month starts: needs first, then a fixed savings transfer on payday, then wants with what is left. The 50/30/20 rule is the yardstick, not a law — a household with high rent can still be healthy if savings stay above 20%. Review the plan once a month and move any leftover into the emergency fund.</p></div>`;
}

function renderPlanner() {
  const t = totals();
  const sections = Object.keys(CATEGORIES).map((key) => {
    const rows = state.expenses.filter((e) => e.category === key).map((e) => `
      <div class="plan-row">
        <span class="plan-name">${esc(e.name)}</span>
        <label>$ <input type="number" min="0" step="5" inputmode="numeric" value="${e.amount}" data-expense="${e.id}" aria-label="${esc(e.name)} amount"></label>
        <button class="btn small" data-remove="${e.id}" aria-label="Remove ${esc(e.name)}">&times;</button>
      </div>`).join('');
    return `<div class="card"><div class="card-title"><span class="swatch" style="background:${CATEGORIES[key].color}"></span>${CATEGORIES[key].label} — <span class="num" data-subtotal="${key}">${money(t.byCat[key])}</span></div>${rows || '<p class="muted">Nothing here yet — add one below.</p>'}</div>`;
  }).join('');
  return `<h1>Planner</h1>
  <p class="lede">Type a number and everything recomputes — totals, the gauge, the goals. Your edits are saved in this browser.</p>
  <div class="grid-2">
    <div>
      <div class="card"><div class="card-title">Take-home pay</div>
        <label class="income-line">$ <input type="number" min="0" step="10" inputmode="numeric" value="${state.income}" data-income aria-label="Monthly take-home pay"> <span class="muted">per month</span></label></div>
      ${sections}
      <div class="card"><div class="card-title">Add an expense</div>
        <div class="add-row">
          <input type="text" id="new-name" placeholder="Name, e.g. Streaming" maxlength="40" aria-label="New expense name">
          <label>$ <input type="number" id="new-amount" min="0" step="5" placeholder="0" aria-label="New expense amount"></label>
          <select id="new-category" aria-label="New expense category">
            ${Object.keys(CATEGORIES).map((k) => `<option value="${k}">${CATEGORIES[k].label}</option>`).join('')}
          </select>
          <button class="btn" id="add-expense">Add</button>
        </div></div>
      <button class="btn ghost" id="reset-example">Reset to the example</button>
    </div>
    <div>
      <div class="card sticky"><div class="card-title">Against the 50 / 30 / 20 guide</div>${donutHTML(t)}
        <div class="totals">
          <div class="total-row"><span>Spent (needs + wants)</span><b class="num" data-total="spent">${money(t.spent)}</b></div>
          <div class="total-row"><span>Saved</span><b class="num" data-total="saved">${money(t.saved)}</b></div>
          <div class="total-row big"><span>Left over</span><b class="num" data-total="left">${money(t.left)}</b></div>
        </div></div>
    </div>
  </div>`;
}

function renderGoals() {
  const cards = EXAMPLE.goals.map((g) => {
    const monthly = goalMonthly(g.id);
    const months = monthsLeft(g);
    const progress = Math.min(100, (g.have / g.target) * 100);
    const line = months === null
      ? 'Set a monthly amount in the Planner to see when you get there.'
      : months === 0
        ? 'Fully funded — well done.'
        : `At ${money(monthly)}/month you get there in ${months} month${months === 1 ? '' : 's'} (${monthLabel(months)}).`;
    return `<div class="card goal">
      <div class="card-title">${esc(g.name)}</div>
      <div class="goal-nums"><b class="num">${money(g.have)}</b><span class="muted"> of ${money(g.target)} saved</span></div>
      <div class="bar-track tall"><div class="bar-fill" style="width:${progress}%;background:${CATEGORIES.savings.color}"></div></div>
      <div class="goal-meta">${progress.toFixed(0)}% there · ${money(monthly)}/month from the plan</div>
      <p>${line}</p>
    </div>`;
  }).join('');
  return `<h1>Savings goals</h1>
  <p class="lede">Three goals, one savings pot of ${money(totals().saved)} a month. Change a monthly amount in the <a href="#/plan">Planner</a> and these dates move with it.</p>
  <div class="cards goals">${cards}</div>`;
}

function renderBills() {
  const total = EXAMPLE.bills.reduce((s, b) => s + b.amount, 0);
  const paidSum = EXAMPLE.bills.filter((b) => state.paid[b.id]).reduce((s, b) => s + b.amount, 0);
  const paidCount = EXAMPLE.bills.filter((b) => state.paid[b.id]).length;
  const rows = EXAMPLE.bills.map((b) => {
    const paid = !!state.paid[b.id];
    return `<tr class="${paid ? 'paid' : ''}">
      <td><input type="checkbox" data-bill="${b.id}" ${paid ? 'checked' : ''} aria-label="Mark ${esc(b.name)} paid"></td>
      <td>${esc(b.name)}</td><td>Due ${ordinal(b.day)}</td><td class="num">${money(b.amount)}</td>
    </tr>`;
  }).join('');
  return `<h1>Bills</h1>
  <p class="lede">Six bills a month, ${money(total)} in total. Tick a bill when it is paid — the total below keeps count.</p>
  <div class="card">
    <table class="bills">
      <thead><tr><th>Paid</th><th>Bill</th><th>Due</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals"><div class="total-row big"><span>Paid <span data-bill-count>${paidCount} of ${EXAMPLE.bills.length}</span> bills</span><b class="num" data-bill-paid>${money(paidSum)} of ${money(total)}</b></div></div>
    <div class="btn-row"><button class="btn" id="mark-all">Mark all paid</button><button class="btn ghost" id="reset-bills">Reset</button></div>
  </div>`;
}

// --- routing + events ---

const PAGES = { '/': renderDashboard, '/plan': renderPlanner, '/goals': renderGoals, '/bills': renderBills };
const app = document.getElementById('app');

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const [path, query] = hash.split('?');
  // Hash-only navigation does not reload the module, so re-apply the
  // staging hook on every route change, not just at load time.
  const q = new URLSearchParams(query || '');
  if (q.get('stage') === 'plan-edit') {
    stagedMode = true;
    const dining = state.expenses.find((e) => e.id === 'dining');
    if (dining) dining.amount = 200;
  }
  const render = PAGES[path] || PAGES['/'];
  app.innerHTML = render();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + (PAGES[path] ? path : '/'));
  });
  window.__shotReady = true;
}

app.addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.hasAttribute('data-income')) {
    state.income = Math.max(0, Math.round(Number(el.value) || 0));
    save();
    route();
    const again = app.querySelector('[data-income]');
    if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    return;
  }
  const expenseId = el.getAttribute('data-expense');
  if (expenseId) {
    const row = state.expenses.find((e) => e.id === expenseId);
    if (row) {
      row.amount = Math.max(0, Math.round(Number(el.value) || 0));
      save();
      refreshTotals();
    }
  }
});

function refreshTotals() {
  const t = totals();
  for (const key of Object.keys(CATEGORIES)) {
    const sub = app.querySelector(`[data-subtotal="${key}"]`);
    if (sub) sub.textContent = money(t.byCat[key]);
  }
  const set = (name, value) => { const el = app.querySelector(`[data-total="${name}"]`); if (el) el.textContent = money(value); };
  set('spent', t.spent); set('saved', t.saved); set('left', t.left);
  const donut = app.querySelector('.donut-wrap');
  if (donut) donut.outerHTML = donutHTML(t);
}

app.addEventListener('click', (ev) => {
  const removeId = ev.target.getAttribute('data-remove');
  if (removeId) {
    state.expenses = state.expenses.filter((e) => e.id !== removeId);
    save();
    route();
    return;
  }
  if (ev.target.id === 'add-expense') {
    const name = document.getElementById('new-name').value.trim();
    const amount = Math.max(0, Math.round(Number(document.getElementById('new-amount').value) || 0));
    const category = document.getElementById('new-category').value;
    if (!name) { document.getElementById('new-name').focus(); return; }
    state.expenses.push({ id: 'x' + Date.now().toString(36), name: name.slice(0, 40), amount, category });
    save();
    route();
    return;
  }
  if (ev.target.id === 'reset-example') {
    state = defaultState();
    try { localStorage.removeItem(STORE_KEY); } catch { /* ignore */ }
    route();
    return;
  }
  if (ev.target.id === 'mark-all') {
    for (const b of EXAMPLE.bills) state.paid[b.id] = true;
    save();
    route();
    return;
  }
  if (ev.target.id === 'reset-bills') {
    state.paid = {};
    save();
    route();
  }
});

app.addEventListener('change', (ev) => {
  const billId = ev.target.getAttribute('data-bill');
  if (billId) {
    state.paid[billId] = ev.target.checked;
    save();
    route();
  }
});

window.addEventListener('hashchange', route);
route();
