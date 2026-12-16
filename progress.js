/* Practice progress and test results survive reloads, browsers and devices.
   Every value is kept on this device (localStorage) and, when the page runs as a
   Claude artifact and you are signed in, in a private per-person store
   (data/users/<your id>/<key>) that only you can read.
   Answer maps are merged, so a partial copy cannot wipe a fuller one.
   A result is removed only by clear(), which the pages call after you confirm. */
window.Progress = (() => {
  const statusSubs = [];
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
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

  function push(key, rec) {
    if (!db || !synced.has(key)) return;
    setStatus('saving');
    chains[key] = (chains[key] || Promise.resolve())
      .then(() => db.doc(`data/users/${uid}/${key}`).set({
        v: JSON.stringify(rec.v), at: rec.at, clearedAt: rec.clearedAt || 0,
      }))
      .then(() => setStatus('cloud'), () => setStatus('error'));
  }

  function fromCloud(cloud) {
    if (!cloud || !('v' in cloud)) return null;
    try { return { v: JSON.parse(cloud.v), at: cloud.at || 0, clearedAt: cloud.clearedAt || 0 }; }
    catch (e) { return null; }
  }

  /* The later explicit reset wins over answers saved before it. Otherwise, for
     answer maps, keep every question either copy has; the later copy wins ties. */
  function explicitClear(a, b) {
    const newer = a.at >= b.at ? a : b, older = newer === a ? b : a;
    return newer.clearedAt && newer.clearedAt >= older.at ? newer : null;
  }
  function combineObjects(a, b) {
    const wiped = explicitClear(a, b);
    if (wiped) return wiped;
    const newer = a.at >= b.at ? a : b, older = newer === a ? b : a;
    const clearedAt = Math.max(a.clearedAt || 0, b.clearedAt || 0);
    const v = { ...(clearedAt >= older.at ? {} : older.v), ...newer.v };
    return { v, at: newer.at, ...(clearedAt ? { clearedAt } : {}) };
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
    /** Save after a real change. Keeps a prior clear so older cloud answers stay gone. */
    set(key, value) {
      const prev = readLocal(key);
      const rec = { v: value, at: Date.now() };
      if (prev && prev.clearedAt) rec.clearedAt = prev.clearedAt;
      writeLocal(key, rec); push(key, rec);
    },
    /** Forget a result. Pages call this only after confirmClear. */
    clear(key, empty) {
      const rec = { v: empty, at: Date.now(), clearedAt: Date.now() };
      writeLocal(key, rec); push(key, rec);
    },
    /** Ask before throwing away saved answers. Returns false if you cancel. */
    confirmClear(label) {
      return confirm(`Reset ${label}?\n\nSaved answers stay until you reset them.`);
    },
    /** Reconcile keys with the cloud copy; onChange(key, value) runs when the value changes.
        With merge(localValue, cloudValue), both copies are combined instead of newest-wins.
        Answer maps are merged even without merge(), and an explicit clear is never undone. */
    async sync(keys, onChange, merge) {
      await ready;
      if (!db) return;
      const apply = (key, rec, cloudRec) => {
        const prev = readLocal(key);
        const changed = !prev || JSON.stringify(prev.v) !== JSON.stringify(rec.v) || (prev.clearedAt || 0) !== (rec.clearedAt || 0);
        if (changed) { writeLocal(key, rec); onChange(key, rec.v); }
        const cloudDiff = !cloudRec || JSON.stringify(rec.v) !== JSON.stringify(cloudRec.v) || (rec.clearedAt || 0) !== (cloudRec.clearedAt || 0);
        if (cloudDiff) push(key, rec);
      };
      for (const key of keys) {
        try {
          const snap = await db.doc(`data/users/${uid}/${key}`).get();
          const local = readLocal(key);
          const cloudRec = snap.exists ? fromCloud(snap.data()) : null;
          synced.add(key);
          if (cloudRec && local) {
            const wiped = explicitClear(local, cloudRec);
            if (wiped) { apply(key, wiped, cloudRec); continue; }
          }
          if (merge && cloudRec && local) {
            const v = merge(local.v, cloudRec.v);
            const clearedAt = Math.max(local.clearedAt || 0, cloudRec.clearedAt || 0);
            apply(key, { v, at: Date.now(), ...(clearedAt ? { clearedAt } : {}) }, cloudRec);
            continue;
          }
          if (cloudRec && local && isObj(local.v) && isObj(cloudRec.v)) {
            apply(key, combineObjects(local, cloudRec), cloudRec);
            continue;
          }
          if (cloudRec && (!local || cloudRec.at > local.at)) {
            writeLocal(key, cloudRec); onChange(key, cloudRec.v);
          } else if (local && (!cloudRec || local.at > cloudRec.at) && !(snap.metadata && snap.metadata.fromCache && !cloudRec)) {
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
