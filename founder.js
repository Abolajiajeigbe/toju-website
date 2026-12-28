// Toju Health — private founder dashboard.
//
// Signs in with Supabase Auth (an admin account), then calls one database
// function, waitlist_dashboard(), which returns counts only and refuses any
// account not on the admin list (marketing.dashboard_admins). No email or
// single registration ever reaches this page. Uses the publishable key only;
// the service_role key is never used here. No third-party scripts.

const SUPABASE_URL = 'https://windfzhsedcdceuvpjxm.supabase.co'; // TOJU Health CA (Canada Central)
const SUPABASE_ANON_KEY = 'sb_publishable_gTfbenNBSQl8YFzfcQigXw_ennves5m';
const SESSION_KEY = 'toju_founder_session';
const TIME_ZONE = 'America/Toronto';

const $ = (id) => document.getElementById(id);

// Session: kept in this tab only, and dropped once the access token expires.
function getSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    if (s && s.access_token && s.expires_at * 1000 > Date.now() + 30000) return s;
  } catch (err) { /* fall through */ }
  clearSession();
  return null;
}
function saveSession(data) {
  const expiresAt = data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600);
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ access_token: data.access_token, expires_at: expiresAt }));
  } catch (err) { /* storage blocked: this page load still works */ }
  return { access_token: data.access_token, expires_at: expiresAt };
}
function clearSession() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch (err) { /* nothing to clear */ }
}

async function signIn(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) throw new Error('signin');
  return saveSession(await res.json());
}

async function signOut(session) {
  if (session) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${session.access_token}` }
      });
    } catch (err) { /* the local session is cleared either way */ }
  }
  clearSession();
}

async function loadStats(session) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/waitlist_dashboard`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`
    },
    body: JSON.stringify({ p_tz: TIME_ZONE })
  });
  if (res.status === 401) throw new Error('expired');
  if (!res.ok) {
    let message = '';
    try { message = (await res.json()).message || ''; } catch (err) { /* no body */ }
    throw new Error(message === 'not authorized' ? 'forbidden' : 'failed');
  }
  return res.json();
}

// Rendering. Every value goes in through textContent, never innerHTML.
const fmt = new Intl.NumberFormat('en-CA');

function renderList(id, rows) {
  const box = $(id);
  box.replaceChildren();
  if (!rows || !rows.length) {
    const p = document.createElement('p');
    p.className = 'fd__empty';
    p.textContent = 'No registrations yet.';
    box.append(p);
    return;
  }
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  rows.forEach((r) => {
    const row = document.createElement('div');
    row.className = 'fd__row';
    const label = document.createElement('span');
    label.textContent = r.label;
    const value = document.createElement('span');
    const pct = total ? Math.round((r.count / total) * 100) : 0;
    value.textContent = `${fmt.format(r.count)} (${pct}%)`;
    const bar = document.createElement('div');
    bar.className = 'fd__bar';
    const fill = document.createElement('i');
    fill.style.width = `${pct}%`;
    bar.append(fill);
    row.append(label, value, bar);
    box.append(row);
  });
}

function renderBars(svgId, points, startId, maxId, endId, dateKey) {
  const svg = $(svgId);
  svg.replaceChildren();
  const ns = 'http://www.w3.org/2000/svg';
  const highest = Math.max(0, ...points.map((p) => p.count));
  const max = Math.max(1, highest);
  const width = 900;
  const height = 160;
  const slot = width / points.length;
  const gap = Math.min(4, slot * 0.25);
  points.forEach((p, i) => {
    const h = p.count ? Math.max(2, (p.count / max) * (height - 4)) : 0;
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', String(i * slot + gap / 2));
    rect.setAttribute('y', String(height - h));
    rect.setAttribute('width', String(Math.max(1, slot - gap)));
    rect.setAttribute('height', String(h));
    rect.setAttribute('rx', '2');
    rect.setAttribute('fill', '#377D65');
    const title = document.createElementNS(ns, 'title');
    title.textContent = `${p[dateKey]}: ${p.count}`;
    rect.append(title);
    svg.append(rect);
  });
  const baseline = document.createElementNS(ns, 'rect');
  baseline.setAttribute('x', '0');
  baseline.setAttribute('y', String(height - 1));
  baseline.setAttribute('width', String(width));
  baseline.setAttribute('height', '1');
  baseline.setAttribute('fill', '#DCE4DE');
  svg.append(baseline);
  $(startId).textContent = points.length ? points[0][dateKey] : '';
  $(maxId).textContent = `Highest: ${fmt.format(highest)}`;
  $(endId).textContent = points.length ? points[points.length - 1][dateKey] : '';
}

function render(d) {
  $('s-total').textContent = fmt.format(d.total);
  $('s-today').textContent = fmt.format(d.today);
  $('s-week').textContent = fmt.format(d.this_week);
  $('s-month').textContent = fmt.format(d.this_month);

  const last = d.last_7_days;
  const prev = d.previous_7_days;
  if (prev > 0) {
    const change = Math.round(((last - prev) / prev) * 100);
    $('s-growth').textContent = `${change > 0 ? '+' : ''}${change}%`;
  } else {
    $('s-growth').textContent = last > 0 ? 'New' : '0%';
  }
  $('s-growth-note').textContent = `${fmt.format(last)} in the last 7 days, ${fmt.format(prev)} in the 7 before`;

  renderBars('dailyChart', d.daily || [], 'dailyStart', 'dailyMax', 'dailyEnd', 'day');
  renderBars('weeklyChart', d.weekly || [], 'weeklyStart', 'weeklyMax', 'weeklyEnd', 'week_start');

  renderList('l-source', d.by_source);
  renderList('l-campaign', d.by_campaign);
  renderList('l-country', d.by_country);
  renderList('l-usertype', d.by_user_type);
  renderList('l-medium', d.by_medium);
  renderList('l-heard', d.by_heard_from);

  const when = new Date(d.generated_at).toLocaleString('en-CA', { timeZone: d.time_zone, dateStyle: 'medium', timeStyle: 'short' });
  $('meta').textContent = `Updated ${when} · Days and weeks in ${d.time_zone} time · "unknown" means no campaign link or no answer`;
}

function showSignIn(message) {
  $('dash').hidden = true;
  $('signin').hidden = false;
  $('signinError').textContent = message || '';
}

async function showDashboard(session) {
  $('signin').hidden = true;
  $('dash').hidden = false;
  $('dashError').textContent = '';
  try {
    render(await loadStats(session));
  } catch (err) {
    if (err.message === 'expired') {
      clearSession();
      showSignIn('Your session ended. Please sign in again.');
    } else if (err.message === 'forbidden') {
      await signOut(session);
      showSignIn('This account does not have access to the dashboard.');
    } else {
      $('dashError').textContent = "Couldn't load the numbers. Check your connection and refresh.";
    }
  }
}

$('signinForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const email = form.email.value.trim();
  const password = form.password.value;
  if (!email || !password) {
    $('signinError').textContent = 'Enter your email and password.';
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  $('signinError').textContent = '';
  try {
    const session = await signIn(email, password);
    form.reset();
    await showDashboard(session);
  } catch (err) {
    $('signinError').textContent = "Those details didn't work. Check them and try again.";
  } finally {
    button.disabled = false;
  }
});

$('refresh').addEventListener('click', () => {
  const session = getSession();
  if (session) showDashboard(session); else showSignIn('Your session ended. Please sign in again.');
});

$('signout').addEventListener('click', async () => {
  await signOut(getSession());
  showSignIn('');
});

const existing = getSession();
if (existing) showDashboard(existing); else showSignIn('');
