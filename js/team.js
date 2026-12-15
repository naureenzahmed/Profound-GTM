// The team. SAMPLE DATA: the names are our real team, but the numbers next to them are made up. Change them here, and they change everywhere: the sequences on
// Enrichment and Sequencing in Sales Operations, and the workspace leads on Activity Mapping in Revenue Operations.
// Team Bandwidth Management has its own list, with roles, in revenue-ops/js/team.js.
// email and linkedin set how busy the sample data makes each person; on is whether their weekly run
// starts out on, until someone switches it on the page.
// The workspace leads are everyone who isn't one of the GTM_LEADS below.
export const TEAM = [
  { name: 'Krish S.', email: 5, linkedin: 16 },
  { name: 'GTM Lead 1', email: 3, linkedin: 9, on: true },
  { name: 'GTM Lead 2', email: 7, linkedin: 12 },
  { name: 'GTM Lead 4', email: 2, linkedin: 14 },
  { name: 'Kate Della Pietra', email: 6, linkedin: 11, on: true },
  { name: 'Aislinn Sullivan', email: 2, linkedin: 5 },
  { name: 'GTM Lead 6', email: 4, linkedin: 0, noLinkedin: true },
  { name: 'Katrina Winfield', email: 3, linkedin: 8 },
  { name: 'Nick Arrowsmith', email: 5, linkedin: 10 },
  { name: 'Nicholas Jeffrey', email: 3, linkedin: 13 },
  { name: 'Nick Phillips', email: 4, linkedin: 6 },
  { name: 'GTM Lead 3', email: 4, linkedin: 11 },
  { name: 'John Moutopoulos', email: 6, linkedin: 9 },
  { name: 'GTM Lead 5', email: 3, linkedin: 12 },
  { name: 'GTM Lead 7', email: 5, linkedin: 9 },
];

// The GTM leads, who share out the accounts and deals on every Sales Operations page.
// Each name must be spelled the same as in the list above.
export const GTM_LEADS = ['GTM Lead 1', 'GTM Lead 2', 'GTM Lead 3', 'GTM Lead 4', 'GTM Lead 5', 'GTM Lead 6', 'GTM Lead 7'];
