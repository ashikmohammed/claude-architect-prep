/* Practice progress that survives reloads, browsers and devices.
   Every value is kept on this device (localStorage) and, when the page runs as a
   Claude artifact and you are signed in, in a private per-person store
   (data/users/<your id>/<key>) that only you can read. The newer copy wins. */
window.Progress = (() => {
  const subs = [], statusSubs = [];
  let db = null, uid = null, status = 'local';
  const chains = {}, synced = new Set();   // never write a key before reading its cloud copy

  function readLocal(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      if (raw && typeof raw === 'object' && 'at' in raw && 'v' in raw) return raw;
      return raw == null ? null : { v: raw, at: 0 };       // older format: plain value
    } catch (e) { return null; }
  }
  function writeLocal(key, rec) { try { localStorage.setItem(key, JSON.stringify(rec)); } catch (e) {} }
  function setStatus(s) { status = s; statusSubs.forEach(f => f(s)); }

  function push(key, rec) {
    if (!db || !synced.has(key)) return;
    setStatus('saving');
    chains[key] = (chains[key] || Promise.resolve())
      .then(() => db.doc(`data/users/${uid}/${key}`).set({ v: JSON.stringify(rec.v), at: rec.at }))
      .then(() => setStatus('cloud'), () => setStatus('error'));
  }

  const ready = (async () => {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!d || !u) return;
      const id = await u.id();
      if (!id) return;
      db = d; uid = id; setStatus('cloud');
    } catch (e) { /* stay on this device only */ }
  })();

  return {
    /** Current value from this device (synchronous), or fallback. */
    get(key, fallback) { const r = readLocal(key); return r ? r.v : fallback; },
    /** Save after a real change. */
    set(key, value) { const rec = { v: value, at: Date.now() }; writeLocal(key, rec); push(key, rec); },
    /** Reconcile keys with the cloud copy; onChange(key, value) runs when the value changes.
        With merge(localValue, cloudValue), both copies are combined instead of newest-wins. */
    async sync(keys, onChange, merge) {
      await ready;
      if (!db) return;
      for (const key of keys) {
        try {
          const snap = await db.doc(`data/users/${uid}/${key}`).get();
          const local = readLocal(key);
          const cloud = snap.exists ? snap.data() : null;
          synced.add(key);
          if (merge && cloud && local) {
            const cv = JSON.parse(cloud.v), v = merge(local.v, cv);
            const rec = { v, at: Math.max(Date.now(), cloud.at + 1) };
            writeLocal(key, rec); onChange(key, v);
            if (JSON.stringify(v) !== JSON.stringify(cv)) push(key, rec);
            continue;
          }
          if (cloud && (!local || cloud.at > local.at)) {
            const v = JSON.parse(cloud.v);
            writeLocal(key, { v, at: cloud.at });
            onChange(key, v);
          } else if (local && (!cloud || local.at > cloud.at) && !(snap.metadata && snap.metadata.fromCache && !cloud)) {
            push(key, local.at ? local : { v: local.v, at: Date.now() });
          }
        } catch (e) { setStatus('error'); }
      }
    },
    onStatus(f) { statusSubs.push(f); f(status); },
  };
})();

/* Small "where is my progress saved" label: put <span data-save-state></span> anywhere. */
window.Progress.onStatus(s => {
  const text = {
    local: 'Progress saved on this device',
    saving: 'Saving to your Claude account…',
    cloud: 'Progress saved to your Claude account',
    error: 'Could not reach your account; saved on this device',
  }[s];
  const paint = () => document.querySelectorAll('[data-save-state]').forEach(el => { el.textContent = text; el.dataset.state = s; });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', paint, { once: true }) : paint();
});
