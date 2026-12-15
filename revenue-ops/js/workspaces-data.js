// SAMPLE DATA: made-up workspaces for the pivot table and the workspaces spreadsheet on Activity Mapping. A
// workspace is where a customer tracks and improves how AI answers talk about one product of a brand, or one
// product of an agency's client. Each one has a goal and a use, a size, a main answer engine, a market,
// a stage, who handles it, where it came from, how visible the brand is, what it costs and how long each
// step took.
// They are opened month by month so that the open workspaces times their monthly price are always exactly the
// revenue in the graph (forecasting.js), and they come out the same on every load that day.

import { GTM_LEADS, TEAM } from '../../js/team.js';
import { rng } from '../../js/rng.js';
import { monthlyRevenue } from './forecasting.js';
import { priceOf } from './assumptions.js';
import { CUSTOMERS, PLAN_NAMES } from './customer-list.js';

// items are [value, weight, …]. Gives the whole item.
const pick = (r, items) => {
  let x = r() * items.reduce((s, i) => s + i[1], 0);
  return items.find((i) => (x -= i[1]) < 0) || items[items.length - 1];
};

// ---------- Categories ----------

// What a workspace is for, how common it is, how much its visibility tends to grow compared to the others,
// and what it is mostly used for.
export const GOALS = [
  ['Brand visibility', 28, 1, [['Share of voice', 40], ['Competitor tracking', 35], ['Brand sentiment', 25]]],
  ['Content', 24, 1.25, [['New articles', 40], ['Content refresh', 35], ['Comparison pages', 25]]],
  ['Website and crawlers', 16, 0.85, [['AI crawler access', 40], ['Traffic from AI answers', 40], ['Structured data', 20]]],
  ['Prompt research', 13, 0.8, [['Topic demand', 55], ['New market research', 45]]],
  ['Citations and PR', 11, 1.1, [['Citation outreach', 60], ['Community and reviews', 40]]],
  ['Shopping', 8, 1.15, [['Product listings', 55], ['Shopping answers', 45]]],
];
// Shopping is mostly for the customers that sell products.
const SELLS_PRODUCTS = ['Healthcare', 'Automotive', 'Agency', 'Travel', 'E-commerce tech', 'Retail', 'Travel and hospitality', 'Pharmaceuticals'];

// Prompts tracked each day, how common the size is, and the days to first insights and from there to the goal.
const SIZES = [
  ['Up to 100 prompts', 34, [20, 100], [12, 26], [35, 80]],
  ['101–300 prompts', 36, [101, 300], [16, 34], [45, 105]],
  ['301–750 prompts', 21, [301, 750], [22, 46], [60, 135]],
  ['Over 750 prompts', 9, [751, 2000], [30, 62], [80, 170]],
];
const ENGINES = [['ChatGPT', 42], ['Google AI Overviews', 18], ['Perplexity', 14], ['Gemini', 10], ['Google AI Mode', 7], ['Claude', 5], ['Grok', 4]];
const MARKETS = [['United States', 62], ['United Kingdom', 10], ['Canada', 8], ['Germany', 6], ['France', 5], ['Australia', 5], ['Brazil', 4]];
export const SOURCES = [['Google Ads', 20], ['Events', 14], ['Agency referral', 24], ['Customer referral', 14], ['SEO / organic', 14], ['Social media', 8], ['AI answers', 6]];
// Marketing cost per workspace signed, by source.
const SOURCE_COST = { 'Google Ads': 1500, Events: 2400, 'Agency referral': 300, 'Customer referral': 150, 'SEO / organic': 600, 'Social media': 900, 'AI answers': 400 };

const STAGES = ['Setup', 'Baseline', 'First insights', 'Content and fixes', 'Measuring', 'Goal reached'];
export const DONE_STAGES = [STAGES[5]];
const ROLE_BY_STAGE = ['Onboarding specialist', 'Onboarding specialist', 'AI search strategist', 'Content strategist', 'Analytics specialist', 'Customer success manager'];

// The steps between opening a workspace and reaching its first goal, in order, for the timeline on Activity
// Mapping by Workspaces. The first three add up to daysToInsights and the last three to daysToGoal. share:
// the part of that time each one takes, as a range. busy: how much contact there is in each day of it,
// compared to the others. stage: where the workspace is during that step.
export const TIMELINE = [
  { key: 'setup', part: 'daysToInsights', share: [0.2, 0.4], busy: 2.6, stage: 0 },
  { key: 'baseline', part: 'daysToInsights', share: [0.3, 0.5], busy: 0.7, stage: 1 },
  { key: 'insights', part: 'daysToInsights', share: [0.2, 0.35], busy: 1.8, stage: 2 },
  { key: 'plan', part: 'daysToGoal', share: [0.1, 0.2], busy: 2, stage: 3 },
  { key: 'content', part: 'daysToGoal', share: [0.35, 0.5], busy: 1.2, stage: 3 },
  { key: 'measuring', part: 'daysToGoal', share: [0.3, 0.5], busy: 0.6, stage: 4 },
];

// Contracts run for a year from the day the workspace opens, then renew.
export const RENEWALS = ['Under 30 days', '1–3 months', '3–6 months', '6–12 months'];
const renewalIn = (days) => RENEWALS[days < 30 ? 0 : days < 91 ? 1 : days < 182 ? 2 : 3];

// The people on Enrichment and Sequencing who aren't GTM associates, with how often each one gets a workspace.
const LEADS = TEAM.filter((t) => !GTM_LEADS.includes(t.name)).map((t, i) => [t.name, 12 - ((i * 4) % 7)]);

// Each lead runs a team of customer success managers, with enough of them that nobody has more open
// workspaces than this. ASSUMPTION: change the limit here.
export const MOST_WORKSPACES = 50;

const DAY = 864e5;
const today0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const monthLabel = (d) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const months = monthlyRevenue();
const names = (list) => list.map(([name]) => name);

// ---------- Fields (the spreadsheet's filters; the pivot table picks from them in pivot.js) ----------

export const DIMENSIONS = {
  goal: { label: 'Goal', order: names(GOALS) },
  use: { label: 'Use', order: GOALS.flatMap((g) => names(g[3])) },
  plan: { label: 'Pricing plan', order: Object.values(PLAN_NAMES) },
  industry: { label: 'Customer industry', order: [...new Set(CUSTOMERS.map((c) => c.industry))].sort() },
  companySize: { label: 'Customer size', order: ['Startup', 'Mid-market', 'Enterprise'] },
  customer: { label: 'Customer', order: CUSTOMERS.map((c) => c.company).sort((a, b) => a.localeCompare(b)) },
  size: { label: 'Workspace size', order: names(SIZES) },
  engine: { label: 'Main answer engine', order: names(ENGINES) },
  market: { label: 'Market', order: names(MARKETS) },
  stage: { label: 'Stage', order: STAGES },
  renewal: { label: 'Time to renewal', order: RENEWALS },
  role: { label: 'Handled by', order: [...new Set(ROLE_BY_STAGE)] },
  lead: { label: 'Workspace lead', order: names(LEADS) },
  source: { label: 'Marketing source', order: names(SOURCES) },
  month: { label: 'Month opened', order: months.map((m) => monthLabel(new Date(m.year, m.month, 1))) },
};

// The pivot table's values. of: worked out from the workspace, where it isn't stored on it. With the agg
// 'ratio' it gives [top, bottom], added up over the workspaces before dividing.
const done = (w) => DONE_STAGES.includes(w.stage);
export const MEASURES = {
  workspaces: { section: 'Workspaces', label: 'Number of workspaces', format: 'count', aggs: ['count'], plain: true, of: () => 1 },
  doneShare: { section: 'Workspaces', label: 'Share that reached their goal', format: 'percent', aggs: ['ratio'], plain: true, of: (w) => [done(w) ? 1 : 0, 1] },
  yearly: { section: 'Money', label: 'Yearly price', format: 'money', aggs: ['sum', 'average', 'min', 'max'] },
  billed: { section: 'Money', label: 'Billed so far', format: 'money', aggs: ['sum', 'average', 'min', 'max'] },
  marketingReturn: { section: 'Money', label: 'Billed per $1 of marketing', format: 'cents', aggs: ['ratio'], plain: true, of: (w) => [w.billed, w.marketingCost] },
  visibility: { section: 'Results', label: 'Visibility in AI answers (%)', format: 'number', aggs: ['average', 'min', 'max'] },
  lift: { section: 'Results', label: 'Points of visibility gained', format: 'number', aggs: ['average', 'min', 'max'] },
  visits: { section: 'Results', label: 'Monthly visits from AI answers', format: 'number', aggs: ['sum', 'average', 'min', 'max'] },
  daysToInsights: { section: 'Speed', label: 'Days to first insights', format: 'number', aggs: ['average', 'min', 'max'] },
  daysToGoal: { section: 'Speed', label: 'Days from insights to goal', format: 'number', aggs: ['average', 'min', 'max'] },
  openDays: { section: 'Speed', label: 'Age of workspaces still working on their goal (days)', format: 'number', aggs: ['average', 'min', 'max'], of: (w) => (done(w) ? null : w.daysOpen) },
  responseHours: { section: 'Client service', label: 'Hours to reply to a client', format: 'number', aggs: ['average', 'min', 'max'] },
};

// ---------- Which customer opens a workspace, and when ----------

// How many workspaces a customer opens next to the others. Agencies have one for each client, so they open more.
const PULL = { Enterprise: 3, 'Mid-market': 2, Startup: 1 };
const pullOf = (c) => (c.plan === 'agency' ? 8 : PULL[c.size]) * (0.6 + rng(`pull-${c.company}`)() * 0.8);
const PULLS = CUSTOMERS.map((c) => [c, pullOf(c)]);

// The next customer joins once this many workspaces are open, so that all of them have joined by the time
// last year ends.
const JOINS_EVERY = 2.6;

// Opens workspaces until the open ones cost as much each month as that month's revenue.
function opened() {
  const t = today0();
  const out = [];
  const started = new Set();
  let monthly = 0;
  for (const { year, month, revenue } of months) {
    while (monthly < revenue) {
      const n = out.length;
      const r = rng(`opened-${n}`);
      // A price only fits when what is left can still be filled exactly, so $500 is never left over.
      const left = revenue - monthly;
      const fits = ([c]) => priceOf(c.plan) <= left && left - priceOf(c.plan) !== 500;
      let joined = PULLS.slice(0, 1 + Math.floor(n / JOINS_EVERY)).filter(fits);
      // If nobody who has joined fits, the next customer on the other plan joins now.
      if (!joined.length) joined = [PULLS.find(fits)];
      const [customer] = joined.find(([c]) => !started.has(c)) || pick(r, joined);
      started.add(customer);
      monthly += priceOf(customer.plan);
      out.push({ n, customer, opened: new Date(year, month, 1 + Math.floor(r() * new Date(year, month + 1, 0).getDate())) });
    }
  }
  // This month is only open up to today.
  return out.filter((w) => w.opened <= t);
}

// ---------- Workspaces ----------

// Splits a whole number by weight. The parts are whole numbers that add back up to it.
function split(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let seen = 0, given = 0;
  return weights.map((w) => {
    seen += w;
    const part = Math.round((seen / sum) * total) - given;
    given += part;
    return part;
  });
}

// Everything about a workspace that doesn't depend on the customer's contract. key keeps it the same on every load,
// and favourite is a goal that is more likely than the others.
function work(key, industry, back, favourite = null) {
  const r = rng(key);
  const between = ([a, b]) => a + r() * (b - a);
  const goals = GOALS.map((g) => [g, g[1] * (g[0] === favourite ? 2.5 : 1) * (g[0] === 'Shopping' && !SELLS_PRODUCTS.includes(industry) ? 0.15 : 1)]);
  const [goal, , grows, uses] = pick(r, goals)[0];
  const [use] = pick(r, uses);
  const [size, , prompts, toInsights, toGoal] = pick(r, SIZES);
  const daysToInsights = Math.round(between(toInsights));
  const daysToGoal = Math.round(between(toGoal) * (goal === 'Website and crawlers' ? 0.75 : 1));
  const parts = (part, days) => split(days, TIMELINE.filter((s) => s.part === part).map((s) => between(s.share)));
  const lengths = [...parts('daysToInsights', daysToInsights), ...parts('daysToGoal', daysToGoal)];
  // About one in seven never gets past measuring, since the answers haven't moved enough.
  const stuck = r() < 0.15;
  let left = back;
  const at = lengths.findIndex((d) => (left -= d) < 0);
  const stage = at < 0 ? (stuck ? 4 : 5) : TIMELINE[at].stage;
  const reached = stage === 5;
  const full = daysToInsights + daysToGoal;

  const before = between([3, 34]);
  const gain = Math.max(0, between([6, 24]) * grows * (stuck ? 0.35 : 1));
  const progress = Math.max(0, Math.min(1, (back - daysToInsights) / daysToGoal));
  const lift = Math.round(gain * progress);
  const visibility = Math.round(before) + lift;
  const tracked = Math.round(between(prompts));

  // Some clients write every few days and others hardly ever, so touchpoints vary a lot between workspaces
  // that have been open just as long.
  const active = reached ? full : back;
  const touchpoints = Math.round(1 + r() * 4 + (active / 12) * Math.exp(Math.log(0.4) + r() * Math.log(8)));
  const touches = split(touchpoints, lengths.map((d, k) => d * TIMELINE[k].busy * (0.6 + r() * 0.8) + 0.01));
  return {
    goal, use, size, prompts: tracked,
    engine: pick(r, ENGINES)[0], market: pick(r, MARKETS)[0], source: pick(r, SOURCES)[0],
    stage: STAGES[stage], role: ROLE_BY_STAGE[stage], lead: pick(r, LEADS)[0],
    before: Math.round(before), visibility, lift,
    visits: stage < 2 ? null : Math.round(tracked * visibility * between([0.25, 0.9])),
    daysToInsights: back >= daysToInsights ? daysToInsights : null,
    daysToGoal: reached ? daysToGoal : null,
    touchpoints, responseHours: Math.round(Math.exp(Math.log(2) + r() * Math.log(14)) * 10) / 10,
    timeline: reached ? Object.fromEntries(TIMELINE.map(({ key: k }, i) => [k, { days: lengths[i], touchpoints: touches[i] }])) : null,
    costRange: between([0.7, 1.3]),
  };
}

function build() {
  const t = today0();
  const seq = {};
  return opened().sort((a, b) => a.opened - b.opened || a.n - b.n).map(({ n, customer, opened: day }) => {
    const back = Math.round((t - day) / DAY);
    const { costRange, ...about } = work(`workspace-${n}`, customer.industry, back);
    const price = priceOf(customer.plan);
    const year = day.getFullYear();
    seq[year] = (seq[year] || 0) + 1;
    customer.startDate ||= `${year}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    // Billed for every month it was open, the first one in full.
    const billedMonths = (t.getFullYear() - year) * 12 + t.getMonth() - day.getMonth() + 1;
    let renews = new Date(year + 1, day.getMonth(), day.getDate());
    while (renews <= t) renews = new Date(renews.getFullYear() + 1, renews.getMonth(), renews.getDate());
    const renewalDays = Math.round((renews - t) / DAY);
    return {
      id: `WS-${year}-${String(seq[year]).padStart(4, '0')}`,
      customer: customer.company, plan: PLAN_NAMES[customer.plan], industry: customer.industry, companySize: customer.size,
      opened: day, month: monthLabel(day), daysOpen: back, ...about,
      price, yearly: price * 12, billed: price * billedMonths, marketingCost: Math.round(SOURCE_COST[about.source] * costRange),
      renews, renewalDays, renewal: renewalIn(renewalDays),
    };
  }).reverse(); // newest first
}

// Our customers' workspaces, each one open and paid for every month.
export const RECORDS = build();

const byCustomer = new Map(CUSTOMERS.map((c) => [c.company, []]));
for (const w of RECORDS) byCustomer.get(w.customer).push(w);
export const workspacesOf = (c) => byCustomer.get(c.company);

// What a workspace was billed this year, up to this month or, with whole, up to December.
export function billedThisYear(w, whole = false) {
  const now = today0();
  const first = w.opened.getFullYear() < now.getFullYear() ? 0 : w.opened.getMonth();
  return w.price * ((whole ? 11 : now.getMonth()) - first + 1);
}

// What a company in Sales Operations would use us for, if it first looked for something like this back days ago.
// These companies aren't customers, so their workspaces are never counted.
export function wouldUse(name, area, favourite, back) {
  const day = new Date(today0() - back * DAY);
  return { ...work(`prospect-${name}`, area, back, favourite), month: monthLabel(day) };
}
