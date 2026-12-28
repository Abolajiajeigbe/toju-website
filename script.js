// Toju Health — site interactions (no third-party scripts, cookies or ad pixels)

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Mobile menu
const toggle = document.getElementById('navToggle');
const menu = document.getElementById('navMenu');
toggle?.addEventListener('click', () => {
  const open = menu.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
});
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a') && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});

// Shared validation: marks invalid fields and returns the first one.
function validate(form) {
  let first = null;
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    const ok = el.checkValidity();
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok && !first) first = el;
  });
  return first;
}

// Campaign tracking — first-party only. If the visitor arrived on a link with
// utm_* parameters, keep them in this tab's sessionStorage so they survive
// moving between pages, and send them with the waitlist sign-up. Nothing is
// sent anywhere else: no cookies, no pixels, no third-party scripts. A visit
// with no campaign link is recorded as source "unknown".
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
const UTM_STORE = 'toju_campaign';

function cleanUtm(value) {
  // Lower case, single spaces, no control characters, at most 100 characters.
  return value.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 100);
}

function readCampaign() {
  try {
    return JSON.parse(sessionStorage.getItem(UTM_STORE) || '{}') || {};
  } catch (err) {
    return {};
  }
}

(function captureCampaign() {
  const params = new URLSearchParams(window.location.search);
  const found = {};
  UTM_KEYS.forEach((key) => {
    const value = cleanUtm(params.get(key) || '');
    if (value) found[key] = value;
  });
  if (!Object.keys(found).length) return;        // keep what this tab already has
  try {
    sessionStorage.setItem(UTM_STORE, JSON.stringify(found));   // newest campaign link wins
  } catch (err) {
    // Storage blocked (some private modes): the sign-up still works, as "unknown".
  }
})();

// Beta waitlist — sends to the waitlist table in the Canadian Supabase project.
// The publishable key is safe in client code: Row Level Security allows
// anonymous inserts into `waitlist` only. Never put the service_role key here.
const SUPABASE_URL = 'https://windfzhsedcdceuvpjxm.supabase.co'; // TOJU Health CA (Canada Central)
const SUPABASE_ANON_KEY = 'sb_publishable_gTfbenNBSQl8YFzfcQigXw_ennves5m';

const waitlist = document.getElementById('waitlistForm');
const wStatus = document.getElementById('waitlistStatus');

waitlist?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = validate(waitlist);
  if (bad) {
    wStatus.textContent = bad.type === 'email'
      ? 'Enter a valid email address.'
      : 'Choose an answer for each required question.';
    bad.focus();
    return;
  }
  const email = waitlist.email.value.trim().toLowerCase();
  const campaign = readCampaign();
  const button = waitlist.querySelector('button[type="submit"]');
  button.disabled = true;
  wStatus.textContent = 'Adding you to the list…';

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/waitlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        email,
        lives_in: waitlist.lives_in.value || null,
        cares_for: waitlist.cares_for.value || null,
        cares_for_location: waitlist.cares_for_location.value || null,
        heard_from: waitlist.heard_from.value || null,
        utm_source: campaign.utm_source || 'unknown',
        utm_medium: campaign.utm_medium || null,
        utm_campaign: campaign.utm_campaign || null,
        utm_content: campaign.utm_content || null
      })
    });

    // A new sign-up and a repeat (409) get the same message, so the form never
    // reveals whether an address is already on the list.
    if (res.ok || res.status === 409) {
      wStatus.textContent = `Thank you, you're on the list. We'll email ${email} when your beta place is ready.`;
      waitlist.reset();
    } else {
      wStatus.textContent = "We couldn't add you just now. Please try again in a moment.";
    }
  } catch (err) {
    wStatus.textContent = "We couldn't reach our server. Check your connection and try again.";
  } finally {
    button.disabled = false;
  }
});

// Partner and contact forms — open the visitor's email app with the message.
document.querySelectorAll('form[data-mailto]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = form.querySelector('.form__status');
    const bad = validate(form);
    if (bad) {
      status.textContent = bad.type === 'email'
        ? 'Enter a valid email address.'
        : 'Fill in each field before sending.';
      bad.focus();
      return;
    }
    const lines = [];
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      lines.push(`${el.name}: ${el.value.trim()}`);
    });
    const url = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(lines.join('\n\n'))}`;
    window.location.href = url;
    status.textContent = `Your email app should open with your message. If it doesn't, email ${form.dataset.mailto}.`;
  });
});
