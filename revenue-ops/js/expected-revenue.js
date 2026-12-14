// The pop-up behind Expected revenue in the Customers table: what each goal brings in this year.
import { priceOf } from './assumptions.js';
import { PLAN_NAMES } from './customer-list.js';
import { goalsOf, workspacesOf } from './customer-workspaces.js';
import { openPopup } from './popup.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
const num = (v) => v.toLocaleString('en-US');
const pct = (v) => `${(v * 100).toFixed(1)}%`;

export function openExpected(c) {
  const open = workspacesOf(c).length;
  openPopup({
    title: esc(c.company),
    sub: `${money(c.expected)} expected revenue this year · ${PLAN_NAMES[c.plan]} pricing, ${num(open)} workspaces open at ${money(priceOf(c.plan))} a month each`,
    body: `
      <table class="us-table">
        <thead><tr><th scope="col">What they are for</th><th scope="col" class="num">Workspaces</th><th scope="col" class="num">Amount</th><th scope="col" class="num">Share</th></tr></thead>
        <tbody>
          ${goalsOf(c).map((g) => `<tr><td>${esc(g.goal)}</td><td class="num">${num(g.count)}</td><td class="num">${money(g.revenue)}</td><td class="num">${pct(g.revenue / c.expected)}</td></tr>`).join('')}
        </tbody>
        <tfoot><tr><td>Total</td><td class="num">${num(open)}</td><td class="num">${money(c.expected)}</td><td class="num">100%</td></tr></tfoot>
      </table>`,
    note: 'Sample data. Workspaces are billed from the month they open, so the ones opened earlier this year bring in more.',
  });
}
