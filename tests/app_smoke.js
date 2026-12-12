// Browser smoke test for index.html: opens every lab, walks every step of every case,
// and checks that the step card renders and the code panel highlights lines. Then it
// answers practice questions and checks the feedback, the score and the traps table.
// Needs no API key and no network: the page is loaded from disk and web fonts are stubbed.
// Usage: node tests/app_smoke.js        (set HEADED=1 to watch it run)
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const url = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
let problems = 0;
const errors = [];
const bad = (where, msg) => { problems++; console.log(`  ✗ ${where}: ${msg}`); };

(async () => {
  const browser = await chromium.launch({ headless: !process.env.HEADED });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // Keep the run offline: answer font requests with empty files.
  await page.route(/^https?:\/\//, r => r.fulfill({ status: 200, body: '' }));

  await page.goto(url + '#s1');
  const scns = await page.evaluate(() => window.SCN.slice().sort((a, b) => a.n - b.n).map(s => ({
    n: s.n, title: s.title, stations: Object.keys(s.map.st).length, traps: s.traps.length,
    cases: s.cases.map(c => ({ n: c.n, steps: c.steps.map(st => ({ t: st.t, blk: !!st.blk })) })),
    quiz: s.quiz.map(q => ({ a: q.a, o: q.o.length })),
  })));
  if (scns.length !== 6) bad('app', `expected 6 scenarios, loaded ${scns.length}`);
  const pills = await page.locator('#pills .pill').count();
  if (pills !== scns.length) bad('app', `${pills} scenario tabs for ${scns.length} scenarios`);

  let total = 0;
  for (const s of scns) {
    const S = `S${s.n}`;
    await page.goto(url + '#s' + s.n);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    if ((await page.textContent('#title')) !== s.title) bad(S, `title shows "${await page.textContent('#title')}"`);
    const circles = await page.locator('#map circle.st').count();
    if (circles !== s.stations) bad(S, `map draws ${circles} stations, data has ${s.stations}`);
    if (!(await page.locator('#tok').count())) bad(S, 'map has no token');

    // Walk every step of every case.
    for (let ci = 0; ci < s.cases.length; ci++) {
      const c = s.cases[ci];
      await page.click(`#cases button[data-i="${ci}"]`);
      const dots = await page.locator('#dots .dot').count();
      if (dots !== c.steps.length) bad(S, `case ${ci + 1} shows ${dots} step dots, data has ${c.steps.length}`);
      for (let si = 0; si < c.steps.length; si++) {
        total++;
        const where = `${S} case ${ci + 1} step ${si + 1}`;
        await page.click(`#dots .dot[data-i="${si}"]`);
        const meta = await page.textContent('#card .meta');
        if (!meta.startsWith(`Step ${si + 1} of ${c.steps.length}`)) bad(where, `card says "${meta}"`);
        if ((await page.textContent('#card h3')) !== c.steps[si].t) bad(where, 'card title does not match the step');
        const hl = await page.locator('#code .cl.hl').count();
        if (!hl) bad(where, 'code panel highlights no lines');
        if (!/^Lines \d/.test(await page.textContent('#inote'))) bad(where, 'code note does not name the lines');
        const blocked = await page.locator('#code.bk').count();
        if (!!blocked !== c.steps[si].blk) bad(where, `blocked styling is ${!!blocked}, step blk is ${c.steps[si].blk}`);
        if (await page.locator('#map circle.st[r="12"]').count() !== 1) bad(where, 'map does not mark the current station');
      }
    }
    // Next/previous buttons move between steps.
    await page.click('#cases button[data-i="0"]');
    await page.click('#dots .dot[data-i="0"]');
    if (!(await page.isDisabled('#prev'))) bad(S, 'previous is enabled on the first step');
    await page.click('#next');
    if (!(await page.textContent('#card .meta')).startsWith('Step 2')) bad(S, 'next does not advance the step');

    // Traps table: one row per trap, and "Show in code" jumps to a step.
    const rows = await page.locator('#traps tbody tr').count();
    if (rows !== s.traps) bad(S, `traps table has ${rows} rows, data has ${s.traps}`);
    await page.click('#traps .show >> nth=0');
    if (!(await page.locator('#code .cl.hl').count())) bad(S, 'trap link opens a step with no highlighted code');

    // Quiz: every question renders; a right and a wrong answer show feedback and code.
    const qs = await page.locator('#quiz .q').count();
    if (qs !== s.quiz.length) bad(S, `quiz shows ${qs} questions, data has ${s.quiz.length}`);
    for (let i = 0; i < s.quiz.length; i++) {
      const opts = await page.locator(`#quiz .opt[data-q="${i}"]`).count();
      if (opts !== s.quiz[i].o) bad(S, `question ${i + 1} shows ${opts} options, data has ${s.quiz[i].o}`);
    }
    const q0 = s.quiz[0], q1 = s.quiz[1];
    await page.click(`#quiz .opt[data-q="0"][data-o="${q0.a}"]`);
    await page.click(`#quiz .opt[data-q="1"][data-o="${(q1.a + 1) % q1.o}"]`);
    const card0 = page.locator('#quiz .q').nth(0), card1 = page.locator('#quiz .q').nth(1);
    if (!(await card0.locator('.opt.right').count()) || !(await card0.locator('.qc pre').count())) bad(S, 'right answer shows no feedback or code');
    if (!(await card1.locator('.opt.wrong').count()) || !(await card1.locator('.opt.right').count())) bad(S, 'wrong answer is not marked with the right one');
    if ((await page.textContent('#sc')) !== '1 / 2') bad(S, `score shows "${await page.textContent('#sc')}", expected "1 / 2"`);
    await page.click('#quiz .q >> nth=0 >> .jump');
    if (!(await page.locator('#code .cl.hl').count())) bad(S, 'quiz "watch it run" opens a step with no highlighted code');
    await page.click('#reset');
    if ((await page.textContent('#sc')) !== '0 / 0') bad(S, 'reset does not clear the score');

    const steps = s.cases.reduce((n, c) => n + c.steps.length, 0);
    console.log(`${S} ${s.title}: ${s.cases.length} cases, ${steps} steps walked, ${s.quiz.length} questions`);
  }

  // A phone-width pass on one lab: the page still renders a step and its code.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + '#s3');
  if (!(await page.locator('#code .cl.hl').count())) bad('phone', 'no highlighted code at 390px wide');

  for (const e of errors) bad('console', e);
  await browser.close();
  console.log(`${total} steps walked across ${scns.length} scenarios`);
  console.log(problems ? `${problems} problem(s)` : 'App smoke test passed');
  process.exit(problems ? 1 : 0);
})().catch(e => {
  for (const m of errors) console.log(`  ✗ console: ${m}`);
  console.error(e.message || e);
  process.exit(1);
});
