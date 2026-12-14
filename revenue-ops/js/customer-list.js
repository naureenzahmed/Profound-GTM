// The customers. Their names are real. SAMPLE DATA: everything else on the site about them, such as revenue,
// workspaces, users and dates, is made up. Nobody at them is named, only job titles.
//
// plan: 'brand' or 'agency', which sets the price (see PRICING in assumptions.js). To move a customer to the
// other plan, change it here and every page follows. Agencies must include the first customer in the list.
// industry and size: from the customer pages on tryprofound.com where a customer is listed there. The sizes
// of the others are our estimate.
// champion: the job title of the person who backs us there, and championType how they do. SAMPLE DATA.
// share: how much of what they could track with us already has a workspace, in percent. SAMPLE DATA.
// The order is the order they joined in. SAMPLE DATA.
const c = (company, plan, industry, size, site, champion, reportsTo, championType, share) => ({ company, plan, industry, size, site, champion, reportsTo, championType, share });

export const CUSTOMERS = [
  c('GR0', 'agency', 'Agency', 'Mid-market', 'gr0.com', 'VP of SEO', 'Chief Executive Officer', 'Executive sponsor', 72),
  c('Ramp', 'brand', 'Finance', 'Enterprise', 'ramp.com', 'Head of Growth Marketing', 'Chief Marketing Officer', 'Executive sponsor', 64),
  c('MongoDB', 'brand', 'SaaS', 'Enterprise', 'mongodb.com', 'Director of SEO', 'VP of Digital Marketing', 'Power user', 58),
  c('Statsig', 'brand', 'SaaS', 'Mid-market', 'statsig.com', 'Content Marketing Lead', 'Head of Marketing', 'Power user', 47),
  c('Plaid', 'brand', 'Finance', 'Mid-market', 'plaid.com', 'SEO Manager', 'Director of Growth', 'Power user', 55),
  c('Jordan Digital Marketing', 'agency', 'Agency', 'Startup', 'jordandigitalmarketing.com', 'Director of SEO', 'Founder', 'Technical champion', 61),
  c('Airbyte', 'brand', 'SaaS', 'Mid-market', 'airbyte.com', 'Head of Content', 'VP of Marketing', 'Power user', 44),
  c('Sentry', 'brand', 'SaaS', 'Mid-market', 'sentry.io', 'Growth Marketing Manager', 'VP of Marketing', 'Technical champion', 39),
  c('Clay', 'brand', 'SaaS', 'Mid-market', 'clay.com', 'Head of Growth', 'Chief Marketing Officer', 'Executive sponsor', 52),
  c('Alchemy', 'brand', 'SaaS', 'Mid-market', 'alchemy.com', 'SEO Lead', 'Head of Marketing', 'Power user', 48),
  c('US Bank', 'brand', 'Finance', 'Enterprise', 'usbank.com', 'VP of Digital Marketing', 'Chief Marketing Officer', 'Economic buyer', 27),
  c('Docusign', 'brand', 'SaaS', 'Enterprise', 'docusign.com', 'Director of Organic Growth', 'VP of Digital Marketing', 'Executive sponsor', 41),
  c('Notion', 'brand', 'SaaS', 'Enterprise', 'notion.com', 'Head of SEO', 'VP of Growth', 'Technical champion', 49),
  c('BDG', 'brand', 'Media', 'Mid-market', 'bdg.com', 'Director of Audience Development', 'Chief Revenue Officer', 'Power user', 36),
  c('Edgar Allan', 'agency', 'Agency', 'Startup', 'edgarallan.com', 'Strategy Director', 'Managing Partner', 'Executive sponsor', 57),
  c('Figma', 'brand', 'SaaS', 'Enterprise', 'figma.com', 'SEO Manager', 'Director of Web Marketing', 'Power user', 46),
  c('Apartment List', 'brand', 'SaaS', 'Mid-market', 'apartmentlist.com', 'Director of SEO', 'VP of Marketing', 'Power user', 62),
  c('Hone', 'brand', 'Other', 'Mid-market', '', 'Marketing Director', 'Chief Executive Officer', 'Economic buyer', 43),
  c('Intuit', 'brand', 'SaaS', 'Enterprise', 'intuit.com', 'Director of Search Marketing', 'VP of Marketing', 'Executive sponsor', 31),
  c('OpusClip', 'brand', 'SaaS', 'Mid-market', 'opus.pro', 'Growth Lead', 'Head of Marketing', 'Power user', 51),
  c('MERJ', 'agency', 'Agency', 'Startup', 'merj.com', 'Head of Technical SEO', 'Managing Director', 'Technical champion', 66),
  c('Kiteworks', 'brand', 'SaaS', 'Mid-market', 'kiteworks.com', 'VP of Demand Generation', 'Chief Marketing Officer', 'Economic buyer', 45),
  c('Cursor', 'brand', 'SaaS', 'Mid-market', 'cursor.com', 'Head of Marketing', 'Chief Operating Officer', 'Executive sponsor', 38),
  c('WHOOP', 'brand', 'Healthcare', 'Mid-market', 'whoop.com', 'Director of E-commerce', 'Chief Marketing Officer', 'Executive sponsor', 53),
  c('KAYAK', 'brand', 'Travel', 'Enterprise', 'kayak.com', 'Director of SEO', 'Chief Marketing Officer', 'Power user', 42),
  c('Omnilux', 'brand', 'Healthcare', 'Mid-market', 'omniluxled.com', 'E-commerce Manager', 'VP of Marketing', 'Power user', 59),
  c('One Identity', 'brand', 'SaaS', 'Mid-market', 'oneidentity.com', 'Digital Marketing Director', 'Chief Marketing Officer', 'Economic buyer', 40),
  c('LinkedIn', 'brand', 'SaaS', 'Enterprise', 'linkedin.com', 'Director of Organic Growth', 'VP of Marketing', 'Executive sponsor', 24),
  c('Arizona College of Nursing', 'brand', 'Healthcare', 'Mid-market', 'arizonacollege.edu', 'Director of Enrollment Marketing', 'Chief Marketing Officer', 'Economic buyer', 67),
  c('CRS', 'brand', 'Finance', 'Mid-market', '', 'Marketing Manager', 'VP of Marketing', 'Power user', 50),
  c('Lovable', 'brand', 'SaaS', 'Mid-market', 'lovable.dev', 'Head of Growth', 'Chief Executive Officer', 'Executive sponsor', 34),
  c('Comcast', 'brand', 'Telecom', 'Enterprise', 'comcast.com', 'VP of Digital Experience', 'Chief Digital Officer', 'Economic buyer', 22),
  c('Aleph', 'brand', 'Finance', 'Mid-market', 'getaleph.com', 'Head of Marketing', 'Chief Executive Officer', 'Power user', 56),
  c('Harley-Davidson', 'brand', 'Automotive', 'Enterprise', 'harley-davidson.com', 'Director of Digital Marketing', 'Chief Marketing Officer', 'Executive sponsor', 33),
  c('Optro', 'brand', 'SaaS', 'Enterprise', '', 'Senior Director of Web Marketing', 'Chief Marketing Officer', 'Technical champion', 37),
  c('RBC', 'brand', 'Finance', 'Enterprise', 'rbc.com', 'Director of Search and Content', 'VP of Digital Marketing', 'Economic buyer', 26),
  c('Lake', 'brand', 'SaaS', 'Startup', 'lake.com', 'Marketing Manager', 'Chief Executive Officer', 'Power user', 63),
  c('Eighteen 4orty', 'brand', 'Other', 'Startup', '', 'Marketing Lead', 'Chief Executive Officer', 'Power user', 60),
];

export const PLAN_NAMES = { brand: 'Brand', agency: 'Agency' };
