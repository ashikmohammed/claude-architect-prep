// Writes scenarios/<dir>/CONCEPTS.md from concepts/cards.js, so the cards read well on GitHub.
const fs = require('fs'), path = require('path');
global.window = {}; global.document = { addEventListener() {} };
require('../concepts/cards.js');
const C = window.Concepts.cards, root = path.join(__dirname, '..', 'scenarios');
const md = s => s.replace(/<b>(.*?)<\/b>/g, '**$1**').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<[^>]+>/g, '');
for (const dir of fs.readdirSync(root).filter(d => /^\d\d-/.test(d)).sort()) {
  const n = +dir.slice(0, 2), cards = C[n]; if (!cards) continue;
  const out = [`# Core concepts: scenario ${n}`, '', 'Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.', ''];
  for (const c of cards) {
    const ts = c.ts.filter(t => !t.endsWith('x'));
    out.push(`## ${c.t}${ts.length ? ` (${ts.join(', ')})` : ''}`, '', c.idea, '',
      `| Tempting | Architect |`, `|---|---|`, `| ${md(c.vs[0])} | ${md(c.vs[1])} |`, '',
      `**Rule of thumb:** ${c.rule}`, '', ...c.pts.map(p => `- ${md(p)}`), '');
    if (c.code) out.push('```' + (c.code.lang === 'sh' ? 'bash' : c.code.lang), c.code.src, '```', '');
  }
  fs.writeFileSync(path.join(root, dir, 'CONCEPTS.md'), out.join('\n'));
  console.log(`${dir}/CONCEPTS.md: ${cards.length} cards`);
}
