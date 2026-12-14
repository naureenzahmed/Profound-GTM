// Workspace goals, on Activity Mapping by Workspaces: what our customers use their workspaces for, compared
// to what the tech companies on Accounts would use one for. A goal that is rarer with our customers than with
// the companies we could sell to is a gap.
// SAMPLE DATA: both sides are made up. The workspaces are the ones in the spreadsheet, and the companies are
// the ones in the Analysis Table in Sales Operations.

import { RECORDS, GOALS } from './workspaces-data.js';
import { companies } from '../../js/salesPivot.js';

const DESC = {
  'Brand visibility': 'How often AI answers mention the brand, next to its competitors, and what they say about it.',
  Content: 'Writing and updating pages that AI answers quote, such as guides and comparisons.',
  'Website and crawlers': 'Whether AI crawlers can read the site, and how many people AI answers send to it.',
  'Prompt research': 'What people ask AI assistants about a topic, and where demand is growing.',
  'Citations and PR': 'Getting mentioned on the sites that AI answers quote the most.',
  Shopping: 'How products show up when people ask AI assistants what to buy.',
};

const money = (v) => '$' + (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.round(v / 1000) + 'k');
const num = (v) => v.toLocaleString('en-US');
const pct = (v) => `${v.toFixed(v < 10 ? 1 : 0)}%`;
const points = (v) => { const n = Math.abs(v).toFixed(Math.abs(v) < 10 ? 1 : 0); return `${n} ${n === '1.0' ? 'point' : 'points'}`; };
const sum = (list, of) => list.reduce((s, x) => s + of(x), 0);

function goalRows() {
  const all = companies();
  return GOALS.map(([name]) => {
    const list = RECORDS.filter((w) => w.goal === name);
    const timed = list.filter((w) => w.daysToGoal != null);
    const wanted = all.filter((c) => c.goal === name).length;
    const ours = (list.length / RECORDS.length) * 100;
    const market = (wanted / all.length) * 100;
    return {
      name, count: list.length, monthly: sum(list, (w) => w.price), wanted, ours, market, points: ours - market,
      visibility: sum(list, (w) => w.visibility) / list.length,
      days: timed.length ? sum(timed, (w) => w.daysToInsights + w.daysToGoal) / timed.length : null,
    };
  }).sort((a, b) => b.monthly - a.monthly);
}

// Where we are above the companies we could sell to, where we are below, and the biggest gap.
function summaryHtml(rows) {
  const above = rows.filter((g) => g.points >= 0).sort((a, b) => b.points - a.points);
  const below = rows.filter((g) => g.points < 0).sort((a, b) => a.points - b.points);
  const low = below[0];
  const box = (title, list, cls) => `
      <div class="ct-box">
        <h3>${title} <span class="ct-n">${list.length} of ${rows.length} goals</span></h3>
        <ul>${list.map((g) => `<li><span>${g.name}</span><b class="${cls}">${g.points < 0 ? '−' : '+'}${points(g.points)}</b></li>`).join('') || '<li>None</li>'}</ul>
      </div>`;
  return `
    <div class="ct-sum" role="group" aria-label="Summary of how we compare with the companies on Accounts">
      ${box('More common with our customers', above, 'up')}
      ${box('More common with prospects', below, 'down')}
      ${low ? `<div class="ct-box ct-most">
        <h3>Our biggest gap</h3>
        <p class="ct-name">${low.name}</p>
        <p class="ct-gap">${points(low.points)} below</p>
        <p>${pct(low.market)} of the companies on Accounts would use us for this, but it is only ${pct(low.ours)} of our workspaces.</p>
      </div>` : ''}
    </div>
    <p class="ct-from ct-how">Points are the difference between each goal’s share of our workspaces and its share of the ${num(companies().length)} tech companies on Accounts.</p>`;
}

function boxHtml(g, widest, total) {
  const bar = (label, v, cls) => `<div class="ct-bar"><span>${label}</span><i aria-hidden="true"><i class="${cls}" style="width:${(v / widest) * 100}%"></i></i><b>${pct(v)}</b></div>`;
  const share = Math.round((g.monthly / total) * 100);
  const under = g.points < 0;
  return `
    <article class="ind-box ws-type">
      <div class="ind-top"><h3>${g.name}</h3></div>
      <p class="ct-desc">${DESC[g.name]}</p>
      <dl class="ind-stats">
        <div><dt>Open workspaces</dt><dd>${num(g.count)}</dd></div>
        <div><dt>Monthly revenue</dt><dd>${money(g.monthly)}</dd></div>
        <div><dt>Average visibility</dt><dd>${pct(g.visibility)}</dd></div>
        <div><dt>Typical time to reach the goal</dt><dd>${g.days == null ? 'None yet' : `${Math.round(g.days)} days`}</dd></div>
      </dl>
      <div class="ind-meter" title="Share of monthly revenue">
        <span style="width:${share}%"></span>
      </div>
      <p class="ind-foot">${share}% of monthly revenue</p>
      <div class="ct-market">
        <div class="ct-market-head"><h4>Compared with prospects</h4><span class="ct-tag${under ? ' under' : ''}">${points(g.points)} ${under ? 'below' : 'above'}</span></div>
        ${bar('Share of our workspaces', g.ours, 'ours')}
        ${bar('Share of prospects', g.market, 'mkt')}
        <p class="ct-from">${num(g.wanted)} companies on Accounts would mainly use us for this.</p>
      </div>
    </article>`;
}

export function goalsView() {
  const rows = goalRows();
  const widest = Math.max(...rows.flatMap((g) => [g.ours, g.market]));
  const total = sum(rows, (g) => g.monthly);
  return `
    <section class="card">
      <div class="card-head">
        <div>
          <h2>Workspace goals</h2>
          <p class="sub">What our customers use their workspaces for, compared to what the companies on Accounts would use one for, with the most revenue first</p>
        </div>
      </div>
      ${summaryHtml(rows)}
      <div class="ind-grid">${rows.map((g) => boxHtml(g, widest, total)).join('')}</div>
      <p class="note">Sample data. Each workspace and each company is counted once, under its main goal.</p>
    </section>`;
}
