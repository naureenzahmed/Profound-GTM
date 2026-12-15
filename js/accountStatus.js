import { rng } from './rng.js';

// Where each account is in the sales process, shown on the Accounts page. Earliest step first.
export const SIGNED = 'Signed contract';
export const STATUSES = ['Discovery / cold call', 'Demo meeting', 'Pilot meeting', 'Pricing and negotiations', SIGNED];

// What the steps used to be called, so a status picked in this browser before the change still shows.
const RENAMED = { Sale: SIGNED, 'Discovery meeting': 'Discovery / cold call', 'Security meeting': 'Demo meeting', 'Pricing meeting': 'Pilot meeting', 'Contract review': 'Pricing and negotiations', Negotiations: 'Pricing and negotiations' };

// SAMPLE DATA: how likely an account at each stage is to be at each step. What is left has no status yet.
const CHANCE = {
  Hot: [0.1, 0.2, 0.25, 0.35, 0.1],
  Engaged: [0.35, 0.2, 0.15, 0.1, 0],
  Aware: [0.2, 0.05, 0, 0, 0],
  Unaware: [],
};

// SAMPLE DATA: the chance that an account at each step ends in a signed contract.
export const ODDS = { 'Discovery / cold call': 0.1, 'Demo meeting': 0.25, 'Pilot meeting': 0.5, 'Pricing and negotiations': 0.75, [SIGNED]: 1 };

// The status picked on the page, kept in this browser, or the sample one. Empty when there is none.
export function statusOf(a, mem) {
  const picked = mem.status?.[a.id];
  if (picked !== undefined) return RENAMED[picked] || picked;
  let x = rng(`status-${a.name}`)();
  return STATUSES[CHANCE[a.stage].findIndex((c) => (x -= c) < 0)] || '';
}
