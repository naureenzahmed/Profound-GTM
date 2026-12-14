// Referral Tracking: clients that our agency customers brought us, from the day they were sent to the day they went
// live. Either the agency runs the client on its own plan, or the client signs with us and the agency gets a part of
// what it pays in the first year, as on the home page.
// SAMPLE DATA: every referral is made up. The agencies are the ones on Forecasting & Client Management.

import { rng } from '../../js/rng.js';
import { AREAS } from '../../js/data.js';
import { downloadCsv } from '../../js/shared.js';
import { companyLink } from '../../js/companyPanel.js';
import { REFERRAL, REFERRAL_ROWS, priceOf } from './assumptions.js';
import { CUSTOMERS } from './customer-list.js';
import { GOALS } from './workspaces-data.js';

// Who refers, the first agencies to join a bit more often than the last.
const AGENCIES = CUSTOMERS.filter((c) => c.plan === 'agency').map((c, i, all) => [c.company, all.length - i + 2]);
const INDUSTRIES = AREAS.map((a) => [a.name, a.share]);
const REFERRALS = 180;
const DAYS = 365;

const KINDS = { managed: 'The agency runs it', direct: 'The client signs with us' };
const WAITING = 'Waiting for an answer';
const DECLINED = 'Not a fit';
const CHASING = 'Accepted, not signed yet';
const LOST = 'Did not sign';
const SETUP = 'Being set up';
const LIVE = 'Live';

const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };

let made;
function referrals() {
  if (made) return made;
  const weighted = (r, list) => { let x = r() * list.reduce((s, t) => s + t[1], 0); return (list.find((t) => (x -= t[1]) < 0) || list[0])[0]; };
  made = Array.from({ length: REFERRALS }, (_, i) => {
    const r = rng(`referral-${i}`);
    const agency = weighted(r, AGENCIES);
    const industry = weighted(r, INDUSTRIES);
    const goal = weighted(r, GOALS);
    const kind = r() < 0.6 ? 'managed' : 'direct';
    const age = Math.floor(r() ** 1.2 * DAYS); // a few more lately
    const accepts = r() < 0.8;
    const signs = r() < (kind === 'managed' ? 0.94 : 0.72);
    const signing = kind === 'managed' ? 5 : 25; // days until they sign, or don't
    const goesLive = signing + 10 + Math.floor(r() * 25);
    const workspaces = kind === 'managed' ? 1 : 1 + Math.floor(r() * 3);
    const status = age < 2 ? WAITING : !accepts ? DECLINED : age < signing ? CHASING : !signs ? LOST : age < goesLive ? SETUP : LIVE;
    const accepted = ![WAITING, DECLINED].includes(status);
    const signed = [SETUP, LIVE].includes(status);
    const sent = today();
    sent.setDate(sent.getDate() - age);
    const year = signed ? workspaces * priceOf(kind === 'managed' ? 'agency' : 'brand') * 12 : 0;
    return { agency, industry, goal, kind, age, sent, status, accepted, signed, workspaces, year, paid: kind === 'direct' ? year * REFERRAL.commission : 0 };
  }).sort((a, b) => a.age - b.age).map((c, i, all) => ({ id: `Referral ${all.length - i}`, ...c }));
  return made;
}

const PAGE = 15;
const ui = { agency: '', industry: '', shown: PAGE };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (v) => v.toLocaleString('en-US');
const money = (v) => '$' + num(Math.round(v));
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : 'N/A');
const day = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const count = (list, of) => list.filter(of).length;
const sum = (list, key) => list.reduce((s, c) => s + c[key], 0);
const is = (status) => (c) => c.status === status;

const listed = () => referrals().filter((c) => (!ui.agency || c.agency === ui.agency) && (!ui.industry || c.industry === ui.industry));

const COLUMNS = [
  ['Sent', (l) => num(l.length)],
  ['Accepted', (l) => num(count(l, (c) => c.accepted))],
  ['Signed', (l) => num(count(l, (c) => c.signed))],
  ['Live', (l) => num(count(l, is(LIVE)))],
  ['First-year revenue', (l) => money(sum(l, 'year'))],
  ['Agency’s part', (l) => money(sum(l, 'paid'))],
];

function breakdown(list, key, title, show) {
  const groups = [...new Set(list.map((c) => c[key]))].map((name) => [name, list.filter((c) => c[key] === name)])
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  return `
    <div class="table-scroll"><table class="cust-table rf-table">
      <thead><tr><th class="text">${title}</th>${COLUMNS.map(([c]) => `<th class="num">${c}</th>`).join('')}</tr></thead>
      <tbody>${groups.map(([name, l]) => `<tr><td class="text company">${show(name)}</td>${COLUMNS.map(([, of]) => `<td class="num">${of(l)}</td>`).join('')}</tr>`).join('') || `<tr><td class="text" colspan="${COLUMNS.length + 1}">No referrals match these filters.</td></tr>`}</tbody>
      <tfoot><tr><td class="text">Total</td>${COLUMNS.map(([, of]) => `<td class="num">${of(list)}</td>`).join('')}</tr></tfoot>
    </table></div>`;
}

function bodyHtml() {
  const all = referrals();
  const list = listed();
  const accepted = count(list, (c) => c.accepted);
  const signed = count(list, (c) => c.signed);
  const live = list.filter(is(LIVE));
  const managed = count(live, (c) => c.kind === 'managed');
  const select = (key, label, values) => `
    <select data-rf="${key}" aria-label="${label}" class="${ui[key] ? 'on' : ''}"><option value="">${label}</option>${values.map((v) => `<option ${v === ui[key] ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
  const step = (name, n, of, note) => `
    <tr><td class="text company">${name}</td><td class="num">${num(n)}</td><td class="rf-bar"><i style="width:${list.length ? (n / list.length) * 100 : 0}%"></i></td><td class="num">${of === null ? 'N/A' : pct(n, of)}</td><td class="text">${note}</td></tr>`;
  const way = ({ key, name, agency, pays }) => {
    const here = list.filter((c) => c.signed && c.kind === key);
    return `<tr><td class="text company">${name}</td><td class="text">${agency}</td><td class="num">${money(pays)}</td><td class="num">${num(here.length)}</td><td class="num">${num(sum(here, 'workspaces'))}</td><td class="num">${money(sum(here, 'year'))}</td><td class="num">${key === 'managed' ? 'N/A' : money(sum(here, 'paid'))}</td></tr>`;
  };
  return `
    <section class="card">
      <div class="card-head">
        <div><h2>Referrals at a glance</h2><p class="sub">Clients our agencies brought us in the last 12 months</p></div>
        <div class="ut-filters" role="group" aria-label="Filter referrals">
          ${select('agency', 'All agencies', [...new Set(all.map((c) => c.agency))].sort())}
          ${select('industry', 'All industries', [...new Set(all.map((c) => c.industry))].sort())}
        </div>
      </div>
      <div class="kpis">
        <div><span class="k-label">Clients sent</span><b class="k-val">${num(list.length)}</b></div>
        <div><span class="k-label">Signed</span><b class="k-val">${num(signed)} <small>${pct(signed, list.length)} of those sent</small></b></div>
        <div><span class="k-label">First-year revenue</span><b class="k-val">${money(sum(list, 'year'))} <small>from ${num(signed)} signed</small></b></div>
        <div><span class="k-label">Agency’s part</span><b class="k-val">${money(sum(list, 'paid'))} <small>${REFERRAL.commission * 100}% when the client signs with us</small></b></div>
      </div>
      <p class="note">Sample data. These referrals are made up separately, so they are not part of the revenue on Forecasting &amp; Client Management. The filters apply to the whole page.</p>
    </section>

    <section class="card">
      <h2>How referrals move</h2>
      <p class="sub">How many clients reach each step, and the percentage that came from the step before</p>
      <div class="table-scroll"><table class="cust-table rf-table rf-steps">
        <thead><tr><th class="text">Step</th><th class="num">Clients</th><th><span class="sr">Chart</span></th><th class="num">From the step before</th><th class="text">What happened to the rest</th></tr></thead>
        <tbody>
          ${step('Sent', list.length, null, 'N/A')}
          ${step('Accepted', accepted, list.length, `${num(count(list, is(DECLINED)))} not a fit, ${num(count(list, is(WAITING)))} waiting for an answer`)}
          ${step('Signed', signed, accepted, `${num(count(list, is(LOST)))} did not sign, ${num(count(list, is(CHASING)))} not signed yet`)}
          ${step('Live', live.length, signed, `${num(count(list, is(SETUP)))} still being set up`)}
        </tbody>
      </table></div>
      <p class="rf-end">Of the ${num(live.length)} that are live, <b>${num(managed)} are run by the agency</b> and <b>${num(live.length - managed)} signed with us</b>.</p>
    </section>

    <section class="card">
      <h2>By agency</h2>
      <p class="sub">The agencies that bring us their clients</p>
      ${breakdown(list, 'agency', 'Agency', companyLink)}
    </section>

    <section class="card">
      <h2>By industry</h2>
      <p class="sub">What the client does</p>
      ${breakdown(list, 'industry', 'Industry', esc)}
    </section>

    <section class="card">
      <h2>The two ways to refer</h2>
      <p class="sub">Who pays us, and what the agency gets for it</p>
      <div class="table-scroll"><table class="cust-table rf-table">
        <thead><tr><th class="text">How it works</th><th class="text">What the agency gets</th><th class="num">Monthly price per workspace</th><th class="num">Signed</th><th class="num">Workspaces</th><th class="num">First-year revenue</th><th class="num">Agency’s part</th></tr></thead>
        <tbody>${REFERRAL_ROWS.map(way).join('')}</tbody>
      </table></div>
      <p class="note">The prices and the percentage are placeholders, the same as on the home page.</p>
    </section>

    <section class="card">
      <div class="card-head">
        <div><h2>Every referral</h2><p class="sub">Newest first</p></div>
        <button type="button" class="btn btn-small" data-rf-csv>Export CSV</button>
      </div>
      <div class="table-scroll"><table class="cust-table rf-table">
        <thead><tr><th class="text">Client</th><th class="text">Sent</th><th class="text">Agency</th><th class="text">Industry</th><th class="text">Goal</th><th class="text">How it works</th><th class="text">Where it is</th><th class="num">First-year revenue</th><th class="num">Agency’s part</th></tr></thead>
        <tbody>${list.slice(0, ui.shown).map((c) => `
          <tr><td class="text company">${c.id}</td><td class="text nowrap">${day(c.sent)}</td><td class="text">${companyLink(c.agency)}</td><td class="text">${c.industry}</td><td class="text">${c.goal}</td><td class="text">${KINDS[c.kind]}</td><td class="text">${c.status}</td><td class="num">${c.year ? money(c.year) : 'N/A'}</td><td class="num">${c.paid ? money(c.paid) : 'N/A'}</td></tr>`).join('') || '<tr><td class="text" colspan="9">No referrals match these filters.</td></tr>'}
        </tbody>
      </table></div>
      ${list.length > ui.shown ? `<button type="button" class="btn btn-small rf-more" data-rf-more>Show more (${num(list.length - ui.shown)})</button>` : ''}
    </section>`;
}

export const referralsView = () => `<div class="rf">${bodyHtml()}</div>`;

export function bindReferrals(root) {
  const body = root.querySelector('.rf');
  const draw = (focus) => { body.innerHTML = bodyHtml(); if (focus) body.querySelector(focus)?.focus({ preventScroll: true }); };
  body.addEventListener('change', (e) => {
    const key = e.target.dataset.rf;
    if (!key) return;
    ui[key] = e.target.value;
    ui.shown = PAGE;
    draw(`[data-rf="${key}"]`);
  });
  body.addEventListener('click', (e) => {
    if (e.target.closest('[data-rf-more]')) { ui.shown += PAGE; draw('[data-rf-more]'); }
    if (e.target.closest('[data-rf-csv]')) {
      downloadCsv('referrals.csv', ['Client', 'Sent', 'Agency', 'Industry', 'Goal', 'How it works', 'Where it is', 'Workspaces', 'First-year revenue', 'Agency’s part'],
        listed().map((c) => [c.id, day(c.sent), c.agency, c.industry, c.goal, KINDS[c.kind], c.status, c.workspaces, c.year || 'N/A', c.paid || 'N/A']));
    }
  });
}
