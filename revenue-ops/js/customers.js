// Customers section on the Forecasting & client management page: one row per
// customer company with its plan, workspaces, users, revenue and champion.

import { openContact } from './contact.js';
import { openUsers } from './company-users.js';
import { openExpected } from './expected-revenue.js';
import { CUSTOMERS, PLAN_NAMES } from './customer-list.js';
import { goalsOf, shareOut, workspacesOf } from './customer-workspaces.js';
import { billedThisYear } from './workspaces-data.js';
import { PRICE_TEXT } from './assumptions.js';
import { thisYear } from './forecasting.js';
import { rng } from '../../js/rng.js';
import { companyLink } from '../../js/companyPanel.js';

export { CUSTOMERS };

// SAMPLE DATA: the customers are real, and everything else here is made up (see customer-list.js).

// How many workspaces each customer has now and had 90 days ago, and how many people there use Profound.
const RECENT = 90;
CUSTOMERS.forEach((c) => {
  const list = workspacesOf(c);
  c.planName = PLAN_NAMES[c.plan];
  c.open = list.length;
  c.before = list.filter((w) => w.daysOpen >= RECENT).length;
  c.growth = c.before ? c.open / c.before : null; // null: all of them are new
  c.potential = Math.round(c.open / (c.share / 100));
  c.currentUsers = Math.round(4 + c.open * (0.3 + rng(`users-at-${c.company}`)() * 0.4));
});

// Expected revenue adds up to the graph's full-year forecast, and current revenue to what has come in so far
// this year, which grows through the day. Each customer's part is what its workspaces are billed.
function matchGraph(now = new Date()) {
  const totals = thisYear(now);
  const gone = (now.getDate() - 0.5) / new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(); // of this month
  const sum = (c, of) => workspacesOf(c).reduce((s, w) => s + of(w), 0);
  shareOut(totals.expected, CUSTOMERS.map((c) => sum(c, (w) => billedThisYear(w, true)))).forEach((v, i) => { CUSTOMERS[i].expected = v; });
  shareOut(totals.current, CUSTOMERS.map((c) => sum(c, (w) => billedThisYear(w) - w.price * (1 - gone)))).forEach((v, i) => { CUSTOMERS[i].current = v; });
  // The goal that brings in the most, for the column beside the name.
  CUSTOMERS.forEach((c) => { c.topGoal = goalsOf(c)[0]; c.topRevenue = c.topGoal.revenue; });
}
matchGraph();

const COLUMNS = [
  { key: 'company', label: 'Company', type: 'text' },
  { key: 'planName', label: 'Pricing', type: 'text' },
  { key: 'topRevenue', label: 'Goal driving the most revenue', type: 'num', money: true },
  { key: 'open', label: 'Workspaces', type: 'num' },
  { key: 'growth', label: 'Growth in 90 days', type: 'num' },
  { key: 'currentUsers', label: 'Current users', type: 'num' },
  { key: 'expected', label: 'Expected revenue', type: 'num', money: true },
  { key: 'current', label: 'Current revenue', type: 'num', money: true },
  { key: 'champion', label: 'Champion', type: 'text' },
  { key: 'championType', label: 'Champion type', type: 'text' },
];

let sort = { key: 'expected', dir: -1 };

// What each heading is filtered by: a list of names for words, { min, max } as typed for numbers.
let filters = {};
let open = null; // the heading whose menu is open

// "1.2M", "$500k" and "500,000" all work. Anything else that isn't a number is ignored.
function amount(text) {
  const m = /^\$?\s*([\d,]*\.?\d+)\s*([km]?)$/i.exec((text || '').trim());
  return m ? Number(m[1].replace(/,/g, '')) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1) : null;
}

const isOn = ({ key, type }) => {
  const f = filters[key];
  return Boolean(f) && (type === 'text' ? f.length > 0 : amount(f.min) != null || amount(f.max) != null);
};

const matches = (c) => COLUMNS.filter(isOn).every(({ key, type }) => {
  const f = filters[key];
  if (type === 'text') return f.includes(c[key]);
  return c[key] >= (amount(f.min) ?? -Infinity) && c[key] <= (amount(f.max) ?? Infinity);
});

const money = (v) => '$' + (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.round(v / 1000) + 'k');
const num = (v) => Number(v.toFixed(1)).toLocaleString('en-US');
const times = (v) => `${v.toFixed(1)}×`;
const SLOW = 0.8; // growing less than this much of the average is flagged as slow
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function rows() {
  return CUSTOMERS.filter(matches).sort((a, b) => {
    const x = a[sort.key], y = b[sort.key];
    return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sort.dir;
  });
}

function tableHtml() {
  const list = rows();
  const average = CUSTOMERS.reduce((s, c) => s + c.open, 0) / CUSTOMERS.reduce((s, c) => s + c.before, 0);
  const totals = (label, part, cls = '') => {
    const tot = (k) => part.reduce((s, c) => s + c[k], 0);
    return `<tr class="${cls}">
        <td class="text" colspan="2">${label}</td>
        <td class="num">${money(tot('topRevenue'))}</td>
        <td class="num">${num(tot('open'))}</td>
        <td class="num">${tot('before') ? times(tot('open') / tot('before')) : 'N/A'}</td>
        <td class="num">${num(tot('currentUsers'))}</td>
        <td class="num">${money(tot('expected'))}</td>
        <td class="num">${money(tot('current'))}</td>
        <td></td><td></td>
      </tr>`;
  };
  return `
    <table class="cust-table">
      <thead><tr>
        ${COLUMNS.map((c) => {
          const on = sort.key === c.key;
          const aria = on ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none';
          return `<th class="${c.type}" aria-sort="${aria}">
            <button type="button" data-key="${c.key}">${c.label}<span class="arrow">${on ? (sort.dir === 1 ? '↑' : '↓') : ''}</span></button>
            <button type="button" class="cf-btn${isOn(c) ? ' on' : ''}" data-menu="${c.key}" aria-haspopup="dialog" aria-expanded="${open === c.key}" aria-label="Sort and filter ${c.label}${isOn(c) ? ', filtered' : ''}" title="Sort and filter"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12L9.5 8.5V13l-3-1.5v-3z"/></svg></button>
          </th>`;
        }).join('')}
      </tr></thead>
      <tbody>
        ${list.map((c) => {
          const rev = Math.round((c.current / c.expected) * 100);
          return `<tr>
            <td class="text company">${companyLink(c.company)}</td>
            <td class="text"><span class="pill">${c.planName}</span></td>
            <td class="num"><button class="champ-btn" type="button" data-company="${esc(c.company)}" data-glow="workspaces" aria-haspopup="dialog" aria-label="${money(c.topRevenue)} from ${esc(c.topGoal.goal.toLowerCase())} workspaces at ${esc(c.company)}">${money(c.topRevenue)}</button><span class="sub-val">${esc(c.topGoal.goal)}, ${num(c.topGoal.count)} of ${num(c.open)} workspaces</span></td>
            <td class="num">${num(c.open)}<span class="sub-val">${c.share}% of its ${c.plan === 'agency' ? 'clients' : 'brands and regions'}</span></td>
            <td class="num">${c.growth ? times(c.growth) : 'New'}${c.growth && c.growth < SLOW * average ? ' <span class="pill bad">Slow</span>' : ''}<span class="sub-val">${num(c.before)} then</span></td>
            <td class="num"><button class="champ-btn" type="button" data-users="${esc(c.company)}" aria-haspopup="dialog" aria-label="${num(c.currentUsers)} current users at ${esc(c.company)}">${num(c.currentUsers)}</button></td>
            <td class="num"><button class="champ-btn" type="button" data-expected="${esc(c.company)}" aria-haspopup="dialog" aria-label="${money(c.expected)} expected revenue from ${esc(c.company)}">${money(c.expected)}</button></td>
            <td class="num">${money(c.current)}<span class="sub-val">${rev}% of expected</span></td>
            <td class="text"><button class="champ-btn" type="button" data-champ="${esc(c.company)}" aria-haspopup="dialog">${esc(c.champion)}</button></td>
            <td class="text"><span class="pill">${esc(c.championType)}</span></td>
          </tr>`;
        }).join('') || `<tr><td class="text cf-none" colspan="${COLUMNS.length}">No companies match these filters.</td></tr>`}
      </tbody>
      <tfoot>
        ${[['brand', 'Brands'], ['agency', 'Agencies']].map(([plan, label]) => { const part = list.filter((c) => c.plan === plan); return totals(`${label} · ${part.length}`, part, 'cust-part'); }).join('')}
        ${totals(`Total · ${list.length === CUSTOMERS.length ? '' : `${list.length} of `}${CUSTOMERS.length} companies`, list)}
      </tfoot>
    </table>`;
}

// The menu under a heading: the two ways to sort, then what to show.
function menuHtml({ key, label, type, money: isMoney }) {
  const f = filters[key];
  const asc = type === 'text' ? 'A to Z' : 'Lowest first';
  const desc = type === 'text' ? 'Z to A' : 'Highest first';
  const way = (dir, text) => `<button type="button" data-dir="${dir}" class="${sort.key === key && sort.dir === dir ? 'on' : ''}" aria-pressed="${sort.key === key && sort.dir === dir}">${text}</button>`;
  const values = CUSTOMERS.map((c) => c[key]).filter((v) => v !== null);
  const show = (v) => (isMoney ? '$' : '') + num(v);
  const field = (end, text, eg) => `<label>${text}<input type="text" data-end="${end}" value="${esc(f?.[end] || '')}" placeholder="${show(eg)}" autocomplete="off" /></label>`;
  return `
    <p class="cf-title">Sort ${label.toLowerCase()}</p>
    <div class="cf-sort">${way(1, asc)}${way(-1, desc)}</div>
    <p class="cf-title">Filter</p>
    ${type === 'text'
      ? `<div class="cf-list">${[...new Set(values)].sort((a, b) => a.localeCompare(b)).map((v) => `<label><input type="checkbox" value="${esc(v)}" ${f?.includes(v) ? 'checked' : ''} /> ${esc(v)}</label>`).join('')}</div>`
      : `<div class="cf-range">${field('min', 'At least', Math.min(...values))}${field('max', 'At most', Math.max(...values))}</div>`}
    <div class="cf-foot"><button type="button" class="btn btn-small" data-clear>Clear filter</button><button type="button" class="btn btn-small dark" data-done>Done</button></div>`;
}

export function customersView() {
  open = null;
  matchGraph();
  return `
    <section class="card cust-card">
      <div class="card-head">
        <div>
          <h2>Customers</h2>
          <p class="sub">The workspaces, growth, revenue, and champion for each customer, with brands and agencies added up separately at the bottom. Current revenue is this year so far, and expected revenue is the full-year forecast, so both totals match the graph above. Customers pay ${PRICE_TEXT}.</p>
        </div>
        <button type="button" class="btn btn-small" data-clear-all ${COLUMNS.some(isOn) ? '' : 'hidden'}>Clear all filters</button>
      </div>
      <div class="table-scroll">${tableHtml()}</div>
      <div class="cf-menu" role="dialog" hidden></div>
      <p class="note">The customers are real, but every number, champion, and job title here is sample data. Which ones count as agencies is our best guess. Slow means the customer’s workspaces are growing at less than ${SLOW * 100}% of the average. Click a column heading to sort, or the funnel beside it to filter. You can also click the top goal, current users, or expected revenue to see what is behind them, or a champion to contact them.</p>
    </section>`;
}

// Keeps current revenue the same as the graph each time that is drawn again.
let refresh = null;
export function updateCustomers(now) {
  matchGraph(now);
  refresh?.();
}

export function bindCustomers(root) {
  refresh = null;
  const card = root.querySelector('.cust-card');
  if (!card) return;
  const box = card.querySelector('.table-scroll');
  const menu = card.querySelector('.cf-menu');
  const clearAll = card.querySelector('[data-clear-all]');
  const column = (key) => COLUMNS.find((c) => c.key === key);
  const opener = (key) => box.querySelector(`[data-menu="${key}"]`);

  const draw = () => {
    box.innerHTML = tableHtml();
    clearAll.hidden = !COLUMNS.some(isOn);
  };
  // Leaves the table alone while someone is using it.
  refresh = () => { if (card.isConnected && !open && !box.contains(document.activeElement)) draw(); };
  const outside = (e) => {
    if (!card.isConnected) document.removeEventListener('pointerdown', outside);
    else if (!e.target.closest('.cf-menu, [data-menu]')) close();
  };
  const close = (focus) => {
    if (!open) return;
    const b = opener(open);
    open = null;
    menu.hidden = true;
    b.setAttribute('aria-expanded', 'false');
    if (focus) b.focus();
    document.removeEventListener('pointerdown', outside);
  };
  const show = (key) => {
    close();
    open = key;
    menu.innerHTML = menuHtml(column(key));
    menu.setAttribute('aria-label', `Sort and filter ${column(key).label}`);
    menu.hidden = false;
    const b = opener(key);
    b.setAttribute('aria-expanded', 'true');
    // Rects are in zoomed pixels, style and offsetWidth are not, so undo the site zoom.
    const r = b.getBoundingClientRect();
    const cr = card.getBoundingClientRect();
    const scale = cr.width / card.offsetWidth || 1;
    const left = (r.right - cr.left) / scale - menu.offsetWidth / 2;
    menu.style.left = `${Math.max(12, Math.min(left, card.offsetWidth - menu.offsetWidth - 12))}px`;
    menu.style.top = `${(r.bottom - cr.top) / scale + 8}px`;
    menu.querySelector('button').focus({ preventScroll: true });
    document.addEventListener('pointerdown', outside);
  };

  box.addEventListener('click', (e) => {
    const users = e.target.closest('[data-users]');
    if (users) { openUsers(CUSTOMERS.find((c) => c.company === users.dataset.users)); return; }
    const expected = e.target.closest('[data-expected]');
    if (expected) { openExpected(CUSTOMERS.find((c) => c.company === expected.dataset.expected)); return; }
    const champ = e.target.closest('[data-champ]');
    if (champ) { openContact(CUSTOMERS.find((c) => c.company === champ.dataset.champ)); return; }
    const menuBtn = e.target.closest('[data-menu]');
    if (menuBtn) { if (open === menuBtn.dataset.menu) close(); else show(menuBtn.dataset.menu); return; }
    const btn = e.target.closest('th button');
    if (!btn) return;
    const key = btn.dataset.key;
    sort = sort.key === key ? { key, dir: -sort.dir } : { key, dir: column(key).type === 'text' ? 1 : -1 };
    draw();
    box.querySelector(`th button[data-key="${key}"]`).focus();
  });
  box.addEventListener('scroll', () => close()); // the menu would no longer be under its heading

  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dir) {
      sort = { key: open, dir: Number(b.dataset.dir) };
      draw();
      menu.querySelectorAll('[data-dir]').forEach((x) => {
        x.classList.toggle('on', x === b);
        x.setAttribute('aria-pressed', String(x === b));
      });
    } else if ('clear' in b.dataset) {
      delete filters[open];
      menu.querySelectorAll('input').forEach((i) => { if (i.type === 'checkbox') i.checked = false; else i.value = ''; });
      draw();
    } else close(true);
  });
  menu.addEventListener('input', () => {
    filters[open] = column(open).type === 'text'
      ? [...menu.querySelectorAll('input:checked')].map((i) => i.value)
      : Object.fromEntries([...menu.querySelectorAll('[data-end]')].map((i) => [i.dataset.end, i.value]));
    draw();
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || (e.key === 'Enter' && e.target.matches('input'))) { e.preventDefault(); close(true); }
  });
  clearAll.addEventListener('click', () => { close(); filters = {}; draw(); box.querySelector('th button').focus(); });
}
