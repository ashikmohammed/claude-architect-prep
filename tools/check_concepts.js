// Every practice and mock question must map to exactly one concept card in its scenario.
global.window = {}; global.document = { addEventListener() {} };
require('../practice/questions.js'); require('../practice/more.js'); require('../practice/v12.js'); require('../mock/questions.js'); require('../mock/final.js'); require('../concepts/cards.js');
const C = window.Concepts.cards, bad = [];
const check = (n, ts, where) => {
  const hits = (C[n] || []).filter(c => c.ts.includes(ts));
  if (hits.length !== 1) bad.push(`${where}: scenario ${n} task ${ts} -> ${hits.length} cards`);
};
window.PS.forEach(s => s.qs.forEach((q, i) => check(s.n, q[0], `practice ${s.n}${s.set} Q${i + 1}`)));
for (const n in window.MOCK.q) window.MOCK.q[n].forEach((q, i) => check(+n, q[0], `mock S${n} Q${i + 1}`));
for (const n in window.FINAL.q) window.FINAL.q[n].forEach((q, i) => check(+n, q[0], `final S${n} Q${i + 1}`));
const SCN = []; window.SCN = SCN;
for (const d of require('fs').readdirSync(__dirname + '/../scenarios').filter(d => /^\d\d-/.test(d)).sort()) require('../scenarios/' + d + '/scenario.js');
SCN.forEach(s => s.quiz.forEach((q, i) => { const id = window.Concepts.lab[s.n][i]; if (!C[s.n].some(c => c.id === id)) bad.push(`lab ${s.n} Q${i + 1}: no card ${id}`); }));
for (const n in C) C[n].forEach(c => {
  const used = window.PS.filter(s => s.n == n).some(s => s.qs.some(q => c.ts.includes(q[0]))) || window.MOCK.q[n].some(q => c.ts.includes(q[0])) || window.Concepts.lab[n].includes(c.id);
  if (!used) bad.push(`card ${n}:${c.id} is not tested by any question`);
});
const total = Object.values(C).reduce((a, x) => a + x.length, 0);
const nq = window.PS.reduce((a, s) => a + s.qs.length, 0) + Object.values(window.MOCK.q).flat().length + Object.values(window.FINAL.q).flat().length;
console.log(bad.length ? bad.join('\n') : `All ${nq} practice, mock and final-check questions and ${SCN.reduce((a, s) => a + s.quiz.length, 0)} lab questions map to one of ${total} concept cards; every card is tested`);
process.exit(bad.length ? 1 : 0);
