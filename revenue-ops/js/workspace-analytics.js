// Pull analytics, on Activity Mapping by Workspaces: type what to compare and get it
// back from all of the workspaces. The box is the one on Accounts (js/analytics.js), and it reads questions
// the same way as the one above Customers (customer-analytics.js): it looks for words it knows, and
// says so when it doesn't know one. It is not an AI and never guesses.

import { analyticsBox, bindAnalytics, correlation, strength } from '../../js/analytics.js';
import { RECORDS, DIMENSIONS, DONE_STAGES } from './workspaces-data.js';
import { understand, high, result, FILLER as COMMON } from './customer-analytics.js';
import { cramersV, strengthOf, BY_DEFINITION } from './pivot.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (v) => '$' + (v >= 999500 ? `${(v / 1e6).toFixed(2)}M` : v >= 9950 ? `${Math.round(v / 1000)}k` : Math.round(v).toLocaleString('en-US'));
const whole = (v) => Math.round(v).toLocaleString('en-US');
const one = (v) => v.toFixed(1);
const percent = (v) => `${Math.round(v)}%`;
const sum = (list, of) => list.reduce((s, x) => s + of(x), 0);
const reached = (w) => DONE_STAGES.includes(w.stage);
const MOST = 15; // rows shown in an answer

// of: the number for one workspace, or null where it has none yet. A group of workspaces shows the average, or
// the total with total: true. all: worked out for a whole group instead, so it has no number per workspace.
const METRICS = {
  workspaces: { name: 'Number of workspaces', show: whole, all: (list) => list.length },
  reached: { name: 'Share that reached their goal', show: percent, of: (w) => (reached(w) ? 100 : 0) },
  monthly: { name: 'Monthly revenue', show: money, total: true, of: (w) => w.price },
  yearly: { name: 'Yearly price', show: money, of: (w) => w.yearly },
  billed: { name: 'Billed so far', show: money, total: true, of: (w) => w.billed },
  marketingReturn: { name: 'Return on marketing (billed per $1)', show: (v) => `$${v.toFixed(2)}`, all: (list) => sum(list, (w) => w.billed) / sum(list, (w) => w.marketingCost) },
  marketingCost: { name: 'Marketing cost', show: money, of: (w) => w.marketingCost },
  visibility: { name: 'Visibility in AI answers', show: percent, of: (w) => w.visibility },
  lift: { name: 'Points of visibility gained', show: one, of: (w) => w.lift },
  visits: { name: 'Monthly visits from AI answers', show: whole, of: (w) => w.visits },
  prompts: { name: 'Prompts tracked', show: whole, of: (w) => w.prompts },
  daysToInsights: { name: 'Days to first insights', show: whole, of: (w) => w.daysToInsights },
  daysToGoal: { name: 'Days from first insights to goal', show: whole, of: (w) => w.daysToGoal },
  contentDays: { name: 'Days spent on content and fixes', show: whole, of: (w) => w.timeline && w.timeline.content.days },
  measuringDays: { name: 'Days spent measuring', show: whole, of: (w) => w.timeline && w.timeline.measuring.days },
  openDays: { name: 'Days open (goal not reached yet)', show: whole, of: (w) => (reached(w) ? null : w.daysOpen) },
  renewalDays: { name: 'Days to renewal', show: whole, of: (w) => w.renewalDays },
  touchpoints: { name: 'Touchpoints', show: one, of: (w) => w.touchpoints },
  responseHours: { name: 'Hours to reply to a client', show: one, of: (w) => w.responseHours },
};

// Longer phrases come first, so "workspace size" is not read as just "workspace".
const WORDS = [
  ['metric', 'daysToInsights', /\b(days |time |how long )?(from setup )?to (the )?first insights?( days)?\b/],
  ['metric', 'daysToGoal', /\b(days |time |how long )?(from )?(first )?insights? to (the )?goals?( days)?\b|\b(days|time|how long) to (reach )?(the |their )?goals?\b/],
  ['metric', 'contentDays', /\bdays (spent )?(on|in) content( and fixes)?\b/],
  ['metric', 'measuringDays', /\bdays (spent )?(in |on )?measuring\b/],
  ['metric', 'renewalDays', /\bdays (to|until) renewals?\b/],
  ['metric', 'marketingReturn', /\bmarketing returns?\b|\breturns? on marketing\b|\bbilled per (\$1|dollar) of marketing\b|\broi\b/],
  ['metric', 'marketingCost', /\bmarketing (costs?|spend|spending)\b|\bcosts? per workspace\b/],
  ['metric', 'lift', /\b(points of )?visibility (gained?|lift|growth)\b|\b(points|lift) gained\b|\blift\b/],
  ['metric', 'visibility', /\bvisibility( in ai answers| now)?\b/],
  ['metric', 'visits', /\b(monthly )?(ai )?(visits?|traffic)( from ai answers)?\b/],
  ['metric', 'prompts', /\b(number of )?prompts?( tracked)?\b/],
  ['metric', 'reached', /\b(share |percent |percentage )?(of workspaces |that )?(have )?reached (the |their )?goals?\b/],
  ['group', 'companySize', /\b(customer|company) sizes?\b/],
  ['group', 'size', /\b(workspace )?sizes?\b/],
  ['group', 'use', /\buses?( cases?)?\b/],
  ['group', 'goal', /\b(workspace )?goals?\b|\b(types?|kinds?) of workspaces?\b/],
  ['group', 'plan', /\b(pricing )?plans?\b|\bpricing\b|\bbrands?( and | or | vs |\/)agenc(y|ies)\b|\bagenc(y|ies)\b|\bbrands?\b/],
  ['group', 'industry', /\b(customer )?industr(y|ies)\b/],
  ['group', 'customer', /\bcustomers?\b/],
  ['group', 'engine', /\b(main )?(answer |ai )?engines?\b/],
  ['group', 'market', /\bmarkets?\b|\bcountr(y|ies)\b/],
  ['group', 'renewal', /\b(time to )?renewals?\b/],
  ['group', 'source', /\b(marketing |lead )?sources?\b|\breferrals?\b|\bmarketing\b/],
  ['group', 'role', /\bhandled by\b|\broles?\b/],
  ['group', 'lead', /\b(workspace |team )?leads?\b/],
  ['group', 'stage', /\b(workspace )?stages?\b/],
  ['group', 'month', /\bmonths?( opened)?\b|\bover time\b|\btrends?\b/],
  ['metric', 'monthly', /\bmonthly (revenue|price)s?\b|\brevenue\b/],
  ['metric', 'yearly', /\b(yearly|annual) (price|revenue)s?\b|\bprices?\b/],
  ['metric', 'billed', /\bbilled( so far)?\b/],
  ['metric', 'openDays', /\bdays open\b|\bopen days\b|\bage\b/],
  ['metric', 'touchpoints', /\btouch ?points?\b/],
  ['metric', 'responseHours', /\b(client )?(response|reply)( times?| hours?)?\b|\bhours to reply( to a client)?\b/],
  ['metric', 'workspaces', /\bworkspaces?\b/],
];
// understand() is shared with the box above Customers, where "customers" is only filler.
const FILLER = new Set([...COMMON].filter((w) => !/^customers?$/.test(w)).concat('clients', 'driving', 'drives', 'long', 'one', 'opened', 'take', 'takes', 'time', 'days'));

const EXAMPLES = [
  'Monthly revenue correlated to pricing plan',
  'Touchpoints correlated to days to first insights',
  'Visibility gained correlated to goal',
  'How many workspaces does each workspace lead have?',
];

const HELP = 'Try comparing number of workspaces, share that reached their goal, monthly revenue, yearly price, billed so far, marketing cost or return, visibility, visibility gained, visits from AI answers, prompts tracked, days to first insights or to the goal, touchpoints, or response time with each other, or with goal, use, pricing plan, industry, customer, customer size, workspace size, engine, market, stage, renewal, marketing source, workspace lead, or month.';
const sorry = (why) => ({ html: `<p>${why} ${HELP}</p>` });
const lower = (name) => name[0].toLowerCase() + name.slice(1);
const has = (m) => (c) => m.of(c) != null;
const overall = (m, list) => (m.all ? m.all(list) : sum(list, m.of) / (m.total ? 1 : list.length));
const from = (n, more = '') => (n < RECORDS.length ? `From the ${whole(n)} of ${whole(RECORDS.length)} workspaces that have this information.${more}` : `From all ${whole(n)} workspaces.${more}`);

function groupsOf(list, field) {
  const sets = new Map(DIMENSIONS[field].order.map((v) => [v, []]));
  list.forEach((c) => sets.get(c[field]).push(c));
  return [...sets].filter(([, l]) => l.length);
}

// The rows to show: the highest first, or in order for months.
function shown(rows, field) {
  if (field === 'month') return { rows, more: '' };
  return { rows: rows.slice(0, MOST), more: rows.length > MOST ? ` Showing the top ${MOST} of ${rows.length}.` : '' };
}

// One number for each group, such as monthly revenue by marketing source.
function metricByGroup(m, field) {
  const label = DIMENSIONS[field].label;
  const list = RECORDS.filter((c) => (!m.of || has(m)(c)) && DIMENSIONS[field].order.includes(c[field]));
  const counting = m === METRICS.workspaces;
  const rows = groupsOf(list, field).map(([name, l]) => ({ label: name, value: overall(m, l), extra: whole(l.length), n: l.length }));
  const ranked = [...rows].sort((a, b) => b.value - a.value);
  const few = !counting && [ranked[0], ranked[ranked.length - 1]].some((r) => r.n < 10) ? ' Some groups have fewer than 10 workspaces, so keep that in mind.' : '';
  const part = shown(field === 'month' ? rows : ranked, field);
  return result({
    title: `${counting || m.all || m.total || m === METRICS.reached ? m.name : `Average ${lower(m.name)}`} by ${label.toLowerCase()}`,
    text: high(ranked, (r) => m.show(r.value)) + few,
    first: label, second: counting ? 'Workspaces' : m.total ? 'Total' : m.all || m === METRICS.reached ? 'Result' : 'Average', third: counting ? '' : 'Workspaces',
    rows: part.rows, show: m.show, from: from(list.length, part.more),
  });
}

// Two numbers: how closely they move together, and the first one at five levels of the second.
function metricByMetric(a, b) {
  const list = RECORDS.filter((c) => has(a)(c) && has(b)(c));
  const r = correlation(list.map(b.of), list.map(a.of));
  if (r === null) return sorry(`Every workspace with a number for ${lower(a.name)} has the same ${lower(b.name)}, so there is nothing to compare.`);
  const sorted = [...list].sort((x, y) => b.of(x) - b.of(y));
  const levels = b === METRICS.reached
    ? [['Goal not reached', list.filter((w) => !reached(w))], ['Goal reached', list.filter(reached)]]
    : [0, 1, 2, 3, 4].map((i) => {
      const l = sorted.slice(Math.round((i * sorted.length) / 5), Math.round(((i + 1) * sorted.length) / 5));
      return [`${b.show(b.of(l[0]))} to ${b.show(b.of(l[l.length - 1]))}`, l];
    });
  const link = Math.abs(r) < 0.1 ? 'There is no clear link' : `There is a ${strength(r)} ${r > 0 ? 'positive' : 'negative'} link`;
  const meaning = Math.abs(r) < 0.3 ? '' : r > 0 ? ' When one is higher, the other tends to be higher too.' : ' When one is higher, the other tends to be lower.';
  return result({
    title: `${a.name} and ${lower(b.name)}`,
    text: `${link} between the two (correlation ${r.toFixed(2).replace('-', '−')}).${meaning}`,
    first: b.name, second: a === METRICS.reached ? 'Share that reached it' : `Average ${lower(a.name)}`, third: 'Workspaces',
    rows: levels.map(([label, l]) => ({ label, value: sum(l, a.of) / l.length, extra: whole(l.length) })),
    show: a.show, from: from(list.length),
  });
}

// Two groupings: how strongly they go together, and the most common pairing for each.
function groupByGroup(x, y) {
  const [a, b] = [DIMENSIONS[x], DIMENSIONS[y]];
  const v = cramersV(RECORDS, x, y);
  const tied = BY_DEFINITION.has(`${x}|${y}`) || BY_DEFINITION.has(`${y}|${x}`);
  const name = strengthOf(v);
  const list = RECORDS.filter((c) => a.order.includes(c[x]) && b.order.includes(c[y]));
  const rows = groupsOf(list, x).map(([label, l]) => {
    const [top, n] = groupsOf(l, y).map(([k, m]) => [k, m.length]).sort((p, q) => q[1] - p[1])[0];
    return { label, value: l.length, extra: `${esc(top)} (${percent((n / l.length) * 100)})` };
  });
  const part = shown(x === 'month' ? rows : rows.sort((p, q) => q.value - p.value), x);
  return result({
    title: `${a.label} and ${b.label.toLowerCase()}`,
    text: tied ? 'These two are linked by definition, since one follows from the other.'
      : `${name === 'none' ? 'There is no clear link' : `There is a ${name} link`} between the two (${(v || 0).toFixed(2)} on a scale from 0 to 1).`,
    first: a.label, second: 'Workspaces', third: `Most common ${b.label.toLowerCase()}`,
    rows: part.rows, show: whole, from: from(list.length, part.more),
  });
}

export function answer(text) {
  const { metrics: found, groups, unknown } = understand(text, WORDS, FILLER);
  if (unknown.length) return sorry(`I can’t pull that from the workspaces, since I don’t know “${esc(unknown.slice(0, 3).join(' '))}” here.`);
  // "workspaces" is often just part of the sentence, as in "the yearly price of workspaces".
  const metrics = found.length + groups.length > 1 && found.length > 1 ? found.filter((k) => k !== 'workspaces') : found;
  if (groups.length === 2 && (!metrics.length || metrics[0] === 'workspaces')) return groupByGroup(...groups);
  if (metrics.length + groups.length > 2) return sorry('I can only compare two things at a time.');
  if (groups.length) return metricByGroup(METRICS[metrics[0] || 'workspaces'], groups[0]);
  if (metrics.length === 2) {
    const [a, b] = metrics.map((k) => METRICS[k]);
    const grouped = [a, b].find((m) => !m.of);
    return grouped ? sorry(`${grouped.name} is worked out for a group of workspaces, so pick a group to split it by.`) : metricByMetric(a, b);
  }
  if (metrics.length) return metricByGroup(METRICS[metrics[0]], 'goal');
  return sorry('I can’t tell what to compare.');
}

const ui = { chat: [], draft: '' };

export const workspaceAnalyticsView = () => `<div class="ws-an">${analyticsBox(ui, EXAMPLES)}</div>`;

export function bindWorkspaceAnalytics(root) {
  const el = root.querySelector('.ws-an');
  const bind = () => bindAnalytics(el, ui, { reply: answer, redraw: () => { el.innerHTML = analyticsBox(ui, EXAMPLES); bind(); } });
  bind();
}
