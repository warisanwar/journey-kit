#!/usr/bin/env node
// Journey Kit CLI. No dependencies, Node 18+.
//   node bin/journey-kit.mjs init <folder> [--example foodieland]   new journey: kit + three pages + journey.js
//   node bin/journey-kit.mjs update <folder>                       copy the latest kit/ from this repo into a journey
//   node bin/journey-kit.mjs check <folder>                        check journey.js and its images
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KIT = path.join(REPO, "kit");
const [cmd, dir, ...rest] = process.argv.slice(2);
const flag = (n) => { const i = rest.indexOf("--" + n); return i >= 0 ? rest[i + 1] : undefined; };
const die = (m) => { console.error("✗ " + m); process.exit(1); };
const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) fs.copyFileSync(path.join(from, f), path.join(to, f)); };
const version = JSON.parse(fs.readFileSync(path.join(REPO, "package.json"), "utf8")).version;

function init(d) {
  if (!d) die("Say where: init <folder>");
  if (fs.existsSync(path.join(d, "journey.js"))) die(`${d}/journey.js already exists. Use "update" to refresh the kit.`);
  fs.mkdirSync(path.join(d, "img"), { recursive: true });
  for (const f of ["index.html", "glance.html", "act.html"]) fs.copyFileSync(path.join(REPO, "template", f), path.join(d, f));
  const ex = flag("example");
  const src = ex ? path.join(REPO, "examples", ex, "journey.js") : path.join(REPO, "template", "journey.js");
  if (!fs.existsSync(src)) die(`No example called "${ex}".`);
  fs.copyFileSync(src, path.join(d, "journey.js"));
  copyDir(KIT, path.join(d, "kit"));
  fs.writeFileSync(path.join(d, "kit", "VERSION"), version + "\n");
  console.log(`✓ New journey in ${d} (kit ${version})\n  Edit journey.js, then open index.html, glance.html and act.html.\n  If the browser blocks local files: cd ${d} && python3 -m http.server`);
}

function update(d) {
  if (!d || !fs.existsSync(path.join(d, "journey.js"))) die("Point update at a journey folder (one with journey.js).");
  const was = fs.existsSync(path.join(d, "kit", "VERSION")) ? fs.readFileSync(path.join(d, "kit", "VERSION"), "utf8").trim() : "unknown";
  copyDir(KIT, path.join(d, "kit"));
  fs.writeFileSync(path.join(d, "kit", "VERSION"), version + "\n");
  for (const f of ["glance.html", "act.html"]) if (!fs.existsSync(path.join(d, f))) fs.copyFileSync(path.join(REPO, "template", f), path.join(d, f));
  console.log(`✓ Kit ${was} → ${version} in ${d}. journey.js was not touched.`);
}

function check(d) {
  if (!d) die("Say which folder: check <folder>");
  const file = path.join(d, "journey.js");
  if (!fs.existsSync(file)) die(`No journey.js in ${d}`);
  const ctx = { window: {} };
  try { vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx, { filename: file }); } catch (e) { die("journey.js doesn't run: " + e.message); }
  const J = ctx.window.JOURNEY; if (!J) die("journey.js must set window.JOURNEY");
  const errs = [], warns = [];
  if (!J.title) errs.push("title is missing");
  if (!J.persona || !J.persona.name) errs.push("persona.name is missing");
  const st = J.stages || [];
  if (st.length < 2 || st.length > 9) errs.push(`stages: ${st.length} (use 2 to 9; 4 to 6 reads best)`);
  st.forEach((s, i) => {
    const at = `stage ${i + 1} (${s.title || "untitled"})`;
    for (const side of ["before", "after"]) {
      const x = s[side]; if (!x) { errs.push(`${at}: no ${side}`); continue; }
      const sc = x.feeling && x.feeling.score;
      if (typeof sc !== "number" || sc < -2 || sc > 2) errs.push(`${at}: ${side}.feeling.score must be -2…2`);
      if (!x.thinking) warns.push(`${at}: ${side}.thinking is empty`);
    }
    if (s.before && !(s.before.pain || []).length) warns.push(`${at}: before.pain is empty (Glance and Act use it)`);
    if (s.after && !(s.after.fix || []).length) warns.push(`${at}: after.fix is empty`);
    const sh = s.shots || {};
    for (const k of ["before", "after"]) if (sh[k] && !fs.existsSync(path.join(d, sh[k]))) errs.push(`${at}: shots.${k} not found: ${sh[k]}`);
    if (!sh.before) warns.push(`${at}: no Before screenshot (shots.before)`);
  });
  (J.findings || []).forEach((f, i) => {
    if (f.stage == null || !st[f.stage]) errs.push(`finding ${i + 1}: stage must be a stage index (0-based)`);
    if (f.golden && !(J.goldens || []).some((g) => g.id === f.golden)) warns.push(`finding ${i + 1}: golden ${f.golden} isn't in goldens`);
    if (!f.test) warns.push(`finding ${i + 1}: no test, so nobody can check the fix shipped`);
  });
  (J.goldens || []).forEach((g) => { if (!["pass", "fail", "partial"].includes(g.result)) errs.push(`golden ${g.id}: result must be pass, fail or partial`); });
  if (!J.trace || !J.trace.method) warns.push("trace.method is empty: say how the journey was captured (real sessions or demo data)");
  warns.forEach((w) => console.log("• " + w));
  errs.forEach((e) => console.log("✗ " + e));
  console.log(errs.length ? `\n${errs.length} problem(s), ${warns.length} note(s).` : `\n✓ journey.js looks good (${st.length} stages, ${warns.length} note(s)).`);
  process.exit(errs.length ? 1 : 0);
}

({ init, update, check }[cmd] || (() => { console.log("Usage: journey-kit init <folder> [--example foodieland] | update <folder> | check <folder>"); process.exit(cmd ? 1 : 0); }))(dir);
