// Incoming users page: who uses Profound the most (user-types.js), then one card per company with its users, who
// starts next, and how far it is with setting up, and a filter bar.
import { DEAL_SIZES, SETUP, USER_BANDS, allCompanies, countOf, setupDone } from './users-data.js';
import { userTypesView, bindUserTypes } from './user-types.js';
import { companyLink } from '../../js/companyPanel.js';

const filters = { q: '', plan: '', industry: '', goal: '', users: '', deal: '', sort: 'incoming' };
let all = []; // filled in each time the page opens

const opened = new Set(); // the companies that are expanded. They all start out collapsed.

const SORTS = [
  ['incoming', 'Incoming users'],
  ['users', 'Current users'],
  ['setup', 'Setup left to do'],
  ['name', 'Name'],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (v) => '$' + (v >= 1e6 ? (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : Math.round(v / 1000) + 'k');
const date = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const sortedUniq = (list) => [...new Set(list)].sort((a, b) => a.localeCompare(b));

function matches(c) {
  const deal = DEAL_SIZES.find((d) => d.id === filters.deal);
  const band = USER_BANDS.find((d) => d.id === filters.users);
  const q = filters.q.trim().toLowerCase();
  return (!q || `${c.company} ${c.website}`.toLowerCase().includes(q))
    && (!filters.plan || c.plan === filters.plan)
    && (!filters.industry || c.industry === filters.industry)
    && (!filters.goal || c.goals[0] === filters.goal)
    && (!deal || deal.test(c.potential))
    && (!band || band.test(countOf(c.users)));
}

function sorted(list) {
  const by = {
    name: () => 0,
    incoming: (a, b) => countOf(b.incoming) - countOf(a.incoming),
    users: (a, b) => countOf(b.users) - countOf(a.users),
    setup: (a, b) => setupDone(a) - setupDone(b),
  }[filters.sort];
  return [...list].sort((a, b) => by(a, b) || a.company.localeCompare(b.company, 'en', { numeric: true }));
}

const select = (id, label, options, allLabel = 'All') => `
  <label class="f-field">
    <span>${label}</span>
    <select data-filter="${id}">
      ${allLabel ? `<option value="">${allLabel}</option>` : ''}
      ${options.map(([v, t]) => `<option value="${esc(v)}" ${filters[id] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}
    </select>
  </label>`;

function filterBar() {
  const list = (of) => sortedUniq(all.map(of)).map((v) => [v, v]);
  return `
    <section class="card filter-bar" aria-label="Filter companies">
      <label class="f-field f-search">
        <span>Company or website</span>
        <input type="search" data-filter="q" value="${esc(filters.q)}" placeholder="Search companies" autocomplete="off" />
      </label>
      ${select('plan', 'Pricing', list((c) => c.plan))}
      ${select('industry', 'Industry', list((c) => c.industry))}
      ${select('goal', 'Main goal', list((c) => c.goals[0]))}
      ${select('users', 'Current users', USER_BANDS.map((d) => [d.id, d.label]))}
      ${select('deal', 'Potential / year', DEAL_SIZES.map((d) => [d.id, d.label]))}
      ${select('sort', 'Sort by', SORTS, '')}
    </section>`;
}

const setupHtml = (c) => `
    <ol class="fw-steps">
      ${SETUP.map(([k, label, done, not]) => `
          <li class="${c.setup[k] ? '' : 'unknown'}">
            <span class="fw-dot" aria-hidden="true"></span>
            <div><b>${label}</b><p>${c.setup[k] ? done : not}</p></div>
          </li>`).join('')}
    </ol>`;

// People are counted by job title, since the customers are real.
const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const personHtml = (title, n, starts) => `
  <li>
    <span class="avatar" aria-hidden="true">${n}</span>
    <span class="p-main"><b>${esc(title)}</b><span>${n} ${n > 1 ? 'users' : 'user'}</span></span>
    ${starts == null ? '' : `<span class="p-date">${n > 1 ? 'Start' : 'Starts'} ${inDays(starts)}</span>`}
  </li>`;

function cardHtml(c) {
  const n = setupDone(c);
  const isOpen = opened.has(c.company);
  const id = `co-${c.company.replace(/\W/g, '-')}`;
  return `
    <article class="card co-card${isOpen ? ' open' : ''}">
      <header class="co-head">
        <button type="button" class="co-toggle" data-toggle="${esc(c.company)}" aria-expanded="${isOpen}" aria-controls="${id}" aria-label="Details for ${esc(c.company)}"><i aria-hidden="true"></i></button>
        <div class="co-name">
          <h2>${companyLink(c.company)}</h2>
          ${c.website ? `<a class="co-site" href="https://${esc(c.website)}" target="_blank" rel="noopener noreferrer">${esc(c.website)}</a>` : ''}
          <p class="co-meta">
            <span>${c.plan} pricing</span>
            <span>${esc(c.industry)}</span>
            <span>${c.customer ? `Customer since ${date(c.since)}` : 'Just signed'}</span>
          </p>
        </div>
        <div class="co-users">
          <div><span class="s-val">${c.workspaces}</span><span class="s-label">${c.customer ? 'Workspaces' : 'First workspaces'}</span></div>
          <div><span class="s-val">${money(c.potential)}</span><span class="s-label">Potential / year</span></div>
          <div><span class="s-val">${countOf(c.users)}<span class="s-plus">+${countOf(c.incoming)}</span></span><span class="s-label">Users + incoming</span></div>
        </div>
      </header>

      <div class="co-body" id="${id}" ${isOpen ? '' : 'hidden'}>
        <div class="co-col">
          <dl class="co-facts">
            <div><dt>What they use it for</dt><dd><span class="co-tags">${c.goals.map((t) => `<span>${esc(t)}</span>`).join('')}</span></dd></div>
            <div><dt>Company size</dt><dd>${esc(c.size)}</dd></div>
          </dl>
          <h3>Incoming users</h3>
          ${c.incoming.length ? `<ul class="people">${c.incoming.map((p) => personHtml(p.title, p.count, p.starts)).join('')}</ul>` : '<p class="co-none">None added yet.</p>'}
          ${c.users.length ? `<h3>Current users</h3>
            <ul class="people">${c.users.map((p) => personHtml(p.title, p.count)).join('')}</ul>` : ''}
        </div>

        <div class="co-col">
          <h3>Setup <span class="co-count">${n} of ${SETUP.length} steps done</span></h3>
          ${setupHtml(c)}
        </div>
      </div>
    </article>`;
}

const shown = () => sorted(all.filter(matches));
const allOpen = (list) => list.every((c) => opened.has(c.company));

function listHtml() {
  const list = shown();
  const active = Object.entries(filters).some(([k, v]) => k !== 'sort' && v);
  return `
    <div class="results-line">
      <span>Showing ${list.length} of ${all.length} companies</span>
      <span class="results-btns">
        ${active ? '<button class="btn btn-small clear-filters" type="button">Clear filters</button>' : ''}
        ${list.length ? `<button class="btn btn-small" type="button" data-toggle-all>${allOpen(list) ? 'Collapse all' : 'Expand all'}</button>` : ''}
      </span>
    </div>
    ${list.length ? list.map(cardHtml).join('') : '<div class="card empty-view">No companies match these filters.</div>'}
    <p class="note">Sample data. The companies are our customers, and the ones with a signed contract on Weekly Pipeline that start next. The customers are real, but their users, setup, and potential are made up. Potential is what a company would pay in a year if everything it could track had a workspace, or the workspaces it starts with if it just signed.</p>`;
}

export function usersView() {
  all = allCompanies();
  return `${userTypesView()}${filterBar()}<div class="co-list" data-toc="Companies">${listHtml()}</div>`;
}

export function bindUsers(root) {
  bindUserTypes(root);
  const bar = root.querySelector('.filter-bar');
  const list = root.querySelector('.co-list');
  if (!bar) return;
  const update = (e) => {
    const el = e.target.closest('[data-filter]');
    if (!el) return;
    filters[el.dataset.filter] = el.value;
    list.innerHTML = listHtml();
  };
  bar.addEventListener('input', update);
  bar.addEventListener('change', update);
  list.addEventListener('click', (e) => {
    if (e.target.closest('[data-toggle-all]')) {
      const visible = shown();
      const close = allOpen(visible);
      visible.forEach((c) => (close ? opened.delete(c.company) : opened.add(c.company)));
      list.innerHTML = listHtml();
      list.querySelector('[data-toggle-all]').focus({ preventScroll: true });
      return;
    }
    // Clicking anywhere on a company's header works, apart from its links.
    const head = e.target.closest('.co-head');
    if (head && !e.target.closest('a, .co-link')) {
      const btn = head.querySelector('.co-toggle');
      const name = btn.dataset.toggle;
      const open = !opened.has(name);
      if (open) opened.add(name); else opened.delete(name);
      btn.setAttribute('aria-expanded', String(open));
      head.parentElement.classList.toggle('open', open);
      head.nextElementSibling.hidden = !open;
      list.querySelector('[data-toggle-all]').textContent = allOpen(shown()) ? 'Collapse all' : 'Expand all';
      return;
    }
    if (!e.target.closest('.clear-filters')) return;
    Object.keys(filters).forEach((k) => { if (k !== 'sort') filters[k] = ''; });
    bar.querySelectorAll('[data-filter]').forEach((el) => { if (el.dataset.filter !== 'sort') el.value = ''; });
    list.innerHTML = listHtml();
  });
}
