// Journey Kit short views. Reads the same window.JOURNEY as the Walk view (index.html) and draws:
//   glance.html → a 30-second card: hook, the feeling curve, the worst moment as Before/After
//   act.html    → the fix list: ranked findings, fixes in three sizes, a test each, golden cases
// Everything here is optional in journey.js. When a field is missing it is worked out from the stages.
(function () {
  const J = window.JOURNEY || {};
  const root = document.documentElement;
  const view = root.dataset.view || "glance";
  const T = J.theme || {};
  root.dataset.look = T.look || "notebook";
  if (J.device === "phone") root.dataset.device = "phone";
  if (T.accent) root.style.setProperty("--accent", T.accent);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  const L = Object.assign({ walk: "index.html", glance: "glance.html", act: "act.html" }, J.links || {});
  const name = (J.persona && J.persona.name) || "the user";

  // ---------- the stages, flattened ----------
  const S = (J.stages || []).map((st, i) => {
    const b = st.before || {}, a = st.after || {}, sh = st.shots || {};
    return {
      i, n: st.tab || st.title || "Stage " + (i + 1), title: st.title || "",
      b: (b.feeling && b.feeling.score) || 0, a: (a.feeling && a.feeling.score) || 0,
      cb: sh.beforeCaption || arr(b.pain)[0] || "", ca: sh.afterCaption || arr(a.fix)[0] || "",
      ib: sh.before || "", ia: sh.after || "", pain: arr(b.pain), fix: arr(a.fix)
    };
  });
  const worst = S.reduce((m, s) => (s.b < m.b ? s : m), S[0] || { i: 0, b: 0 });
  const shotHTML = (s, side, lazy) => {
    const before = side === "b", img = before ? s.ib : s.ia, cap = before ? s.cb : s.ca;
    const label = (before ? "Today · " : "With the fix · ") + cap;
    const body = img
      ? `<img ${lazy ? 'loading="lazy" ' : ""}src="${esc(img)}" alt="${esc(label)}">`
      : `<div class="txt"><b>${before ? "Today" : "With the fix"}</b><ul>${(before ? s.pain : s.fix).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    return `<figure class="shot ${side}">${body}<figcaption>${esc(label)}</figcaption></figure>`;
  };
  const tabs = () => `<nav class="tabs" aria-label="Versions">
    <a href="${esc(L.walk)}">Walk <small>5 min</small></a>
    <a href="${esc(L.glance)}"${view === "glance" ? ' aria-current="page"' : ""}>Glance <small>30 sec</small></a>
    <a href="${esc(L.act)}"${view === "act" ? ' aria-current="page"' : ""}>Act <small>2 min</small></a></nav>`;
  const head = `<header class="top"><h1>${esc(J.title || "Journey")}</h1>${J.lede ? `<p>${esc(J.lede)}</p>` : ""}</header>${tabs()}`;
  const app = document.getElementById("app");
  // "Made with Journey Kit": a small link back to the kit's home. Turn it off with credit: false in journey.js.
  const credit = () => {
    if (J.credit === false || document.querySelector(".credit")) return;
    const f = document.createElement("footer");
    f.className = "credit";
    f.innerHTML = `<a href="https://waris.page/journey-kit" target="_blank" rel="noopener">Made with Journey Kit</a>`;
    app.after(f);
  };

  // ---------- GLANCE ----------
  function glance() {
    const G = J.glance || {};
    const hook = G.hook || (worst.cb ? worst.cb + "." : J.title);
    const sub = G.sub || `How ${name} felt at each step, today vs. with the fixes. Tap any dot.`;
    app.innerHTML = head + `<div class="win"><div class="tb"><i></i><i></i><i></i><em>${esc(J.brand || J.title || "journey")} · how it felt</em></div><div class="in">
      <p class="hook">${esc(hook)}</p><p class="sub">${esc(sub)}</p>
      <div class="legend"><span><i style="background:var(--bad)"></i>Today</span><span><i style="background:var(--good)"></i>With the fix</span></div>
      <div class="curve" id="curve"><svg id="cs" aria-hidden="true"></svg><div class="dots" id="dots"></div></div>
      <div class="lbls" id="lbls" style="grid-template-columns:repeat(${S.length},minmax(0,1fr))"></div>
      <div class="pair" id="pair"></div>
      ${G.numbers ? `<div class="nums">${G.numbers.map((n) => `<div class="num"><b>${esc(n.value)}</b><span>${esc(n.label)}</span></div>`).join("")}</div>` : ""}
      <div class="row"><a class="btn" href="${esc(L.walk)}">Walk the full journey →</a><a class="btn ghost" href="${esc(L.act)}">See the fix list</a></div>
      ${G.note ? `<div class="note">${esc(G.note)}</div>` : ""}</div></div>`;
    let sel = G.open != null ? G.open : worst.i;
    const curve = document.getElementById("curve"), svg = document.getElementById("cs"), dots = document.getElementById("dots");
    const xs = (i) => ((i + 0.5) / S.length) * 100, yv = (v, H) => 14 + ((2 - v) / 4) * (H - 28);
    function draw() {
      const W = curve.clientWidth, H = curve.clientHeight; if (!W) return;
      const pt = (k) => S.map((s, i) => `${(xs(i) / 100) * W},${yv(s[k], H)}`).join(" ");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = `<line x1="0" x2="${W}" y1="${yv(0, H)}" y2="${yv(0, H)}" stroke="var(--rule)" stroke-dasharray="4 4"/>` +
        `<polyline points="${pt("a")}" fill="none" stroke="var(--good)" stroke-width="3" stroke-dasharray="7 6"/>` +
        `<polyline points="${pt("b")}" fill="none" stroke="var(--bad)" stroke-width="3"/>`;
      dots.innerHTML = S.map((s, i) => `<button class="dot" type="button" style="left:${xs(i)}%;top:${yv(s.b, H)}px" aria-pressed="${i === sel}" aria-label="${esc(s.n)}" data-i="${i}"><span></span></button>`).join("");
    }
    function show() {
      const s = S[sel]; if (!s) return;
      document.getElementById("pair").innerHTML = shotHTML(s, "b") + shotHTML(s, "a");
      document.getElementById("lbls").innerHTML = S.map((t, i) => `<span class="${i === sel ? "on" : ""}">${i + 1} ${esc(t.n)}</span>`).join("");
      dots.querySelectorAll(".dot").forEach((d) => d.setAttribute("aria-pressed", +d.dataset.i === sel));
    }
    dots.addEventListener("click", (e) => { const d = e.target.closest(".dot"); if (!d) return; sel = +d.dataset.i; show(); });
    const ro = new ResizeObserver(() => { draw(); show(); }); ro.observe(curve);
  }

  // ---------- ACT ----------
  function findings() {
    if (J.findings && J.findings.length) return J.findings;
    return S.filter((s) => s.b <= 0).sort((x, y) => x.b - y.b).map((s) => ({
      stage: s.i, title: s.pain[0] || s.title, what: s.pain.slice(1).join(". "),
      fix: { small: s.fix[0] || "", medium: s.fix[1] || "", bold: s.fix[2] || "" }, test: ""
    }));
  }
  function act() {
    const A = J.act || {}, F = findings(), Gd = J.goldens || [], TR = J.trace || {};
    const fails = Gd.filter((g) => g.result === "fail").length, passes = Gd.filter((g) => g.result === "pass").length;
    const resLine = Gd.length ? `${passes} of ${Gd.length} golden cases pass.` : "";
    const top3 = A.top3 || F.slice(0, 3).map((f) => (f.fix && f.fix.small) || f.title);
    const word = { fail: "Fail", pass: "Pass", partial: "Partly" };
    const md = () => F.map((f, i) => { const s = S[f.stage] || {}; const x = f.fix || {};
      return `## ${i + 1}. ${f.title}\n\n**Stage:** ${s.n || ""} · **Feeling:** ${s.b} → ${s.a}${f.golden ? ` · **Golden case:** ${f.golden}` : ""}\n\n${f.what || ""}\n\n**Fix**\n${x.small ? `- Small: ${x.small}\n` : ""}${x.medium ? `- Medium: ${x.medium}\n` : ""}${x.bold ? `- Bold: ${x.bold}\n` : ""}${f.test ? `\n**Done when:** ${f.test}\n` : ""}`; }).join("\n");
    app.innerHTML = head + `<div class="win"><div class="tb"><i></i><i></i><i></i><em>${esc(J.brand || J.title || "journey")} · fix list</em></div><div class="in">
      <p class="hook">${esc(A.hook || `${F.length} moments that cost ${name} the most, ranked.`)}</p>
      <p class="sub">${esc(A.sub || "Each row: what happened, the drop in feeling, the fix in three sizes, and how to check it shipped.")}</p>
      <div class="brief">
        ${TR.task ? `<div><b>Task</b>${esc(TR.task)}</div>` : ""}
        ${TR.method ? `<div><b>Method</b>${esc(TR.method)}${TR.date ? ` · ${esc(TR.date)}` : ""}</div>` : ""}
        ${resLine ? `<div><b>Result</b>${esc(resLine)}${fails ? ` ${fails} fail.` : ""}</div>` : ""}
      </div>
      ${top3.length ? `<div class="top3"><b>If you only fix three things</b><ol>${top3.slice(0, 3).map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
      ${F.map((f, i) => { const s = S[f.stage] || S[0]; const x = f.fix || {}; const g = Gd.find((y) => y.id === f.golden);
        return `<article class="fix"><div class="rank">${i + 1}</div><div>
          <h3>${esc(f.title)}</h3>
          <div class="meta"><span class="pill n">Stage: ${esc(s.n)}</span><span class="pill fail">Feeling ${s.b > 0 ? "+" : ""}${s.b} → ${s.a > 0 ? "+" : ""}${s.a}</span>${g ? `<span class="pill ${esc(g.result)}">${esc(g.id)} ${esc((word[g.result] || g.result).toLowerCase())}</span>` : ""}</div>
          <div class="cols"><div><h4>What happened</h4><p>${esc(f.what)}</p>${f.test ? `<div class="test">Test: ${esc(f.test)}</div>` : ""}</div>
            <div><h4>Fix, in three sizes</h4><ul class="sizes">${x.small ? `<li><b>Small</b> ${esc(x.small)}</li>` : ""}${x.medium ? `<li><b>Medium</b> ${esc(x.medium)}</li>` : ""}${x.bold ? `<li><b>Bold</b> ${esc(x.bold)}</li>` : ""}</ul></div></div>
          <div class="pair sm">${shotHTML(s, "b", true)}${shotHTML(s, "a", true)}</div></div></article>`; }).join("")}
      <div class="row"><button class="btn" id="copy" type="button">Copy as issues (Markdown)</button><a class="btn ghost" href="${esc(L.glance)}">Back to the 30-second card</a><span class="toast" id="toast" role="status"></span></div>
      ${Gd.length ? `<h2>Golden cases</h2><table class="stack"><thead><tr><th>#</th><th>Test</th><th>Expected</th><th>Result</th></tr></thead><tbody>${Gd.map((g) => `<tr><td>${esc(g.id)}</td><td>${esc(g.test)}</td><td>${esc(g.expected)}</td><td><span class="pill ${esc(g.result)}">${esc(g.note || word[g.result] || g.result)}</span></td></tr>`).join("")}</tbody></table>` : ""}
      ${J.strengths && J.strengths.length ? `<h2>What already works (keep it)</h2><ul class="keep">${J.strengths.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${A.note ? `<div class="note">${esc(A.note)}</div>` : `<div class="note">Feeling runs from −2 to +2. ${esc(TR.method || "")}</div>`}</div></div>`;
    document.querySelectorAll(".stack").forEach((t) => { const h = [...t.rows[0].cells].map((c) => c.textContent); [...t.tBodies[0].rows].forEach((r) => [...r.cells].forEach((c, i) => (c.dataset.l = h[i] || ""))); });
    document.getElementById("copy").addEventListener("click", async () => {
      const t = document.getElementById("toast");
      try { await navigator.clipboard.writeText(md()); t.textContent = `Copied ${F.length} issues`; } catch (e) { t.textContent = "Copy was blocked here"; }
    });
  }

  if (!S.length) { app.innerHTML = head + `<p>No stages in journey.js yet.</p>`; credit(); return; }
  document.title = (J.title || "Journey") + (view === "act" ? " · Act" : " · Glance");
  (view === "act" ? act : glance)();
  credit();
})();
