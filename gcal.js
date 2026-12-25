// Google Calendar API v3 + Google Identity Services (OAuth 2.0) live sync helper.
// Works on any HTTPS origin (GitHub Pages / Netlify / Vercel) or localhost once the user
// pastes their Google Cloud OAuth 2.0 Web Client ID.
window.MunazzamGCal = (() => {
  const SCOPE = 'https://www.googleapis.com/auth/calendar';
  const CLIENT_ID_KEY = 'munazzam_gcal_client_id';
  const CALENDAR_ID_KEY = 'munazzam_gcal_calendar_id';
  const CAL_NAME = 'مُنظّم - جدول المذاكرة والامتحانات';

  let tokenClient = null;
  let accessToken = null;

  const getClientId = () => localStorage.getItem(CLIENT_ID_KEY) || '';
  const setClientId = (id) => localStorage.setItem(CLIENT_ID_KEY, (id || '').trim());
  const getSavedCalendarId = () => localStorage.getItem(CALENDAR_ID_KEY) || '';
  const setSavedCalendarId = (id) => localStorage.setItem(CALENDAR_ID_KEY, id || '');
  const isConnected = () => Boolean(accessToken);

  const loadGsiScript = () => new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('تعذر تحميل Google Sign-In SDK'));
    document.head.appendChild(s);
  });

  const signIn = async () => {
    const clientId = getClientId();
    if (!clientId) throw new Error('أدخل Google OAuth Client ID أولاً');
    await loadGsiScript();
    return new Promise((resolve, reject) => {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: (resp) => {
          if (resp.error) return reject(new Error(resp.error_description || resp.error));
          accessToken = resp.access_token;
          resolve(accessToken);
        }
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    });
  };

  const signOut = () => {
    if (accessToken && window.google?.accounts?.oauth2) {
      window.google.accounts.oauth2.revoke(accessToken);
    }
    accessToken = null;
  };

  const apiFetch = async (path, options = {}) => {
    if (!accessToken) throw new Error('سجّل الدخول بحساب Google أولاً');
    const res = await fetch(`https://www.googleapis.com/calendar/v3${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Google Calendar API (${res.status}): ${txt.slice(0, 140)}`);
    }
    return res.status === 204 ? null : res.json();
  };

  const ensureCalendar = async () => {
    const saved = getSavedCalendarId();
    if (saved) {
      try {
        await apiFetch(`/calendars/${encodeURIComponent(saved)}`);
        return saved;
      } catch {}
    }
    const list = await apiFetch('/users/me/calendarList');
    const found = (list.items || []).find((c) => c.summary === CAL_NAME);
    if (found) {
      setSavedCalendarId(found.id);
      return found.id;
    }
    const created = await apiFetch('/calendars', {
      method: 'POST',
      body: JSON.stringify({
        summary: CAL_NAME,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo'
      })
    });
    setSavedCalendarId(created.id);
    return created.id;
  };

  const toRfc3339Local = (isoDate, hhmm) => {
    const [y, m, d] = isoDate.split('-').map(Number);
    const [h, min] = (hhmm || '09:00').split(':').map(Number);
    return new Date(y, m - 1, d, h, min, 0).toISOString();
  };

  const syncAll = async (state) => {
    const calId = await ensureCalendar();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
    const existingRes = await apiFetch(`/calendars/${encodeURIComponent(calId)}/events?maxResults=250&singleEvents=true`);
    const existingByTag = new Map();
    (existingRes.items || []).forEach((ev) => {
      const tag = ev.extendedProperties?.private?.munazzamId;
      if (tag) existingByTag.set(tag, ev);
    });

    let pushed = 0;
    const upsert = async (tag, summary, date, start, durationMin, description, location) => {
      const startDt = new Date(toRfc3339Local(date, start));
      const endDt = new Date(startDt.getTime() + Number(durationMin || 60) * 60000);
      const body = {
        summary,
        description: description || '',
        location: location || '',
        start: { dateTime: startDt.toISOString(), timeZone: tz },
        end: { dateTime: endDt.toISOString(), timeZone: tz },
        reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 30 }] },
        extendedProperties: { private: { munazzamId: tag } }
      };
      const prev = existingByTag.get(tag);
      if (prev) {
        await apiFetch(`/calendars/${encodeURIComponent(calId)}/events/${encodeURIComponent(prev.id)}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        });
      } else {
        await apiFetch(`/calendars/${encodeURIComponent(calId)}/events`, {
          method: 'POST',
          body: JSON.stringify(body)
        });
      }
      pushed++;
    };

    for (const t of state.tasks) {
      await upsert(`task-${t.id}`, t.title, t.date, t.start, t.duration, t.notes || t.subject || '', '');
    }
    for (const ex of state.exams) {
      const desc = ex.topics.map((tp) => `${tp.done ? '✓' : '•'} ${tp.title}`).join('\n');
      await upsert(`exam-${ex.id}`, `امتحان: ${ex.subject}`, ex.date, ex.time, ex.duration, desc, ex.location || '');
    }

    // Pull events created directly in Google Calendar (e.g., via Instinct or Antigravity)
    const pulled = [];
    (existingRes.items || []).forEach((ev) => {
      if (ev.extendedProperties?.private?.munazzamId) return;
      if (!ev.start?.dateTime) return;
      const s = new Date(ev.start.dateTime);
      const e = ev.end?.dateTime ? new Date(ev.end.dateTime) : new Date(s.getTime() + 3600000);
      const date = `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`;
      const start = `${String(s.getHours()).padStart(2, '0')}:${String(s.getMinutes()).padStart(2, '0')}`;
      const duration = Math.max(15, Math.round((e - s) / 60000));
      pulled.push({ title: ev.summary || 'موعد من Google Calendar', date, start, duration, notes: ev.description || '' });
    });

    return { pushed, pulled };
  };

  return { getClientId, setClientId, isConnected, signIn, signOut, syncAll };
})();
