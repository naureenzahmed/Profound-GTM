// The pop-up behind Current users in the Customers table: the people at the company who use Profound, by
// job title, with how many workspaces they work in.
// SAMPLE DATA: the customers are real, so nobody is named and the titles and numbers are made up.

import { rng } from '../../js/rng.js';
import { openPopup } from './popup.js';

// Title, how common it is, and the fewest and most workspaces someone with it works in.
const TITLES = {
  brand: [
    ['SEO Manager', 5, 2, 8],
    ['Content Marketer', 5, 1, 5],
    ['Growth Marketer', 3, 1, 5],
    ['Content Strategist', 3, 2, 6],
    ['Brand Manager', 2, 1, 3],
    ['Communications Manager', 2, 1, 3],
    ['Web Developer', 2, 1, 4],
    ['Data Analyst', 2, 3, 9],
    ['Head of Marketing', 1, 4, 10],
  ],
  agency: [
    ['SEO Strategist', 6, 4, 10],
    ['Account Manager', 5, 5, 12],
    ['Content Strategist', 4, 3, 8],
    ['Technical SEO Specialist', 3, 4, 10],
    ['Data Analyst', 2, 6, 14],
    ['Client Services Director', 1, 10, 25],
  ],
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// The same company always gets the same users. Nobody works in more workspaces than the company has.
export function usersOf(c) {
  const r = rng(`users-${c.company}`);
  const between = (low, high) => Math.min(c.open, low + Math.floor(r() * (high - low + 1)));
  const titles = TITLES[c.plan];
  const all = titles.reduce((sum, t) => sum + t[1], 0);
  return [{ title: c.champion, workspaces: between(1, 6), champion: true }, ...Array.from({ length: c.currentUsers - 1 }, () => {
    let x = r() * all;
    const [title, , low, high] = titles.find((t) => (x -= t[1]) < 0);
    return { title, workspaces: between(low, high) };
  })];
}

// The users grouped by job title, the champion first and then the most common title.
export function titlesOf(c) {
  const groups = new Map();
  for (const u of usersOf(c)) groups.set(u.title, [...(groups.get(u.title) || []), u]);
  return [...groups].map(([title, users]) => ({ title, count: users.length, champion: users.some((u) => u.champion), workspaces: users.reduce((s, u) => s + u.workspaces, 0) / users.length }))
    .sort((a, b) => b.champion - a.champion || b.count - a.count || a.title.localeCompare(b.title));
}

export function openUsers(c) {
  openPopup({
    title: esc(c.company),
    sub: `${c.currentUsers} current users in ${c.open} workspaces`,
    body: `
      <table class="us-table">
        <thead><tr><th scope="col">Job title</th><th scope="col" class="num">Users</th><th scope="col" class="num">Workspaces each, on average</th></tr></thead>
        <tbody>${titlesOf(c).map((t) => `
          <tr><td><b>${esc(t.title)}</b>${t.champion ? ' <span class="pill">Champion</span>' : ''}</td><td class="num">${t.count}</td><td class="num">${t.workspaces.toFixed(1)}</td></tr>`).join('')}
        </tbody>
        <tfoot><tr><td>Total</td><td class="num">${c.currentUsers}</td><td class="num"></td></tr></tfoot>
      </table>`,
    note: 'Sample data. We only show job titles because the customers are real companies.',
  });
}
