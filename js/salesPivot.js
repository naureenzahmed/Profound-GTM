import { ACCOUNTS, AREAS, OFFERING_NAMES, STAGES, fitOf } from './data.js';
import { STAGE_RANK } from './shared.js';
import { rng } from './rng.js';
import { companySample } from './companyPanel.js';
import { DIMENSIONS as FIELDS, wouldUse } from '../revenue-ops/js/workspaces-data.js';
import { createPivot } from '../revenue-ops/js/pivot.js';

// The pivot table on Activity Mapping in Sales Operations: one record per company.
// Stage, size, industry and offering are the ones on Accounts, and state is the one in the company panel.
// SAMPLE DATA: the rest is made up, starting from what the company would most likely use a workspace for.

const EMPLOYEES = { '1–10': [2, 10], '11–50': [11, 50], '51–200': [51, 200], '201+': [201, 600] };
// Warmer companies tend to have started looking more recently.
const RECENT = { Unaware: 1, Aware: 1.5, Engaged: 2.2, Hot: 3 };
const GOALS = FIELDS.goal.order;
const FAVOURITE = Object.fromEntries(AREAS.map((a) => [a.name, a.goal]));
const SOURCES = FIELDS.source.order;
// How we reach out ourselves, on top of the marketing sources.
const OUTBOUND = ['Email outbound', 'Cold call', 'LinkedIn message'];

export const LEAD_SOURCES = [...SOURCES, ...OUTBOUND];

// About half of the companies came from our own outreach: mostly email, then LinkedIn, then calls.
function outbound(name) {
  const x = rng(`lead-source-${name}`)();
  return x < 0.22 ? OUTBOUND[0] : x < 0.33 ? OUTBOUND[1] : x < 0.5 ? OUTBOUND[2] : null;
}

// In the same order as ACCOUNTS.
let cache;
export function companies() {
  cache ||= ACCOUNTS.map((a) => {
    const r = rng(`pivot-${a.name}`);
    const state = companySample(a.name).about.place;
    const like = wouldUse(a.name, a.area, FAVOURITE[a.area], Math.floor(r() ** RECENT[a.stage] * 700));
    const [low, high] = EMPLOYEES[a.size];
    const employees = Math.round(low + r() * (high - low));
    return {
      area: a.area,
      goal: like.goal,
      use: like.use,
      engine: like.engine,
      offering: fitOf(a).name,
      stage: a.stage,
      state,
      // Each goal has a source that brings in more of it.
      source: outbound(a.name) || (r() < 0.35 ? SOURCES[GOALS.indexOf(like.goal) % SOURCES.length] : like.source),
      month: like.month,
      companies: 1,
      employees,
      revenue: Math.round(employees * (150 + r() * 200)) * 1000,
    };
  });
  return cache;
}

const { goal, use, engine, month } = FIELDS;

// The fields, listed under the same kind of headings as the pivot table in Revenue Operations.
const KIND = 'What they need';
const PROGRESS = 'Progress';
const WHERE = 'Who and where';

// The groupings, shared with Pull analytics on the same page (companyAnalytics.js).
export const COMPANY_DIMENSIONS = {
  goal: { ...goal, section: KIND },
  use: { ...use, section: KIND, within: true }, // each use belongs to one goal
  engine: { ...engine, section: KIND },
  offering: { section: PROGRESS, label: 'Best-fit offering', order: OFFERING_NAMES },
  stage: { section: PROGRESS, label: 'Stage', order: [...STAGES].sort((a, b) => STAGE_RANK[a] - STAGE_RANK[b]) },
  source: { section: PROGRESS, label: 'Lead source', order: LEAD_SOURCES },
  month: { ...month, section: PROGRESS, label: 'Month of buying signal' },
  area: { section: WHERE, label: 'Industry', order: AREAS.map((a) => a.name) },
  state: { section: WHERE, label: 'State', order: [...new Set(companies().map((c) => c.state))].sort() },
};

export const salesPivot = createPivot({
  storeKey: 'profound-gtm-sales-pivot',
  records: companies,
  dimensions: COMPANY_DIMENSIONS,

  measures: {
    companies: { section: 'Companies', label: 'Number of companies', format: 'count', aggs: ['count'], plain: true },
    employees: { section: 'Companies', label: 'Number of employees', format: 'number', aggs: ['sum', 'average', 'min', 'max'] },
    revenue: { section: 'Money', label: 'Estimated revenue', format: 'money', aggs: ['sum', 'average', 'min', 'max'] },
  },
  start: { filterFields: ['state', 'source'], rows: ['goal'], cols: ['stage'], value: { measure: 'companies', agg: 'count' } },
  title: 'Analysis Table',
  fieldsTitle: 'Analysis Table fields',
  totalsChoice: false,
  noun: 'companies',
  intro: 'Slice companies by what they would use us for, the offering that fits them, how far along they are, and who and where they are',
  note: 'Sample data. Estimated revenue is each company’s own revenue for one year.',
  linkedExample: 'use and goal',
  linked: new Set(['use|goal']),
});
