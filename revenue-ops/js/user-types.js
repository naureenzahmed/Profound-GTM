// Who uses Profound the most, at the top of Incoming Users: the current users ranked by title, pricing,
// industry, or goal, from the most hours in Profound to the least, with a filter for each of the four.
// SAMPLE DATA: the users are the ones behind Current users in the Customers table (company-users.js).
// What they work on and their hours are made up here.

import { rng } from '../../js/rng.js';
import { CUSTOMERS } from './customers.js';
import { usersOf } from './company-users.js';
import { workspacesOf } from './customer-workspaces.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Typical hours a week in Profound for each title.
const HOURS = {
  'SEO Strategist': 16, 'SEO Manager': 14.5, 'Technical SEO Specialist': 13, 'Content Strategist': 12, 'Content Marketer': 10.5,
  'Growth Marketer': 8.5, 'Account Manager': 8, 'Data Analyst': 7.5, 'Communications Manager': 5, 'Brand Manager': 4.5, 'Web Developer': 4,
  'Marketing leadership': 3, 'Head of Marketing': 2.5, 'Client Services Director': 2,
};
// The champions have titles of their own, so they are one group.
const titleOf = (p) => (HOURS[p.title] ? p.title : 'Marketing leadership');

// How much time each goal takes next to the others.
const NEED = { 'Brand visibility': 1, Content: 1.25, 'Website and crawlers': 0.85, 'Prompt research': 0.9, 'Citations and PR': 1.1, Shopping: 0.95 };

const USERS = CUSTOMERS.flatMap((c) => {
  const keen = 0.85 + rng(`customer-usage-${c.company}`)() * 0.35; // some customers have taken to it more than others
  return usersOf(c).map((p, i) => {
    const r = rng(`usage-${c.company}-${i}`);
    const title = titleOf(p);
    const own = workspacesOf(c);
    const { goal } = own[Math.floor(r() * own.length)]; // the workspace they use the most
    return { title, plan: c.planName, industry: c.industry, goal, hours: HOURS[title] * NEED[goal] * keen * (0.8 + r() * 0.4) };
  });
});

const FIELDS = {
  title: { tab: 'Title', all: 'All titles' },
  plan: { tab: 'Pricing', all: 'Brands and agencies' },
  industry: { tab: 'Industry', all: 'All industries' },
  goal: { tab: 'Goal', all: 'All goals' },
};
const OPTIONS = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, [...new Set(USERS.map((u) => u[k]))].sort((a, b) => a.localeCompare(b))]));

const state = { by: 'title', filters: {} };
const average = (list) => list.reduce((s, u) => s + u.hours, 0) / list.length;
const hrs = (v) => v.toFixed(1);
const people = (n) => `${n.toLocaleString('en-US')} user${n === 1 ? '' : 's'}`;

// The users that match the filters. The one for the tab in view can be left out, so that its other rows
// stay on screen to compare with and to switch to.
const matching = (except) => USERS.filter((u) => Object.entries(state.filters).every(([k, v]) => k === except || u[k] === v));

function bodyHtml() {
  const { by, filters } = state;
  const list = matching();
  const pool = matching(by);
  const rows = OPTIONS[by].map((name) => ({ name, users: pool.filter((u) => u[by] === name) })).filter((x) => x.users.length)
    .map((x) => ({ name: x.name, n: x.users.length, hours: average(x.users) })).sort((a, b) => b.hours - a.hours);
  const most = rows[0], least = rows[rows.length - 1];
  const middle = pool.length ? average(pool) : 0;
  const tile = (cls, label, name, detail) => `<div class="ut-tile ${cls}"><p>${label}</p><b>${esc(name)}</b><p>${detail}</p></div>`;
  return `
    <div class="ut-controls">
      <div class="dr-presets" role="group" aria-label="Rank by">
        ${Object.entries(FIELDS).map(([k, f]) => `<button type="button" class="dr-preset" data-by="${k}" aria-pressed="${k === by}">${f.tab}</button>`).join('')}
      </div>
      <div class="ut-filters" role="group" aria-label="Filter users">
        ${Object.entries(FIELDS).map(([k, f]) => `
          <select data-only="${k}" aria-label="${f.tab}" class="${filters[k] ? 'on' : ''}">
            <option value="">${f.all}</option>
            ${OPTIONS[k].map((v) => `<option ${filters[k] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
          </select>`).join('')}
        ${Object.keys(filters).length ? '<button type="button" class="btn btn-small" data-ut-clear>Clear filters</button>' : ''}
      </div>
    </div>
    ${rows.length ? `
    <div class="ut-tiles">
      ${tile('most', 'Uses Profound the most', most.name, `${hrs(most.hours)} hours a week per user`)}
      ${rows.length > 1 ? tile('', 'Uses Profound the least', least.name, `${hrs(least.hours)} hours a week per user`) : tile('', 'Uses Profound the least', 'N/A', 'Only one group matches the filters')}
      ${list.length ? tile('', 'Average', `${hrs(average(list))} hours a week`, `${people(list.length)}${Object.keys(filters).length ? ` of ${USERS.length} match the filters` : ' in total'}`) : tile('', 'Average', 'None', 'No users match every filter')}
    </div>
    <div class="ut-key"><span><i class="hi"></i>Above average</span><span><i></i>Below average</span><span>Click a row to filter by it</span></div>
    <ol class="ut-rows">${rows.map((x, i) => `
      <li><button type="button" data-row="${esc(x.name)}" aria-pressed="${filters[by] === x.name}" class="${filters[by] && filters[by] !== x.name ? 'dim' : ''}">
        <span class="ut-rank">${i + 1}</span>
        <span class="ut-name">${esc(x.name)}</span>
        <span class="ut-bar"><i class="${x.hours >= middle ? 'hi' : ''}" style="width:${(x.hours / most.hours) * 100}%"></i></span>
        <span class="ut-hours"><b>${hrs(x.hours)}</b> hrs a week</span>
        <span class="ut-n">${people(x.n)}</span>
      </button></li>`).join('')}
    </ol>` : '<p class="empty-view">No users match these filters.</p>'}`;
}

export function userTypesView() {
  return `
    <section class="card ut" aria-labelledby="ut-title">
      <h2 id="ut-title">Who uses Profound the most</h2>
      <p class="sub">Our current users, ranked from the most time spent in Profound to the least</p>
      <div class="ut-body">${bodyHtml()}</div>
      <p class="note">Sample data. These are the ${USERS.length.toLocaleString('en-US')} current users at the ${CUSTOMERS.length} customers on Forecasting &amp; Client Management. Each user is counted once, under the goal of the workspace they use the most.</p>
    </section>`;
}

export function bindUserTypes(root) {
  const body = root.querySelector('.ut-body');
  const draw = (focus) => { body.innerHTML = bodyHtml(); body.querySelector(focus)?.focus({ preventScroll: true }); };
  const filter = (k, v) => { if (v) state.filters[k] = v; else delete state.filters[k]; };
  body.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.by) { state.by = b.dataset.by; draw(`[data-by="${state.by}"]`); }
    else if (b.dataset.row) {
      filter(state.by, state.filters[state.by] === b.dataset.row ? null : b.dataset.row);
      draw(`[data-row="${CSS.escape(b.dataset.row)}"]`);
    } else { state.filters = {}; draw('[data-by][aria-pressed="true"]'); }
  });
  body.addEventListener('change', (e) => { const k = e.target.dataset.only; if (k) { filter(k, e.target.value); draw(`[data-only="${k}"]`); } });
}
