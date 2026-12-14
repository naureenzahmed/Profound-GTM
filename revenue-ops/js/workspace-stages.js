// All workspaces and Workspaces by stage, at the top of Activity Mapping by Workspaces: the totals, then how
// many workspaces are at each stage and what they bring in. Picking a stage shows its workspaces in the spreadsheet.

import { RECORDS, DIMENSIONS, DONE_STAGES } from './workspaces-data.js';

// From light to dark in order, ending in green once the goal is reached.
const ABOUT = {
  Setup: ['Prompts, competitors, and domains being added', '#dedede'],
  Baseline: ['Collecting the first answers', '#bdbdbd'],
  'First insights': ['Showing the client where they stand', '#8a8a8a'],
  'Content and fixes': ['Pages being written or fixed', '#525252'],
  Measuring: ['Waiting for AI answers to change', '#171717'],
  'Goal reached': ['Met its first goal, still tracked every day', '#2f9e62'],
};
const PHASES = DIMENSIONS.stage.order.map((label) => ({ label, desc: ABOUT[label][0], color: ABOUT[label][1], list: RECORDS.filter((w) => w.stage === label) }));

const money = (v) => '$' + (v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : `${Math.round(v / 1000)}k`);
const count = (n) => n.toLocaleString('en-US');
const monthly = (list) => list.reduce((a, w) => a + w.price, 0);

function kpisHtml() {
  const brands = RECORDS.filter((w) => w.plan === 'Brand');
  const agencies = RECORDS.filter((w) => w.plan === 'Agency');
  const reached = RECORDS.filter((w) => DONE_STAGES.includes(w.stage)).length;
  const tile = (label, value, unit = '') => `<div><span class="k-label">${label}</span><span class="k-val">${value}${unit ? ` <span class="k-unit">${unit}</span>` : ''}</span></div>`;
  return `
    <div class="kpis five">
      ${tile('Open workspaces', count(RECORDS.length))}
      ${tile('Monthly revenue', money(monthly(RECORDS)))}
      ${tile('Brand workspaces', count(brands.length), `${money(monthly(brands))} a month`)}
      ${tile('Agency workspaces', count(agencies.length), `${money(monthly(agencies))} a month`)}
      ${tile('Reached their goal', count(reached), `of ${count(RECORDS.length)}`)}
    </div>
    <p class="note">Sample data. Monthly revenue is what the workspaces open today cost each month, at brand or agency pricing.</p>`;
}

const phasesHtml = (picked) => `
    <div class="cs-phases">
      ${PHASES.map((p) => `
        <button class="cs-phase ${p.label === picked ? 'on' : ''}" type="button" data-phase="${p.label}" aria-pressed="${p.label === picked}">
          <span class="cs-phase-top"><i class="sw" style="background:${p.color}"></i>${p.label}</span>
          <span class="cs-phase-num">${count(p.list.length)}<small> workspaces</small></span>
          <span class="cs-phase-val">${money(monthly(p.list))} a month</span>
          <span class="cs-phase-desc">${p.desc}</span>
        </button>`).join('')}
    </div>
    <div class="cs-split" role="img" aria-label="Monthly revenue by stage">
      ${PHASES.map((p) => `<span style="width:${(monthly(p.list) / monthly(RECORDS)) * 100}%;background:${p.color}" title="${p.label}: ${money(monthly(p.list))} a month"></span>`).join('')}
    </div>`;

export function allWorkspacesView() {
  return `
    <section class="card">
      <div class="card-head">
        <div>
          <h2>All workspaces</h2>
          <p class="sub">Every workspace our customers have open today</p>
        </div>
      </div>
      ${kpisHtml()}
    </section>`;
}

export function stagesView() {
  return `
    <section class="card">
      <div class="card-head">
        <div>
          <h2>Workspaces by stage</h2>
          <p class="sub">The number of workspaces and what they bring in each month at every stage, from setup to results. Pick a stage to see its workspaces in the spreadsheet at the bottom of the page.</p>
        </div>
      </div>
      <div class="cs-phase-wrap">${phasesHtml()}</div>
    </section>`;
}

// sheet is what bindSheet returns: the stage it is filtered to, and a way to change that.
export function bindStages(root, sheet) {
  const wrap = root.querySelector('.cs-phase-wrap');
  wrap.innerHTML = phasesHtml(sheet.stage());
  sheet.onChange(() => wrap.querySelectorAll('[data-phase]').forEach((b) => {
    const on = b.dataset.phase === sheet.stage();
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  }));
  wrap.addEventListener('click', (e) => {
    const phase = e.target.closest('[data-phase]')?.dataset.phase;
    if (phase) sheet.showStage(phase === sheet.stage() ? null : phase);
  });
}
