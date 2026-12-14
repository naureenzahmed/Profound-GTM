// The workspaces behind each customer's revenue, shown in the company panel and the pop-ups. They are the
// same ones as on Activity Mapping by Workspaces (workspaces-data.js).

import { GOALS, billedThisYear, workspacesOf } from './workspaces-data.js';

export { workspacesOf };

// Shares a total out in whole dollars, so that the parts always add up to exactly the total.
export function shareOut(total, weights) {
  const all = weights.reduce((s, w) => s + w, 0);
  let sofar = 0, given = 0;
  return weights.map((w) => {
    sofar += w;
    const part = Math.round((total * sofar) / all) - given;
    given += part;
    return part;
  });
}

// What the customer uses its workspaces for, with the part of its expected revenue that each goal brings in,
// the most first.
export function goalsOf(c) {
  const rows = GOALS.map(([goal]) => {
    const list = workspacesOf(c).filter((w) => w.goal === goal);
    return { goal, list, count: list.length, billed: list.reduce((s, w) => s + billedThisYear(w, true), 0) };
  }).filter((g) => g.count);
  shareOut(c.expected, rows.map((g) => g.billed)).forEach((v, i) => { rows[i].revenue = v; });
  return rows.map(({ goal, list, count, revenue }) => ({
    goal, count, revenue, visibility: list.reduce((s, w) => s + w.visibility, 0) / count,
  })).sort((a, b) => b.revenue - a.revenue);
}
