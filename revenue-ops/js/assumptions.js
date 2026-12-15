// Assumptions on the home page, with the software stack. Each entry is one box; add more to ASSUMPTIONS to grow the list.

import { markIcon } from '../../js/switcher.js';

// Pricing: one price for brands and one for agencies, for each workspace, each month.
// PLACEHOLDER PRICES: tryprofound.com only says "Custom" for both plans, so change perWorkspace to the real
// ones here and every page follows. The graph on Forecasting & Client Management is in steps of $500, so if
// the new prices can't add up to it, update the monthly figures in forecasting.js as well.
// What each plan covers is from tryprofound.com/pricing.
export const PRICING = {
  brand: {
    title: 'Brands', plan: 'Enterprise', perWorkspace: 1000,
    means: 'One workspace is one product',
    includes: ['Tailored prompt tracking', 'Up to 11 answer engines', 'AI Marketer agents and credits', 'Agent Analytics', 'Unlimited seats', 'SSO and SOC 2', 'API and exports', 'Dedicated support'],
    example: { who: 'Brand with', workspaces: 4, what: 'products' },
  },
  agency: {
    title: 'Agencies', plan: 'Agency Enterprise', perWorkspace: 1500,
    means: 'One workspace is one product of one client',
    includes: ['Agency mode to manage workspaces', 'Tailored client workspaces', 'Pitch workspaces for prospects', 'Consolidated billing', 'Dedicated agency partner', 'Go-to-market support', 'Premium Slack support'],
    example: { who: 'Agency with', workspaces: 20, what: 'client products' },
  },
};
export const priceOf = (plan) => PRICING[plan].perWorkspace;

// About how many workspaces a new client starts with: one for every 50 employees, and at least one. SAMPLE DATA.
export const EMPLOYEES_PER_WORKSPACE = 50;
export const firstWorkspaces = (employees) => Math.max(1, Math.round(employees / EMPLOYEES_PER_WORKSPACE));

// Agency referrals: an agency brings us one of its clients. Either the agency runs the client on its own plan,
// or the client signs with us and the agency gets a part of what it pays in the first year.
// PLACEHOLDER: the percentage is made up, since Profound doesn't publish one.
export const REFERRAL = { commission: 0.2 };

// Software currently in the GTM stack, and what each is for.
const STACK = [
  { name: 'HubSpot', use: 'CRM and email sequencing' },
  { name: 'HeyReach', use: 'LinkedIn messaging' },
  { name: 'Clay', use: 'Data enrichment and lead research' },
  { name: 'LinkedIn' },
  { name: 'Nooks', use: 'Online calling and AI dialer' },
  { name: 'Sybill', use: 'Sales call notes and follow-ups' },
  { name: 'Granola', use: 'Meeting notes' },
  { name: 'Claude', use: 'AI assistant for research, writing, and analysis' },
  { name: 'Codex', use: 'AI coding agent' },
  { name: 'Grok', use: 'AI assistant' },
];

// The sales process, in order, also shown on Weekly Pipeline. There is one step for each status in
// js/accountStatus.js, in the same order.
export const SALES_PROCESS = [
  { name: 'Discovery / cold call', what: 'Understand the prospect’s needs and show how often AI answers mention them.' },
  { name: 'Demo meeting', what: 'Show Profound on their own brand: how they show up in AI answers, and against which competitors.' },
  { name: 'Pilot meeting', what: 'Agree on a short pilot, with the prompts, competitors, and results that would make it a success.' },
  { name: 'Pricing and negotiations', what: 'Agree on how many workspaces they need, at brand or agency pricing, and on the final terms.' },
  { name: 'Signed contract and onboarding', what: 'The contract is signed, the deal is closed won, and we set up their first workspaces.' },
];

const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
export const PRICE_TEXT = `${money(PRICING.brand.perWorkspace)} a month for each brand workspace and ${money(PRICING.agency.perWorkspace)} for each agency workspace`;

function planHtml({ title, plan, perWorkspace, means, includes, example }) {
  const monthly = perWorkspace * example.workspaces;
  return `
        <div class="as-plan">
          <h4>${title}<span>${plan} plan</span></h4>
          <p class="as-big">${money(perWorkspace)} <span>per workspace, per month</span></p>
          <p class="as-lead">${means}.</p>
          <div class="as-includes">
            <span class="as-label">Covers</span>
            <ul>${includes.map((i) => `<li>${i}</li>`).join('')}</ul>
          </div>
          <div class="as-example">
            <span class="as-label">Example</span>
            <dl>
              <div><dt>${example.who}</dt><dd>${example.workspaces} ${example.what}</dd></div>
              <div><dt>Per month</dt><dd>${money(monthly)}</dd></div>
              <div class="as-total"><dt>Per year</dt><dd>${money(monthly * 12)}</dd></div>
            </dl>
          </div>
        </div>`;
}

const box = (n, title, body) => `
    <article class="as-box as-wide">
      <header class="as-head">
        <span class="as-num">${n}</span>
        <h3>${title}</h3>
      </header>
      ${body}
    </article>`;
const list = (items, cls = '') => `<ul class="as-stack ${cls}">${items.map(([name, what]) => `<li><b>${name}</b>${what}</li>`).join('')}</ul>`;

const pricingBox = (n) => box(n, 'Pricing model', `
      <p class="as-lead">Brands and agencies have separate pricing. Both pay for each workspace, each month. The prices are placeholders, since the Profound website says “Custom” for both plans.</p>
      <div class="as-plans">${planHtml(PRICING.brand)}${planHtml(PRICING.agency)}</div>`);

const stackBox = (n) => box(n, 'Software currently in our stack', list(STACK.map((s) => [s.name, s.use || ''])));

const salesBox = (n) => box(n, 'Our sales process', `
      <ol class="as-stack as-steps">${SALES_PROCESS.map((s) => `<li><b>${s.name}</b>${s.what}</li>`).join('')}</ol>
      <p class="as-flag">If there is a faster path to a signed contract and onboarding, take it. A prospect can skip any step they don’t need.</p>`);

// The two ways an agency can bring us a client, also shown on Referral Tracking.
export const REFERRAL_ROWS = [
  { key: 'managed', name: 'The agency runs it', agency: 'Bills its client itself', pays: PRICING.agency.perWorkspace, what: `The client gets a workspace on the agency’s plan, at ${money(PRICING.agency.perWorkspace)} a month. The agency bills the client itself.` },
  { key: 'direct', name: 'The client signs with us', agency: `${REFERRAL.commission * 100}% of the first year`, pays: PRICING.brand.perWorkspace, what: `The client pays brand pricing, at ${money(PRICING.brand.perWorkspace)} a month. The agency gets ${REFERRAL.commission * 100}% of the first year.` },
];

const ASSUMPTIONS = [pricingBox, stackBox, salesBox];

export function assumptionsView() {
  return `
    <section class="card as-card" aria-labelledby="as-title">
      <div class="card-head">
        ${markIcon('notes')}
        <div>
          <h2 id="as-title">Assumptions</h2>
          <p class="sub">What the revenue numbers are based on</p>
          <p class="hypo">* These numbers are hypothetical.</p>
          <p class="hypo">* All numbers are fake, including the ones next to real customer names.</p>
          <p class="hypo">* All prospects and users are anonymized.</p>
          <p class="hypo">* The names of our team are real, but their numbers, hours, and responsibilities are made up and based on job titles.</p>
          <p class="hypo">* Our current outbound strategy is mass outbound.</p>
        </div>
      </div>
      <div class="as-list">${ASSUMPTIONS.map((b, i) => b(i + 1)).join('')}</div>
    </section>`;
}
