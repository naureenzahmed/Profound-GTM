// The companies on Incoming Users: every customer, and the companies that signed a contract on Weekly Pipeline
// and are starting next.
// SAMPLE DATA: everything about how they use Profound is made up, including the people who start next and the
// setup steps. Nobody is named, only job titles.

import { rng } from '../../js/rng.js';
import { allDeals } from '../../js/deals.js';
import { companies } from '../../js/salesPivot.js';
import { ACCOUNTS } from '../../js/data.js';
import { SIGNED } from '../../js/accountStatus.js';
import { load } from '../../js/store.js';
import { firstWorkspaces, priceOf } from './assumptions.js';
import { PLAN_NAMES } from './customer-list.js';
import { CUSTOMERS } from './customers.js';
import { goalsOf } from './customer-workspaces.js';
import { titlesOf } from './company-users.js';

// What a company sets up to get the most out of Profound, in order. [key, label, when done, when not done yet]
export const SETUP = [
  ['sso', 'Single sign-on', 'Everyone signs in with their work account', 'People still sign in with a password'],
  ['prompts', 'Prompts and competitors', 'The prompts and competitors they care about are added', 'They are still choosing their prompts'],
  ['domains', 'Agent Analytics', 'Their domains are connected, so we can see AI crawlers and visits', 'No domain is connected yet'],
  ['context', 'Context Manager', 'Their brand guidelines and product details are added', 'Their brand guidelines have not been added yet'],
  ['content', 'First page published', 'They have published a page made with the AI Marketer', 'Nothing has been published yet'],
  ['exports', 'Exports or API', 'Results go to their own reports', 'They only look at results in Profound'],
];

// Who starts next, for each plan.
const STARTS = {
  brand: ['SEO Manager', 'Content Marketer', 'Growth Marketer', 'Brand Manager', 'Data Analyst', 'Communications Manager'],
  agency: ['SEO Strategist', 'Account Manager', 'Content Strategist', 'Technical SEO Specialist', 'Data Analyst'],
};
function incomingAt(name, plan, groups, starts) {
  const r = rng(`incoming-${name}`);
  const titles = [...STARTS[plan]];
  return Array.from({ length: groups }, () => ({ title: titles.splice(Math.floor(r() * titles.length), 1)[0], count: 1 + Math.floor(r() * 3), starts: starts + 7 * Math.floor(r() * 4) }))
    .sort((a, b) => a.starts - b.starts);
}
function setupAt(name, chance) {
  const r = rng(`setup-${name}`);
  // The first steps are done more often than the last ones.
  return Object.fromEntries(SETUP.map(([key], i) => [key, r() < chance - i * 0.1]));
}

export const countOf = (list) => list.reduce((s, x) => s + x.count, 0);
export const setupDone = (c) => SETUP.filter(([k]) => c.setup[k]).length;

const customers = () => CUSTOMERS.map((c) => ({
  company: c.company, website: c.site, plan: PLAN_NAMES[c.plan], industry: c.industry, size: c.size, customer: true, since: c.startDate,
  goals: goalsOf(c).map((g) => g.goal), workspaces: c.open, potential: c.potential * priceOf(c.plan) * 12,
  users: titlesOf(c).map(({ title, count }) => ({ title, count })),
  incoming: incomingAt(c.company, c.plan, Math.floor(rng(`grows-${c.company}`)() * 3.2), 7),
  setup: setupAt(c.company, 1.15),
}));

// Read from Weekly Pipeline each time, since a status can be changed on Accounts.
const starting = () => {
  const all = companies();
  return allDeals(load()).filter((d) => d.status === SIGNED).map(({ a }) => {
    const at = all[ACCOUNTS.indexOf(a)];
    const plan = a.offering === 'brand' ? 'brand' : 'agency';
    const workspaces = firstWorkspaces(at.employees);
    return {
      company: a.name, website: '', plan: PLAN_NAMES[plan], industry: a.area, size: at.employees > 200 ? 'Enterprise' : at.employees > 50 ? 'Mid-market' : 'Startup', customer: false,
      goals: [at.goal], workspaces, potential: workspaces * priceOf(plan) * 12,
      users: [], incoming: incomingAt(a.name, plan, 2, 7), setup: setupAt(a.name, 0.45),
    };
  });
};
export const allCompanies = () => [...customers(), ...starting()];

// Filter options. Each has a test for a company.
export const USER_BANDS = [
  { id: 'u1', label: 'Under 15', test: (v) => v < 15 },
  { id: 'u2', label: '15–29', test: (v) => v >= 15 && v < 30 },
  { id: 'u3', label: '30 or more', test: (v) => v >= 30 },
];
export const DEAL_SIZES = [
  { id: 'd1', label: 'Under $500k', test: (v) => v < 5e5 },
  { id: 'd2', label: '$500k to $1.5M', test: (v) => v >= 5e5 && v < 15e5 },
  { id: 'd3', label: '$1.5M or more', test: (v) => v >= 15e5 },
];
