// Checks every scenarios/*/scenario.js: stations, code highlights, links and quiz answers.
// Usage: node tools/check_scenarios.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const dirs = fs.readdirSync(path.join(root, 'scenarios')).filter(d => /^\d\d-/.test(d)).sort();
const ctx = { window: {} };
vm.createContext(ctx);
for (const d of dirs) {
  const f = path.join(root, 'scenarios', d, 'scenario.js');
  if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
}
const TAG = /\s*⟦([\w,-]*)⟧\s*$/;
let problems = 0;
const bad = (s, msg) => { problems++; console.log(`  ✗ S${s.n}: ${msg}`); };

for (const s of (ctx.window.SCN || []).sort((a, b) => a.n - b.n)) {
  const tags = {};
  for (const [k, f] of Object.entries(s.files)) tags[k] = f.src.split('\n').map(l => { const m = l.match(TAG); return m ? m[1].split(',') : []; });
  let steps = 0;
  s.cases.forEach((c, ci) => c.steps.forEach((st, si) => {
    steps++;
    const where = `case ${ci + 1} step ${si + 1}`;
    if (!s.map.st[st.s]) bad(s, `${where}: unknown station "${st.s}"`);
    const [f, t] = st.im || [];
    if (!tags[f]) bad(s, `${where}: unknown file "${f}"`);
    else if (!tags[f].some(g => g.some(x => t.includes(x)))) bad(s, `${where}: tags ${t} highlight no lines in ${f}`);
    st.d.forEach(([k]) => { if (!/^D[1-5]$/.test(k)) bad(s, `${where}: bad domain ${k}`); });
  }));
  const okStep = ([c, i]) => s.cases[c] && s.cases[c].steps[i];
  s.traps.forEach((t, i) => { if (!okStep(t[4])) bad(s, `trap ${i + 1}: link ${t[4]} goes nowhere`); });
  s.quiz.forEach((q, i) => {
    if (!okStep(q.go)) bad(s, `quiz ${i + 1}: link ${q.go} goes nowhere`);
    if (!(q.a >= 0 && q.a < q.o.length)) bad(s, `quiz ${i + 1}: answer out of range`);
  });
  const lines = Object.values(s.files).reduce((n, f) => n + f.src.split('\n').length, 0);
  const pos = s.quiz.map(q => 'ABCD'[q.a]).join('');
  console.log(`S${s.n} ${s.title}: ${s.cases.length} cases, ${steps} steps, ${Object.keys(s.files).length} files (${lines} lines), ${s.traps.length} traps, ${s.quiz.length} questions, answers ${pos}`);
}
console.log(problems ? `${problems} problem(s)` : 'All scenarios check out');
process.exit(problems ? 1 : 0);
