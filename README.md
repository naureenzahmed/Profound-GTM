# Profound-GTM

A sales and revenue operations prototype for Profound. Static site (no build step). Run locally with `python3 dev-server.py 8160` and open http://localhost:8160.

Everything in it is sample data: the revenue, the workspaces, the usage and the prospects are made up, including the numbers next to real customer names.

Where to change things:

- Prices for brands and agencies: `PRICING` in `revenue-ops/js/assumptions.js`. They are placeholders, since Profound only publishes "Custom".
- Customers, and whether each one is a brand or an agency: `revenue-ops/js/customer-list.js`.
- The team: `js/team.js`, and `revenue-ops/js/team.js` for Team Bandwidth Management.
- Logos: `img/`.
