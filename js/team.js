// The team. SAMPLE DATA: the names are made up. Change them here, and they change everywhere: the sequences on
// Enrichment and Sequencing in Sales Operations, and the workspace leads on Activity Mapping in Revenue Operations.
// Team Bandwidth Management has its own list, with roles, in revenue-ops/js/team.js.
// email and linkedin set how busy the sample data makes each person; on is whether their weekly run
// starts out on, until someone switches it on the page.
// The workspace leads are everyone who isn't one of the GTM_LEADS below.
export const TEAM = [
  { name: 'Avery Quinn', email: 5, linkedin: 16 },
  { name: 'Jordan Hale', email: 3, linkedin: 9, on: true },
  { name: 'Morgan Reyes', email: 7, linkedin: 12 },
  { name: 'Casey Lin', email: 2, linkedin: 14 },
  { name: 'Riley Brooks', email: 4, linkedin: 7 },
  { name: 'Taylor Osei', email: 6, linkedin: 11, on: true },
  { name: 'Drew Patel', email: 2, linkedin: 5 },
  { name: 'Jamie Ortega', email: 4, linkedin: 0, noLinkedin: true },
  { name: 'Rowan Kim', email: 3, linkedin: 8 },
  { name: 'Skyler Nunes', email: 5, linkedin: 10 },
  { name: 'Emerson Blake', email: 3, linkedin: 13 },
  { name: 'Parker Singh', email: 4, linkedin: 6 },
  { name: 'Reese Novak', email: 4, linkedin: 11 },
  { name: 'Hayden Moss', email: 6, linkedin: 9 },
  { name: 'Devon Ellis', email: 3, linkedin: 12 },
  { name: 'Sasha Meyer', email: 5, linkedin: 9 },
];

// The GTM leads, who share out the accounts and deals on every Sales Operations page.
// Each name must be spelled the same as in the list above.
export const GTM_LEADS = ['Jordan Hale', 'Morgan Reyes', 'Reese Novak', 'Casey Lin', 'Devon Ellis', 'Jamie Ortega', 'Sasha Meyer'];
