// Sample data, anonymized: tech, retail, travel and pharmaceutical companies in the United States, named Company N, with Person N. The GTM associates are in team.js. Replace with HubSpot data once connected.
import { GTM_LEADS } from './team.js';
import { rng } from './rng.js';

export const TODAY = new Date();
TODAY.setHours(12, 0, 0, 0);

// Employee bands, smallest first.
export const SIZES = ['1–10', '11–50', '51–200', '201+'];

export const STAGES = ['Hot', 'Engaged', 'Aware', 'Unaware'];

// What a company makes. share is how many of the sample companies do, and goal is what they would most often
// use us for, one of the goals in Revenue Operations (workspaces-data.js).
export const AREAS = [
  { name: 'Business software', share: 0.22, goal: 'Brand visibility' },
  { name: 'Developer tools', share: 0.09, goal: 'Website and crawlers' },
  { name: 'Fintech', share: 0.11, goal: 'Brand visibility' },
  { name: 'Data and AI', share: 0.10, goal: 'Prompt research' },
  { name: 'Cybersecurity', share: 0.07, goal: 'Content' },
  { name: 'Marketing tech', share: 0.07, goal: 'Content' },
  { name: 'Health tech', share: 0.06, goal: 'Citations and PR' },
  { name: 'HR tech', share: 0.04, goal: 'Content' },
  { name: 'E-commerce tech', share: 0.03, goal: 'Shopping' },
  { name: 'Education tech', share: 0.03, goal: 'Citations and PR' },
  // The industries Profound has its own pages for, on tryprofound.com.
  { name: 'Retail', share: 0.07, goal: 'Shopping' },
  { name: 'Travel and hospitality', share: 0.06, goal: 'Brand visibility' },
  { name: 'Pharmaceuticals', share: 0.05, goal: 'Citations and PR' },
];
export const AREA_NAMES = AREAS.map((a) => a.name);

// What we sell, at the brand and agency prices on the home page. why is the reason a company is matched to it.
export const OFFERINGS = {
  brand: { name: 'Brand plan', short: 'Brand', why: 'They have their own marketing team, who would use it to grow how often AI answers mention them.' },
  agency: { name: 'Agency plan', short: 'Agency', why: 'They run marketing for clients of their own, so each client would be a workspace.' },
  partner: { name: 'Through a partner agency', short: 'Partner', why: 'They are small and have no marketing team, so one of our agency customers could run it for them.' },
};
export const OFFERING_NAMES = Object.values(OFFERINGS).map((o) => o.name);

// SAMPLE DATA: whether a company does marketing for its clients, and whether a company has no marketing team,
// which is more common for small ones. That decides the offering that fits it best.
const FOR_CLIENTS = 0.16;
const NO_TEAM = { '1–10': 0.45, '11–50': 0.18, '51–200': 0.03, '201+': 0 };
const bestFit = (name, size) => (rng(`for-clients-${name}`)() < FOR_CLIENTS ? 'agency' : rng(`no-team-${name}`)() < NO_TEAM[size] ? 'partner' : 'brand');
export const fitOf = (a) => OFFERINGS[a.offering];

// Who we talk to at a company: three roles for each offering.
const slot = (line, key, role, titles) => ({
  id: `${line}-${key}`,
  line,
  label: `${OFFERINGS[line].name}, ${role}`,
  email: `${OFFERINGS[line].name}, ${role.replace(/\b\w/g, (c) => c.toUpperCase())} Automated Sequence`,
  titles,
});

export const SLOTS = [
  slot('brand', 'dm', 'decision maker', ['Chief Marketing Officer', 'VP of Marketing', 'VP of Growth', 'Head of Marketing']),
  slot('brand', 'buyer', 'buyer', ['Director of SEO', 'Marketing Operations Manager', 'Director of Digital Marketing']),
  slot('brand', 'inf', 'influencer', ['SEO Manager', 'Content Marketing Manager', 'Growth Marketer', 'Web Developer']),
  slot('agency', 'dm', 'decision maker', ['Chief Executive Officer', 'VP of Client Services', 'Head of Services', 'Managing Director']),
  slot('agency', 'buyer', 'buyer', ['Client Services Director', 'Operations Manager', 'Director of SEO']),
  slot('agency', 'inf', 'influencer', ['SEO Strategist', 'Account Manager', 'Content Strategist', 'Data Analyst']),
  slot('partner', 'dm', 'decision maker', ['Founder', 'Chief Executive Officer', 'Co-founder', 'Chief Operating Officer']),
  slot('partner', 'buyer', 'buyer', ['Operations Manager', 'Office Manager', 'Finance Manager']),
  slot('partner', 'inf', 'influencer', ['Marketing Manager', 'Product Manager', 'Sales Manager', 'Web Developer']),
];

export const REPS = GTM_LEADS;
export const ME = 'GTM Associate 2'; // who is signed in

// Each slot's LinkedIn sequence is owned by one GTM associate.
SLOTS.forEach((s, i) => {
  const role = { dm: 'DM', buyer: 'Buyer', inf: 'Influencer' }[s.id.split('-')[1]];
  s.linkedin = `ABM ${OFFERINGS[s.line].short} ${role} - ${REPS[i % REPS.length]}`;
});

// Small seeded random so the sample data is the same on every load.
let seed = 40;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));

const daysAgo = (n) => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - n);
  return d;
};

// How likely we are to have found someone for each role, by kind of company. Roles are tried twice, since a
// company can have more than one person in the same role.
const FILL = AREAS.map((_, i) => SLOTS.map((s, j) => (j < 3 ? 0.32 : 0.18) + ((i * 7 + j * 5) % 9) / 30));
const SIZE_W = [0.3, 0.4, 0.22, 0.08];
const pickSize = () => {
  let r = rand();
  for (let i = 0; i < SIZE_W.length; i++) { r -= SIZE_W[i]; if (r <= 0) return SIZES[i]; }
  return SIZES[SIZES.length - 1];
};
const pickArea = () => {
  let r = rand();
  for (let i = 0; i < AREAS.length; i++) { r -= AREAS[i].share; if (r <= 0) return i; }
  return AREAS.length - 1;
};

// Addresses end in .example, which never belongs to anyone.
export const companyName = (n) => `Company ${n}`;
const companyDomain = (n) => `techcompany${n}.example`;

// How far a past evaluation got, in order.
export const FURTHEST = ['was qualified', 'meeting booked', 'meeting happened', 'reached scoping', 'reached pricing', 'reached legal'];
const LOST_REASONS = [
  { label: 'Lost (SDR)', dated: true },
  { label: 'Lost (SDR): No budget this year', dated: true },
  { label: 'Lost (SDR): Went with incumbent', dated: true },
  { label: 'Lost (Nurture)', dated: true },
  { label: 'Lost - Right Contact Nurture', dated: false },
  { label: 'Lost - Ghosted / Canceled', dated: true },
];

// Committee roles, as shown on My accounts: decision maker, buyer, influencer.
export const ROLES = [
  { key: 'dm', short: 'DM', name: 'decision maker' },
  { key: 'buyer', short: 'B', name: 'buyer' },
  { key: 'inf', short: 'I', name: 'influencer' },
];
const roleOf = (slotId) => (slotId.endsWith('-dm') ? 'dm' : slotId.endsWith('-buyer') ? 'buyer' : 'inf');

// For each role: 'filled' (a direct match), 'fallback' (closest title we have) or 'gap'.
export function committee(account) {
  return ROLES.map((r) => {
    const inRole = account.people.filter((p) => roleOf(p.slotId) === r.key);
    if (!inRole.length) return { ...r, state: 'gap' };
    return { ...r, state: inRole.some((p) => !p.fallback) ? 'filled' : 'fallback' };
  });
}

// The person to call first: a decision maker if there is one, a direct match before a fallback.
export function bestContact(account) {
  const order = (p) => ['dm', 'buyer', 'inf'].indexOf(roleOf(p.slotId)) * 2 + (p.fallback ? 1 : 0);
  return [...account.people].sort((a, b) => order(a) - order(b))[0];
}

export const ACCOUNTS = [];
export const CONTACTS = [];
const ACCOUNT_COUNT = 1500;

let personN = 0;
for (let idx = 0; idx < ACCOUNT_COUNT; idx++) {
  const id = `a${idx}`;
  const name = companyName(idx + 1);
  const area = pickArea();
  const size = pickSize();
  const offering = bestFit(name, size);
  const roles = SLOTS.filter((s) => s.line === offering);
  const people = [];

  const addContact = (s) => {
    personN++;
    const sequenced = rand() < 0.25;
    const linkedin = rand() < 0.65;
    const lastEmail = rand() < 0.7 ? daysAgo(int(sequenced ? 10 : 200, sequenced ? 60 : 1100)) : null;
    const c = {
      id: `c${personN}`,
      name: `Person ${personN}`,
      title: pick(s.titles),
      accountId: id,
      company: name,
      slotId: s.id,
      linkedin,
      lastEmail,
      lastLinkedin: linkedin ? lastEmail : null,
      sequenced,
      fallback: rand() < 0.3,
    };
    people.push(c);
    CONTACTS.push(c);
  };

  [...roles, ...roles].forEach((s, j) => {
    if (rand() < FILL[area][j]) {
      addContact(s);
      if (rand() < 0.2) addContact(s);
    }
  });
  if (!people.length) addContact(pick(roles));

  const r = rand();
  const kind = r < 0.06 ? 'intent' : r < 0.14 ? 'quiet' : 'cold';
  const points = kind === 'intent' ? int(3, 28) : kind === 'quiet' ? int(0, 4) : (rand() < 0.08 ? int(3, 6) : 0);
  const stage = points >= 25 ? 'Hot' : points >= 12 ? 'Engaged' : points >= 3 ? 'Aware' : 'Unaware';

  const account = {
    id,
    name,
    area: AREAS[area].name,
    offering,
    size,
    owner: REPS[idx % REPS.length],
    kind,
    stage,
    points,
    people,
    unsequenced: people.filter((c) => !c.sequenced).length,
  };

  if (kind === 'intent') {
    account.visits = int(1, 7);
    account.lastVisit = daysAgo(int(1, 20));
    account.highIntent = int(0, 2);
    account.delta = rand() < 0.5 ? int(3, 10) : 0;
    account.deltaTag = pick(['website intent', 'pricing page', 'webinar signup', 'case study post liked on social media']);
    if (rand() < 0.2) { account.visits = 0; account.highIntent = 0; account.delta = 0; }
    // Recent points are part of the total, and what is left must be a score the rules allow (see points.js).
    if (account.delta && points - account.delta < 2) account.delta = points;
  } else if (kind === 'quiet') {
    account.wasStage = pick(['Engaged', 'Aware']);
    account.wasPoints = account.wasStage === 'Engaged' ? int(12, 20) : int(4, 11);
    account.wasDaysAgo = int(3, 40);
    account.drop = account.wasPoints - points;
    account.dropTags = rand() < 0.5 ? ['high-intent page', 'website intent'] : ['website intent'];
    account.wasQualified = rand() < 0.4;
  }
  account.domain = companyDomain(idx + 1);

  // A past evaluation that did not close, for about one account in eight.
  if (rand() < 0.12) {
    const furthest = pick(FURTHEST);
    const reason = pick(LOST_REASONS);
    account.history = {
      furthest,
      lost: reason.label,
      lostDate: reason.dated ? daysAgo(int(40, 640)) : null,
    };
  }

  // Something the account did recently with our email, if anything.
  if (kind !== 'cold' || account.history || rand() < 0.03) {
    if (rand() < 0.75) account.activity = { what: pick(['Opened an email', 'Opened an email', 'Clicked an email', 'Replied to an email']), daysAgo: int(0, 29) };
  }

  // Points but nothing recent behind them is not intent. An account that got somewhere before
  // went quiet; otherwise nobody has started on it. Uses idx, not rand(), so other accounts stay the same.
  if (kind === 'intent' && !account.visits) {
    if (points >= 12 || account.activity) {
      const now = idx % Math.min(5, points);
      Object.assign(account, {
        kind: 'quiet',
        points: now,
        stage: now >= 3 ? 'Aware' : 'Unaware',
        wasStage: stage,
        wasPoints: points,
        wasDaysAgo: 3 + ((idx * 7) % 38),
        drop: points - now,
        dropTags: ['website intent'],
        wasQualified: idx % 5 < 2,
      });
    } else {
      account.kind = 'cold';
    }
  }

  // Previous stage, for "moved up".
  if (account.delta) {
    const before = points - account.delta;
    account.prevStage = before >= 25 ? 'Hot' : before >= 12 ? 'Engaged' : before >= 3 ? 'Aware' : 'Unaware';
  }

  ACCOUNTS.push(account);
}

export const ACCOUNT_BY_ID = new Map(ACCOUNTS.map((a) => [a.id, a]));

// People already in HubSpot but not linked to their account, who would fill a slot the account is missing.
export const UNLINKED = [];
ACCOUNTS.forEach((a) => {
  const missing = SLOTS.filter((s) => s.line === a.offering && !a.people.some((p) => p.slotId === s.id));
  if (!missing.length || rand() > 0.12) return;
  const s = pick(missing);
  const n = rand() < 0.3 ? int(2, 3) : 1;
  for (let k = 0; k < n; k++) {
    personN++;
    UNLINKED.push({ id: `u${personN}`, name: `Person ${personN}`, title: pick(s.titles), accountId: a.id, slotId: s.id, engaged: rand() < 0.45 });
  }
});

// Target accounts with nobody mapped yet. Not in ACCOUNTS, which lists accounts with at least one contact.
export const NO_CONTACT = Array.from({ length: 420 }, (_, k) => {
  const n = ACCOUNT_COUNT + k + 1;
  const company = { id: `n${k}`, name: companyName(n), domain: companyDomain(n), area: AREAS[pickArea()].name, size: pickSize(), owner: REPS[n % REPS.length] };
  return { ...company, offering: bestFit(company.name, company.size) };
});

// Contacts take their account's stage, so every view agrees.
CONTACTS.forEach((c) => { c.stage = ACCOUNT_BY_ID.get(c.accountId).stage; });

export const slotById = (id) => SLOTS.find((s) => s.id === id);

export function fmtDate(d) {
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

// Deals, each with a qualification answer for budget, authority, need and timeline.
// Each answer is 'yes', 'no', 'unclear' (something written, but not a yes or a no) or 'blank' (nothing written yet).
export const BANT = ['Budget', 'Authority', 'Need', 'Timeline'];
export const DEAL_STAGES = ['Qualified', 'Scoping', 'Pricing', 'Legal'];
const BANT_YES = { Budget: 0.22, Authority: 0.37, Need: 0.86, Timeline: 0.14 };
const REP_TILT = [-0.06, 0.02, -0.08, 0.2, 0.05, -0.02, 0.08];

export const DEALS = Array.from({ length: 420 }, (_, k) => {
  const a = ACCOUNTS[int(0, ACCOUNTS.length - 1)];
  const repIdx = int(0, REPS.length - 1);
  const r = rand();
  const pipeline = r < 0.6 ? 'live' : r < 0.75 ? 'won' : 'lost';
  const stageRoll = rand();
  const reached = stageRoll < 0.45 ? 'Qualified' : stageRoll < 0.72 ? 'Scoping' : stageRoll < 0.9 ? 'Pricing' : 'Legal';
  const waiting = rand() < 0.14;
  const answers = {};
  BANT.forEach((el) => {
    if (waiting) { answers[el] = { v: 'blank' }; return; }
    const u = rand();
    if (u < 0.02) { answers[el] = { v: 'unclear' }; return; }
    const pYes = Math.max(0.02, Math.min(0.97, BANT_YES[el] + REP_TILT[repIdx] * (el === 'Need' ? 0.3 : 1) + (pipeline === 'won' ? 0.25 : 0)));
    answers[el] = { v: rand() < pYes ? 'yes' : 'no', prose: rand() < 0.15 };
  });
  return {
    id: `d${k}`,
    name: a.name,
    rep: REPS[repIdx],
    area: rand() < 0.08 ? null : a.area,
    pipeline,
    reached,
    answers,
  };
});
