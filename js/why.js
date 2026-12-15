// The black "Why this is built" section under every page's title. Edit the wording here.
// The table of contents beside it is filled in by js/toc.js.

// What each section is for. Each home page box starts with this in its notes.
export const ABOUT = {
  sales: 'Sales Operations houses all the workflows and automations we use to go to market on outbound.',
  revenue: 'Revenue Operations holds all the maintenance and reporting work we do for our current brands and agencies, their account expansions, and how we can upsell further through new product launches, as well as helping them open more workspaces.',
};

// Written to be read at a glance. goal is the one thing the page is for. Each point is what the page
// gives us, then the outcome it leads to, which is shown in bold after an arrow. Keep both to a few words.
const WHY = {
  // Home
  home: {
    goal: 'Win new clients and grow the ones we have.',
    points: [
      ['Sales Operations: outbound workflows and automations', 'More new clients'],
      ['Revenue Operations: client reporting and account upkeep', 'More expansions, upsells, and workspaces'],
    ],
  },

  // Sales Operations
  queue: {
    goal: 'Reach the hottest leads first, every day.',
    points: [
      ['Leads ranked by email, marketing, and landing page engagement', 'We know who to contact first'],
      ['The context behind each account', 'More relevant outreach'],
      ['Everyone who has not been contacted yet', 'No lead is missed'],
      ['Build personalized outreach', 'Build faster trust with leads'],
    ],
  },
  pipeline: {
    goal: 'One weekly view of our deals that everyone can trust.',
    points: [
      ['Open deals and their value by stage', 'We know what revenue to expect'],
      ['What moved this week', 'We see progress as it happens'],
      ['What is at risk, and why', 'We step in before a deal is lost'],
      ['What counts as an MQL and an SQL', 'Everyone counts leads the same way'],
    ],
  },
  accounts: {
    goal: 'See the whole company, not just one lead.',
    points: [
      ['Leads grouped by company', 'A clearer view of the sales cycle'],
      ['Factors that may influence the need for a product like Profound', 'We know who needs us most'],
      ['Activity compared across companies', 'Earlier sight of market trends'],
      ['Engagement within our ICP', 'Better targeting'],
      ['Missing contacts and details found with Clay', 'Complete buying committees'],
    ],
  },
  matrix: {
    goal: 'Know which companies to go after next.',
    points: [
      ['Heat map of our territories', 'We find new leads faster'],
      ['Pull analytics, filters, correlations, and qualification', 'Higher hit rates'],
      ['Results by GTM associate and by state', 'We fill the gaps in our coverage'],
    ],
  },
  enrichment: {
    goal: 'Reach more people with less manual work.',
    points: [
      ['All our contact information in one place', 'Less time spent searching'],
      ['Mass enrollment by email and LinkedIn', 'More outreach, faster'],
      ['The capacity of each sending account', 'The largest outreach we can run'],
      ['Each rep’s outreach over time, one at a time', 'We see who needs support'],
    ],
  },
  performance: {
    goal: 'Know if our strategy is working.',
    points: [
      ['Every stage from MQL to expected revenue', 'We see where deals stall'],
      ['The percentage of deals that move from each stage to the next', 'We fix the biggest drop first'],
      ['A log of tests and results', 'We keep what works and stop what does not'],
      ['GTM activity and who we are meeting', 'We do more of what works'],
      ['What earned a qualified discovery meeting, and what revenue we were able to add to the forecast with the lead', 'Grow the top of funnel with what works with qualified leads'],
    ],
  },
  admin: {
    goal: 'Keep our tools connected and our data clean.',
    points: [
      ['Which accounts are linked to what', 'Every tool stays in sync'],
      ['Data quality and what needs enriching', 'Data we can trust'],
      ['Setup issues flagged', 'We fix outbound problems at the source'],
    ],
  },

  // Revenue Operations
  'revenue-forecasting': {
    goal: 'Know where our revenue comes from and how to get more.',
    points: [
      ['Revenue over any period', 'A full picture of our growth'],
      ['The customers behind it', 'We know which accounts have space to grow and how fast they have grown, and we flag the accounts with slow growth for further investigation'],
      ['Analytics on what drives revenue', 'We go after more of it'],
    ],
  },
  'revenue-activity': {
    goal: 'Know which workspace goals bring in revenue, so we can target the right brands and agencies, cover the gaps, and understand where our clients see the most value from Profound.',
    points: [
      ['Correlations across every workspace', 'We target the companies with the right needs'],
      ['What our customers use us for, compared to prospects', 'We close gaps in our coverage'],
      ['Every workspace, one by one', 'We understand all the factors that allow us to bring the most value to each workspace'],
      ['Time and resources from setup to results', 'We reach scale faster, with leaner operations and better resource allocation to drive impact on our revenue'],
    ],
  },
  'revenue-users': {
    goal: 'Understand our users better, increase adoption within our clients, and improve our services for each user type.',
    points: [
      ['Users onboarded at each company', 'We spot account expansions and slow accounts to address the gaps'],
      ['Who uses Profound the most', 'We know who finds the most value, allowing us to better drive adoption within our client base'],
      ['Analytics for each type of user', 'Better services'],
    ],
  },
  'revenue-referrals': {
    goal: 'Know what happens to every client an agency refers to us.',
    points: [
      ['Clients sent, accepted, and signed', 'We see where referrals are lost'],
      ['Results by agency and by industry', 'We know which partnerships to grow'],
      ['What went live, and who runs it', 'Agencies know what to expect'],
    ],
  },
  'revenue-bandwidth': {
    goal: 'Help everyone do their best work, adjusted to their role and responsibilities.',
    points: [
      ['Obstacles flagged in someone’s process', 'We remove what slows them down'],
      ['Bandwidth adjusted to each person and role', 'Fair, personalized workloads'],
      ['Inefficiencies across the team', 'Everyone gets the support they need'],
    ],
  },
};

export function whyHtml(page) {
  const { goal, points } = WHY[page];
  return `
    <section class="why" aria-labelledby="why-title">
      <div class="why-text">
        <h2 id="why-title">Why this is built:</h2>
        <p class="why-goal">${goal}</p>
        <ul class="why-points">${points.map(([what, outcome]) => `<li><span>${what}</span> <b>${outcome}</b></li>`).join('')}</ul>
      </div>
      ${page === 'home' ? '' : '<nav class="toc" aria-labelledby="toc-title" hidden><h2 id="toc-title">Table of contents</h2><ul></ul></nav>'}
    </section>`;
}
