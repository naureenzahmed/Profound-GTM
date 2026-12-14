// Contact panel for a customer champion. Slides in from the right with their role,
// four actions, and a form to send a meeting invite. The customers are real, so it only
// has a job title: no name, email address or phone number.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const enc = encodeURIComponent;
const pad = (n) => String(n).padStart(2, '0');

const ICONS = {
  mail: '<rect x="3" y="5" width="16" height="12" rx="2"/><path d="m3.5 6 7.5 6 7.5-6"/>',
  slack: '<rect x="4" y="9" width="5" height="3" rx="1.5"/><rect x="10" y="4" width="3" height="5" rx="1.5"/><rect x="13" y="10" width="5" height="3" rx="1.5"/><rect x="9" y="13" width="3" height="5" rx="1.5"/>',
  linkedin: '<rect x="3" y="3" width="16" height="16" rx="3"/><path d="M7.5 10v5M7.5 7.2v.1M11 15v-5M11 12.5c0-1.5 1-2.5 2.2-2.5s1.8.8 1.8 2.3V15"/>',
  calendar: '<rect x="3" y="5" width="16" height="14" rx="2"/><path d="M3 9h16M7 3v4M15 3v4"/><path d="M11 12v4M9 14h4"/>',
  chevron: '<path d="m8 6 5 5-5 5"/>',
};
const icon = (name) => `<svg viewBox="0 0 22 22" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// "3 years, 2 months"
function tenure(start, now = new Date()) {
  const s = new Date(start + 'T12:00:00');
  let months = (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth());
  if (now.getDate() < s.getDate()) months -= 1;
  const y = Math.floor(months / 12), m = months % 12;
  const part = (n, w) => (n ? `${n} ${w}${n === 1 ? '' : 's'}` : '');
  return [part(y, 'year'), part(m, 'month')].filter(Boolean).join(', ') || 'Less than a month';
}

// Next weekday, as YYYY-MM-DD, for the default meeting date.
function nextWeekday(now = new Date()) {
  const d = new Date(now);
  do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0 || d.getDay() === 6);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Local time with its UTC offset, e.g. 2026-12-11T10:00:00-05:00
function isoLocal(d) {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`
    + `${sign}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
}
const gcal = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

function emailLink(c) {
  return `mailto:?subject=${enc(`${c.company} × Profound`)}&body=${enc('Hi,\n\n')}`;
}
const linkedinLink = (c) => `https://www.linkedin.com/search/results/people/?keywords=${enc(`${c.champion} ${c.company}`)}`;

function inviteLinks({ title, start, minutes }) {
  const end = new Date(start.getTime() + minutes * 60000);
  const details = `Hi, sending over an invite for ${minutes} minutes to catch up.`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(title)}&dates=${gcal(start)}/${gcal(end)}&ctz=${enc(tz)}&details=${enc(details)}`,
    outlook: `https://outlook.office.com/calendar/deeplink/compose?subject=${enc(title)}&startdt=${enc(isoLocal(start))}&enddt=${enc(isoLocal(end))}&body=${enc(details)}`,
  };
}

const ext = 'target="_blank" rel="noopener noreferrer"';

function panelHtml(c) {
  const initials = c.company.slice(0, 1).toUpperCase();
  return `
    <div class="cp-inner">
      <header class="cp-head">
        <button class="cp-close" type="button" aria-label="Close">×</button>
        <span class="cp-avatar" aria-hidden="true">${esc(initials)}</span>
        <h2 id="cp-title">${esc(c.champion)}</h2>
        <dl class="cp-facts">
          <div><dt>Company</dt><dd>${esc(c.company)}</dd></div>
          <div><dt>Customer for</dt><dd>${tenure(c.startDate)}</dd></div>
          <div><dt>Reports to</dt><dd>${esc(c.reportsTo)}</dd></div>
        </dl>
        <span class="pill">${esc(c.championType)}</span>
      </header>

      <div class="cp-actions">
        <a class="cp-btn" href="${esc(emailLink(c))}">${icon('mail')}<span>Email this person</span></a>
        <a class="cp-btn" href="slack://open">${icon('slack')}<span>Slack this person</span></a>
        <a class="cp-btn" href="${esc(linkedinLink(c))}" ${ext}>${icon('linkedin')}<span>Look for them on LinkedIn</span></a>
        <button class="cp-btn cp-invite-toggle" type="button" aria-expanded="false" aria-controls="cp-invite">
          ${icon('calendar')}<span>Email and send a meeting invite</span><span class="cp-chev">${icon('chevron')}</span>
        </button>
      </div>

      <form id="cp-invite" class="cp-invite" hidden novalidate>
        <h3>Meeting invite</h3>
        <label class="cp-field cp-full">
          <span>Title</span>
          <input name="title" type="text" required maxlength="120" value="${esc(`${c.company} / Profound check-in`)}" />
        </label>
        <label class="cp-field">
          <span>Date</span>
          <input name="date" type="date" required value="${nextWeekday()}" />
        </label>
        <label class="cp-field">
          <span>Time</span>
          <input name="time" type="time" required step="300" value="10:00" />
        </label>
        <label class="cp-field cp-full">
          <span>Minutes</span>
          <input name="minutes" type="number" required min="5" max="480" step="5" value="30" inputmode="numeric" />
        </label>
        <p class="cp-error cp-full" role="alert" hidden></p>
        <p class="cp-to cp-full">Sample contact, so add their email address before you send it</p>
        <div class="cp-send cp-full">
          <button class="btn btn-primary" type="submit" value="google">Open in Google Calendar</button>
          <button class="btn" type="submit" value="outlook">Open in Outlook</button>
        </div>
      </form>
    </div>`;
}

let panel = null;

function readForm(form) {
  const f = new FormData(form);
  const title = String(f.get('title') || '').trim();
  const date = String(f.get('date') || '');
  const time = String(f.get('time') || '');
  const minutes = Number(f.get('minutes'));
  if (!title) return { error: 'Add a title.', field: 'title' };
  if (!date) return { error: 'Pick a date.', field: 'date' };
  if (!time) return { error: 'Pick a time.', field: 'time' };
  if (!Number.isFinite(minutes) || minutes < 5 || minutes > 480) return { error: 'Minutes must be between 5 and 480.', field: 'minutes' };
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return { title, minutes, start: new Date(y, mo - 1, d, h, mi) };
}

function ensurePanel() {
  if (panel && panel.isConnected) return panel;
  panel = document.createElement('dialog');
  panel.className = 'cp-panel';
  panel.setAttribute('aria-labelledby', 'cp-title');
  document.body.appendChild(panel);

  panel.addEventListener('click', (e) => {
    if (e.target === panel || e.target.closest('.cp-close')) { panel.close(); return; }

    const toggle = e.target.closest('.cp-invite-toggle');
    if (toggle) {
      const form = panel.querySelector('.cp-invite');
      const open = form.hidden;
      form.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) { form.querySelector('input[name="title"]').focus(); form.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      return;
    }

  });

  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const error = form.querySelector('.cp-error');
    const r = readForm(form);
    if (r.error) {
      error.textContent = r.error;
      error.hidden = false;
      form.querySelector(`[name="${r.field}"]`).focus();
      return;
    }
    error.hidden = true;
    const links = inviteLinks(r);
    const which = e.submitter?.value === 'outlook' ? 'outlook' : 'google';
    // A real link, since the published page does not allow pop-up windows.
    const a = Object.assign(document.createElement('a'), { href: links[which], target: '_blank', rel: 'noopener noreferrer' });
    form.append(a);
    a.click();
    a.remove();
  });

  return panel;
}

export function openContact(champion) {
  const p = ensurePanel();
  p.innerHTML = panelHtml(champion);
  p.showModal();
  p.querySelector('.cp-close').focus();
}
