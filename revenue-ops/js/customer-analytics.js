// Pull analytics, above Customers: type what to compare and get it back from the customers and
// their workspaces. The box itself is the one on Accounts, in js/analytics.js. Like that one it only
// looks for words it knows. It is not an AI and never guesses: a word it doesn't know gets a
// message saying so, instead of an answer to a different question.

import { analyticsBox, bindAnalytics, correlation, strength } from '../../js/analytics.js';
import { workspacesOf } from './customer-workspaces.js';
import { CUSTOMERS } from './customers.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sum = (list, of) => list.reduce((s, x) => s + of(x), 0);
const money = (v) => '$' + (v >= 999500 ? `${(v / 1e6).toFixed(2)}M` : v >= 9950 ? `${Math.round(v / 1000)}k` : Math.round(v).toLocaleString('en-US'));
const whole = (v) => Math.round(v).toLocaleString('en-US');
const percent = (v) => `${Math.round(v)}%`;

// What can be measured. of: for one customer. workspaces: for a group of workspaces, where that makes sense.
const METRICS = {
  currentUsers: { name: 'Current users', show: whole, of: (c) => c.currentUsers },
  growth: { name: 'Growth in workspaces', show: (v) => `${v.toFixed(1)}×`, of: (c) => c.growth ?? 1 },
  share: { name: 'Share of what they could track', show: percent, of: (c) => c.share },
  expected: { name: 'Expected revenue', show: money, of: (c) => c.expected },
  current: { name: 'Current revenue', show: money, of: (c) => c.current },
  reached: { name: 'Share of expected revenue reached', show: percent, of: (c) => (c.current / c.expected) * 100 },
  top: { name: 'Revenue from the top goal', show: money, of: (c) => c.topRevenue },
  workspaces: { name: 'Number of workspaces', show: whole, of: (c) => c.open, workspaces: (list) => list.length },
  yearly: { name: 'Yearly price', show: money, of: (c) => sum(workspacesOf(c), (x) => x.yearly), workspaces: (list) => sum(list, (x) => x.yearly), total: true },
  visibility: { name: 'Visibility in AI answers', show: percent, of: (c) => sum(workspacesOf(c), (x) => x.visibility) / c.open, workspaces: (list) => sum(list, (x) => x.visibility) / list.length },
  tenure: { name: 'Years as a customer', show: (v) => v.toFixed(1), of: (c) => (Date.now() - new Date(`${c.startDate}T12:00:00`)) / (365.25 * 864e5) },
};

const GROUPS = {
  championType: { name: 'champion type', of: (c) => c.championType },
  plan: { name: 'pricing', of: (c) => c.planName },
  industry: { name: 'industry', of: (c) => c.industry },
  size: { name: 'company size', of: (c) => c.size },
  goal: { name: 'goal', workspaces: true, of: (x) => x.goal },
  stage: { name: 'stage', workspaces: true, of: (x) => x.stage },
};

// Longer phrases come first, so "current users" is not read as just "users". Words that are
// found are taken out before the next line looks.
const WORDS = [
  ['metric', 'top', /\b(revenue from )?(the )?(top|biggest) goals?\b|\bgoals? (is |are )?driving the most revenue\b/],
  ['group', 'championType', /\bchampion types?\b|\btypes? of champions?\b|\bchampions?\b/],
  ['group', 'plan', /\b(pricing )?plans?\b|\bpricing\b|\bbrands?( and | or | vs |\/)agenc(y|ies)\b|\bagenc(y|ies)\b|\bbrands?\b/],
  ['group', 'industry', /\bindustr(y|ies)\b/],
  ['group', 'size', /\b(company|customer) sizes?\b|\bsizes?\b/],
  ['group', 'goal', /\b(workspace )?goals?\b|\b(types?|kinds?) of workspaces?\b/],
  ['group', 'stage', /\b(workspace )?stages?\b/],
  ['metric', 'reached', /\b(share|percent|percentage|%) of expected( revenue)?( reached)?\b|\brevenue gaps?\b|\bgaps?\b/],
  ['metric', 'visibility', /\b(average )?visibility( in ai answers)?\b/],
  ['metric', 'yearly', /\byearly (price|revenue)s?\b|\bannual (price|revenue)s?\b/],
  ['metric', 'current', /\bcurrent revenue\b/],
  ['metric', 'expected', /\bexpected revenue\b|\brevenue\b/],
  ['metric', 'share', /\b(share|percent|percentage) of (what they could track|workspaces)\b|\bcoverage\b/],
  ['metric', 'growth', /\b(workspace )?growth( in workspaces)?\b/],
  ['metric', 'currentUsers', /\b(current|active) users?\b/],
  ['metric', 'currentUsers', /\busers?\b/],
  ['metric', 'workspaces', /\bworkspaces?\b/],
  ['metric', 'tenure', /\byears as a customer\b|\btenure\b|\bhow long\b/],
];

// Words that can be in a question without changing what is asked.
export const FILLER = new Set(`a about across all an analytics and are as at average been between bring brings by client clients companies company compare
  compared comparison correlate correlated correlates correlation customer customers do does each every for from give has have
  highest how i in is it least link linked list lowest make makes many me most much my number of on or our per pull rank ranked related
  relate relation relationship show that the their there they to total us versus vs we what which who with`.split(/\s+/));

export const EXAMPLES = [
  'Expected revenue correlated to pricing plan',
  'Growth in workspaces correlated to current users',
  'Yearly price correlated to goal',
  'How many workspaces are in each stage?',
];

const HELP = 'Try comparing expected or current revenue, current users, growth, number of workspaces, yearly price, visibility, or years as a customer with each other, or with pricing plan, industry, company size, champion type, goal, or stage.';
const sorry = (why) => ({ html: `<p>${why} ${HELP}</p>` });

// words and filler are the ones a page knows. Also used by workspace-analytics.js.
export function understand(text, words = WORDS, filler = FILLER) {
  let left = text.toLowerCase().replace(/[’']s\b/g, '');
  const found = [];
  for (const [kind, key, pattern] of words) {
    const at = left.search(pattern);
    if (at < 0) continue;
    if (!found.some((f) => f.key === key)) found.push({ kind, key, at });
    left = left.replace(new RegExp(pattern, 'g'), (m) => ' '.repeat(m.length));
  }
  found.sort((a, b) => a.at - b.at);
  return {
    metrics: found.filter((f) => f.kind === 'metric').map((f) => f.key),
    groups: found.filter((f) => f.kind === 'group').map((f) => f.key),
    unknown: (left.match(/[a-z0-9]+/g) || []).filter((w) => !filler.has(w)),
  };
}

export const high = (rows, name) => {
  const top = rows[0], low = rows[rows.length - 1];
  if (rows.length < 2 || name(top) === name(low)) return `It is the same for every one, at ${name(top)}.`;
  return `Highest for <b>${esc(top.label)}</b> at ${name(top)}, lowest for <b>${esc(low.label)}</b> at ${name(low)}.`;
};

// rows are { label, value, extra }, the highest first. extra is an already formatted second number.
export function result({ title, text, first, second, third, rows, show, from }) {
  const max = Math.max(...rows.map((r) => r.value)) || 1;
  return {
    html: `
      <h3>${title}</h3>
      <p>${text}</p>
      <table class="an-table">
        <thead><tr><th scope="col">${first}</th><th scope="col"><span class="sr">Chart</span></th><th scope="col">${second}</th>${third ? `<th scope="col">${third}</th>` : ''}</tr></thead>
        <tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th><td class="an-bar"><i style="width:${(r.value / max) * 100}%"></i></td><td>${show(r.value)}</td>${third ? `<td>${r.extra}</td>` : ''}</tr>`).join('')}</tbody>
      </table>
      <p class="an-from">${from} Sample data.</p>`,
  };
}

export function answer(text) {
  const { metrics, groups, unknown } = understand(text);
  if (unknown.length) return sorry(`I can’t pull that from this page’s data, since I don’t know “${esc(unknown.slice(0, 3).join(' '))}” here.`);
  if (!metrics.length && !groups.length) return sorry('I can’t tell what to compare.');
  if (groups.length > 1 || metrics.length + groups.length > 2) return sorry('I can only compare two things at a time.');

  const all = `From ${CUSTOMERS.length} customers.`;
  const byValue = (a, b) => b.value - a.value;

  if (groups.length) {
    const group = GROUPS[groups[0]];
    const key = metrics[0];
    const metric = METRICS[key];
    const things = group.workspaces ? CUSTOMERS.flatMap(workspacesOf) : CUSTOMERS;
    if (metric && group.workspaces && !metric.workspaces) return sorry(`${metric.name} is counted for each customer, so it can’t be split by ${group.name}.`);
    const sets = new Map();
    things.forEach((x) => sets.set(group.of(x), [...(sets.get(group.of(x)) || []), x]));
    const unit = group.workspaces ? 'Workspaces' : 'Customers';
    const counting = !metric || (group.workspaces && key === 'workspaces');
    const show = counting ? whole : metric.show;
    const rows = [...sets].map(([label, list]) => ({
      label,
      value: counting ? list.length : group.workspaces ? metric.workspaces(list) : sum(list, metric.of) / list.length,
      extra: whole(list.length),
    })).sort(byValue);
    const totalled = group.workspaces && metric?.total;
    return result({
      title: `${counting ? `Number of ${unit.toLowerCase()}` : totalled ? `${metric.name} of all workspaces` : group.workspaces ? metric.name : `Average ${metric.name[0].toLowerCase()}${metric.name.slice(1)}`} by ${group.name}`,
      text: high(rows, (r) => show(r.value)) + (!group.workspaces && !counting ? ' Each group has only a few customers, so keep that in mind.' : ''),
      first: group.name[0].toUpperCase() + group.name.slice(1),
      second: counting ? unit : totalled ? 'Total' : 'Average',
      third: counting ? '' : unit,
      rows, show,
      from: group.workspaces ? `From ${whole(things.length)} workspaces at ${CUSTOMERS.length} customers.` : all,
    });
  }

  const a = METRICS[metrics[0]], b = METRICS[metrics[1]];
  const rows = CUSTOMERS.map((c) => ({ label: c.company, value: a.of(c), extra: b && b.show(b.of(c)) })).sort(byValue);
  if (!b) return result({ title: `${a.name} by customer`, text: high(rows, (r) => a.show(r.value)), first: 'Customer', second: a.name, rows, show: a.show, from: all });

  const r = correlation(CUSTOMERS.map(b.of), CUSTOMERS.map(a.of));
  const link = Math.abs(r) < 0.1 ? 'There is no clear link' : `There is a ${strength(r)} ${r > 0 ? 'positive' : 'negative'} link`;
  const meaning = Math.abs(r) < 0.3 ? '' : r > 0 ? ' When one is higher, the other tends to be higher too.' : ' When one is higher, the other tends to be lower.';
  return result({
    title: `${a.name} and ${b.name.toLowerCase()}`,
    text: `${link} between the two (correlation ${r.toFixed(2).replace('-', '−')}).${meaning} This is only based on ${CUSTOMERS.length} customers, so keep that in mind.`,
    first: 'Customer', second: a.name, third: b.name, rows, show: a.show, from: all,
  });
}

const ui = { chat: [], draft: '' };

export const customerAnalyticsView = () => `<div class="cust-an">${analyticsBox(ui, EXAMPLES)}</div>`;

export function bindCustomerAnalytics(root) {
  const el = root.querySelector('.cust-an');
  const bind = () => bindAnalytics(el, ui, { reply: answer, redraw: () => { el.innerHTML = analyticsBox(ui, EXAMPLES); bind(); } });
  bind();
}
