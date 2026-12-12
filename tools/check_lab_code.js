// Checks the lab code that tools/extract_code.js writes into scenarios/*/code/.
//   1. The generated files match scenario.js (re-runs extract_code.js and compares)
//   2. Python: compiles, and ruff finds no errors (undefined names are allowed: the
//      backends such as crm, orders and payments are stubs the reader supplies)
//   3. Shell: bash -n parses it, and shellcheck finds no errors
//   4. JSON parses; YAML parses
// Needs no API key and runs nothing against live services.
// Usage: node tools/check_lab_code.js
// A missing optional tool (ruff, shellcheck, PyYAML) is skipped with a note, except in CI,
// where it counts as a problem so the workflow never passes without running a check.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const CI = !!process.env.CI;
let problems = 0;
const bad = msg => { problems++; console.log(`  ✗ ${msg}`); };
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: root, encoding: 'utf8', ...opts });
const out = r => `${r.stdout || ''}${r.stderr || ''}`.trim().replace(/^/gm, '    ');
const have = cmd => !run(cmd, ['--version']).error;
const missing = (tool, why) => {
  if (CI) bad(`${tool} is not installed (${why})`);
  else console.log(`  - ${tool} not installed: skipped ${why}`);
};

// Files under scenarios/*/code, relative to the repo root.
const walk = (d, acc = []) => {
  if (!fs.existsSync(path.join(root, d))) return acc;
  for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== '__pycache__') walk(p, acc); } else acc.push(p);
  }
  return acc;
};
const labs = fs.readdirSync(path.join(root, 'scenarios')).filter(d => /^\d\d-/.test(d)).sort().map(d => path.join('scenarios', d));

// 1. generated files are up to date
console.log('Generated files');
const generated = () => {
  const snap = {};
  for (const base of labs) {
    const list = [path.join(base, 'README.md'), path.join(base, 'QUIZ.md'), ...walk(path.join(base, 'code'))];
    for (const f of list) snap[f] = fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : null;
  }
  return snap;
};
const before = generated();
const gen = run('node', ['tools/extract_code.js']);
if (gen.status !== 0) bad(`extract_code.js failed:\n${out(gen)}`);
const after = generated();
const drift = Object.keys(after).filter(f => before[f] !== after[f]);
if (drift.length) bad(`these files were out of date with scenario.js; extract_code.js has now rewritten them, so commit them:\n${drift.map(f => '    ' + f).join('\n')}`);
else console.log('  code/, STEP_MAP.md, QUIZ.md and README.md match scenario.js');

const files = labs.flatMap(d => walk(path.join(d, 'code')));
const ext = (...xs) => files.filter(f => xs.includes(path.extname(f)));
const py = ext('.py'), sh = ext('.sh'), json = ext('.json'), yaml = ext('.yml', '.yaml');

// 2. Python
console.log(`Python (${py.length} files)`);
const python = have('python3') ? 'python3' : 'python';
const PARSE = 'import ast, sys\ntry: ast.parse(open(sys.argv[1], encoding="utf-8").read())\nexcept SyntaxError as e: print(f"line {e.lineno}: {e.msg}"); sys.exit(1)';
for (const f of py) {
  const r = run(python, ['-c', PARSE, f]);
  if (r.status !== 0) bad(`${f} does not compile: ${(r.stdout || r.stderr).trim()}`);
}
if (have('ruff')) {
  const r = run('ruff', ['check', '--no-cache', '--select', 'E9,F', '--ignore', 'F821', '--output-format', 'concise', ...py]);
  if (r.status !== 0) bad(`ruff:\n${out(r)}`);
  else console.log('  compiles; ruff finds nothing');
} else missing('ruff', 'Python lint');

// 3. Shell
console.log(`Shell (${sh.length} files)`);
for (const f of sh) {
  const r = run('bash', ['-n', f]);
  if (r.status !== 0) bad(`${f} does not parse:\n${out(r)}`);
}
if (have('shellcheck')) {
  const r = run('shellcheck', ['--shell=bash', '--severity=error', ...sh]);
  if (r.status !== 0) bad(`shellcheck:\n${out(r)}`);
  else console.log('  parses; shellcheck finds no errors');
} else missing('shellcheck', 'shell lint');

// 4. JSON and YAML
console.log(`JSON (${json.length}) and YAML (${yaml.length}) files`);
for (const f of json) {
  try { JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')); } catch (e) { bad(`${f}: ${e.message}`); }
}
if (yaml.length) {
  const r = run(python, ['-c', 'import sys, yaml\nfor f in sys.argv[1:]: yaml.safe_load(open(f, encoding="utf-8"))', ...yaml]);
  if (r.status !== 0 && /No module named .?yaml/.test(r.stderr)) missing('PyYAML', 'YAML parsing');
  else if (r.status !== 0) bad(`YAML:\n${out(r)}`);
}

console.log(problems ? `${problems} problem(s)` : 'Lab code checks out');
process.exit(problems ? 1 : 0);
