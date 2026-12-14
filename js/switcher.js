// The line icons beside each page's name, white on a black rounded square like the icons in Profound.
const ICONS = {
  home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/>',
  sales: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7.5 14.5 4-4 3 2.5 5-6"/>',
  revenue: '<rect x="4" y="11" width="4" height="8" rx="1"/><rect x="10" y="7" width="4" height="12" rx="1"/><rect x="16" y="4" width="4" height="15" rx="1"/>',
  notes: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
};
export const markIcon = (name) => `<span class="mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg></span>`;

// The top-level pages, offered in the page switcher.
const PAGES = [
  { key: 'home', label: 'Home', href: '#home' },
  { key: 'sales', label: 'Sales Operations', href: '#sales-queue' },
  { key: 'revenue', label: 'Revenue Operations', href: '#revenue' },
];

// The Profound logo for the top left corner of every page. It always leads to the home page.
export function siteLogo() {
  return `<a class="site-logo" href="#home"><img src="img/profound-wordmark.svg" width="166" height="28" alt="Profound home" /></a>`;
}

// A dropdown that names the current page and lists the others to jump to.
export function pageSwitcher(current) {
  const cur = PAGES.find((p) => p.key === current);
  const icon = (p) => `<span class="pg-icon">${markIcon(p.key)}</span>`;
  return `
    <div class="switcher">
      <button class="brand switcher-btn" type="button" aria-haspopup="true" aria-expanded="false">
        ${icon(cur)}<span>${cur.label}</span><span class="caret" aria-hidden="true">▾</span>
      </button>
      <div class="switcher-menu" role="menu" hidden>
        ${PAGES.map((p) => `
          <a role="menuitem" href="${p.href}" class="${p.key === current ? 'active' : ''}" ${p.key === current ? 'aria-current="page"' : ''}>
            ${icon(p)}<span>${p.label}</span>
          </a>`).join('')}
      </div>
    </div>`;
}

export function wireSwitcher(root) {
  const btn = root.querySelector('.switcher-btn');
  const menu = root.querySelector('.switcher-menu');
  if (!btn) return;
  const set = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(menu.hidden); });
  menu.addEventListener('click', () => set(false));
}

// Close any open switcher on an outside click or Escape. Registered once, since pages re-render.
function closeSwitcher(focus) {
  const menu = document.querySelector('.switcher-menu');
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  const btn = document.querySelector('.switcher-btn');
  btn.setAttribute('aria-expanded', 'false');
  if (focus) btn.focus();
}
document.addEventListener('click', (e) => { if (!e.target.closest('.switcher')) closeSwitcher(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSwitcher(true); });
