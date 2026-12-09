// Screen blocks: every phone/browser screen is a list of blocks written in journey.js.
// This file draws them and handles taps. You should not need to edit it per project.
// Block reference: README.md → "Screen blocks".
(function () {
  const D = window.JOURNEY;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (t) => { t = Math.max(0, Math.round(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  const FULL = ["welcome", "lock", "done"];          // take the whole screen
  const OVERLAY = ["popup", "ask", "away", "sheet"];  // shown only while open
  const BOTTOM = ["tabs"];                            // pinned to the bottom

  const sideOf = (st, after) => (after ? D.stages[st].after : D.stages[st].before);

  function init(stageIdx, after) {
    const side = sideOf(stageIdx, after);
    const first = side.start || Object.keys(side.screens || {})[0];
    return { screen: first, history: [], chips: {}, checks: {}, sel: {}, hearts: {}, btns: {}, story: {}, steps: {}, stepsN: {},
      timers: {}, inputs: {}, query: null, typing: false, focus: "search", overlay: null, toast: null, scrollTop: true };
  }

  // A tap on an item can do several things: select it, open an overlay, go to a screen, show a toast
  function actsFor(item, extra) {
    const a = [];
    if (extra) a.push(extra);
    if (item.open) a.push("open|" + item.open);
    if (item.close) a.push("close");
    if (item.toast) a.push("toast|" + item.toast);
    if (item.go) a.push("go|" + item.go);
    if (item.back) a.push("back");
    return a.join(";");
  }
  const tapAttr = (acts, id) => (acts ? ` data-act="${esc(acts)}"` : "") + (id ? ` data-id="${esc(id)}"` : "");
  const fixCls = (o) => (o && o.fix ? " fix" : "");

  // ---------- Block renderers ----------
  const R = {
    bar: (b, bi, st, ctx) => `<div class="m-appbar">${b.back ? `<span class="m-back tap"${tapAttr("back")}>‹ Back</span>` : `<span class="m-brand">${esc(b.brand || ctx.app)}</span>`}${b.title ? `<span class="m-apptitle">${esc(b.title)}</span>` : ""}${b.right ? `<span class="m-barright">${esc(b.right)}</span>` : ""}</div>`,

    search: (b, bi, st) => {
      if (st.query === null) st.query = b.value || "";
      const typing = st.typing && st.focus === "search";
      return `<div class="m-search tap${typing ? " typing" : ""}${fixCls(b)}"${tapAttr("focus|search", "search")}>⌕ ${st.query ? `<b>${esc(st.query)}</b>` : `<em>${esc(b.placeholder || "Search")}</em>`}${typing ? `<i class="m-caret"></i>` : ""}${st.query && !typing ? "<span>✕</span>" : ""}</div>`;
    },

    chips: (b, bi, st) => `<div class="m-chips${fixCls(b)}">${b.items.map((c, i) => {
      const k = bi + "-" + i;
      if (st.chips[k] === undefined) st.chips[k] = !!c.on;
      const on = st.chips[k];
      return `<span class="m-chip tap${on ? " on" : ""}${fixCls(c)}"${tapAttr(actsFor(c, `chip|${bi}|${i}`), c.id)}>${esc(c.label)}${on && b.removable !== false ? " ✕" : ""}</span>`;
    }).join("")}</div>`,

    meta: (b) => `<div class="m-meta${fixCls(b)}">${esc(b.text)}</div>`,
    small: (b) => `<div class="m-small${fixCls(b)}">${esc(b.text)}</div>`,
    title: (b) => `<div class="m-h1${fixCls(b)}">${esc(b.text)}</div>`,
    heading: (b) => `<div class="m-h2${fixCls(b)}">${esc(b.text)}</div>`,
    text: (b) => `<p class="m-text${fixCls(b)}">${esc(b.text)}</p>`,
    photo: (b) => `<div class="m-photo${fixCls(b)}" style="background:${esc(b.bg || "#e9e4dc")};height:${b.height || 150}px"><span class="m-emoji">${esc(b.emoji || "")}</span></div>`,
    stat: (b) => `<div class="m-stat ${esc(b.tone || "ok")}${fixCls(b)}">${esc(b.text)}</div>`,
    banner: (b) => `<div class="m-banner ${esc(b.tone || "warn")}${fixCls(b)}"><b>${esc(b.text)}</b>${b.sub ? `<span>${esc(b.sub)}</span>` : ""}</div>`,
    // progress: value 0–1; optional marker (0–1) with markerLabel, e.g. "where you should be" for budget pacing
    progress: (b) => `<div class="m-progress${fixCls(b)}${b.tone ? " " + esc(b.tone) : ""}"><div class="m-progress-l"><span>${esc(b.label || "")}</span><b>${esc(b.valueText || Math.round((b.value || 0) * 100) + "%")}</b></div><div class="m-progress-bar"><i style="width:${Math.round((b.value || 0) * 100)}%"></i>${b.marker != null ? `<em style="left:${Math.round(b.marker * 100)}%"></em>` : ""}</div>${b.markerLabel ? `<div class="m-small">${esc(b.markerLabel)}</div>` : ""}</div>`,

    input: (b, bi, st) => {
      const v = st.inputs[bi] !== undefined ? st.inputs[bi] : (b.value || "");
      const typing = st.typing && st.focus === bi;
      // the whole field (label included) is the tap target, so autoplay can tap it by its label
      return `<div class="m-field tap${fixCls(b)}"${tapAttr("focus|" + bi, b.id)}>${b.label ? `<label>${esc(b.label)}</label>` : ""}<div class="m-input${typing ? " typing" : ""}${v ? " filled" : ""}">${v ? esc(v) : `<em>${esc(b.placeholder || "")}</em>`}${typing ? `<i class="m-caret"></i>` : ""}</div></div>`;
    },

    button: (b, bi) => `<div class="m-cta tap${b.ghost ? " ghost" : ""}${fixCls(b)}"${tapAttr(actsFor(b), b.id)}>${esc(b.label)}</div>`,

    cards: (b, bi, st, ctx) => {
      const items = visibleItems(b, st, ctx);
      if (!items.length) return `<div class="m-empty">${esc(b.empty || "Nothing matches. Try removing a filter.")}</div>`;
      return `<div class="m-grid${fixCls(b)}">${items.map(({ it, i }) => {
        const k = bi + "-" + i;
        const sel = st.sel[bi] === i;
        const heart = b.hearts ? `<span class="m-bm tap"${tapAttr(`heart|${bi}|${i}`)}>${st.hearts[k] ? "♥" : "♡"}</span>` : "";
        return `<div class="m-card tap${sel ? " sel" : ""}"${tapAttr(actsFor(it, b.select ? `sel|${bi}|${i}` : ""), it.id)}>
          <div class="m-photo" style="background:${esc(it.bg || "#e9e4dc")}"><span class="m-emoji">${esc(it.emoji || "")}</span>
            ${it.pill ? `<span class="m-pill${it.pillFix || b.fixPills ? " fix" : ""}">${esc(it.pill)}</span>` : ""}
            ${it.badge ? `<span class="m-pill corner ${esc(it.badgeTone || "ok")}">${esc(it.badge)}</span>` : ""}${heart}</div>
          <div class="m-ctitle">${esc(it.title)}</div>${it.sub ? `<div class="m-csub">${esc(it.sub)}</div>` : ""}</div>`;
      }).join("")}</div>`;
    },

    list: (b, bi, st, ctx) => {
      const items = visibleItems(b, st, ctx);
      if (!items.length) return `<div class="m-empty">${esc(b.empty || "Nothing here yet.")}</div>`;
      return `<div class="m-list${fixCls(b)}">${b.label ? `<div class="m-section">${esc(b.label)}</div>` : ""}${items.map(({ it, i }) => {
        const k = bi + "-" + i;
        const sel = st.sel[bi] === i;
        const btn = it.button ? `<span class="m-btn tap${st.btns[k] ? " on" : ""}"${tapAttr(`btn|${bi}|${i}`)}>${esc(st.btns[k] ? (it.buttonOn || it.button + " ✓") : it.button)}</span>` : "";
        return `<div class="m-row tap${sel ? " sel" : ""}${it.muted ? " muted" : ""}"${tapAttr(actsFor(it, b.select ? `sel|${bi}|${i}` : ""), it.id)}>
          ${it.emoji ? `<div class="m-thumb" style="background:${esc(it.bg || "#eee")}">${esc(it.emoji)}</div>` : ""}
          <div class="m-rowbody"><div class="m-rtitle">${esc(it.title)}</div>${it.sub ? `<div class="m-rmeta">${esc(it.sub)}</div>` : ""}
          ${it.badge ? `<span class="m-badge ${esc(it.badgeTone || "ok")}${it.badgeFix ? " fix" : ""}">${esc(it.badge)}</span>` : ""}${btn}</div>
          ${it.right ? `<div class="m-rright${it.rightFix ? " fix" : ""}">${esc(it.right)}</div>` : ""}</div>`;
      }).join("")}</div>`;
    },

    checklist: (b, bi, st) => `${b.label ? `<div class="m-h2">${esc(b.label)}</div>` : ""}<ul class="m-check${fixCls(b)}">${b.items.map((it, i) => {
      const k = bi + "-" + i;
      if (st.checks[k] === undefined) st.checks[k] = !!it.done;
      return `<li class="tap${st.checks[k] ? " done" : ""}"${tapAttr(`check|${bi}|${i}`, it.id)}><span>${esc(it.label)}</span>${it.value ? `<b>${esc(it.value)}</b>` : ""}</li>`;
    }).join("")}</ul>`,

    story: (b, bi, st) => {
      const open = !b.collapsed || st.story[bi];
      const link = b.collapsed ? `<span class="m-link tap"${tapAttr("story|" + bi)}>${esc(open ? (b.close || "Hide ▴") : (b.open || "Read more ▾"))}</span>` : "";
      return `${b.teaser ? `<div class="m-teaser">${esc(b.teaser)} ${link}</div>` : (link ? `<div class="m-teaser">${link}</div>` : "")}${open ? `<div class="m-story">${b.paras.map((p) => `<p>${esc(p)}</p>`).join("")}</div>` : ""}`;
    },

    stepper: (b, bi, st) => {
      const n = b.steps.length;
      st.stepsN[bi] = n;
      if (st.steps[bi] === undefined) st.steps[bi] = b.start || 1;
      const cur = st.steps[bi], s = b.steps[cur - 1];
      const txt = typeof s === "string" ? s : s.text;
      const note = typeof s === "string" ? "" : (s.note || "");
      return `<div class="m-stepper-block">
        <div class="m-stephead${fixCls(b)}">${esc(b.label || "Step")} ${cur} of ${n}</div>
        <div class="m-segs" style="grid-template-columns:repeat(${n},1fr)">${b.steps.map((_, i) => `<i class="tap${i < cur ? " on" : ""}"${tapAttr(`step|${bi}|${i + 1}`)}></i>`).join("")}</div>
        <div class="m-bigstep">${esc(txt)}</div>${note ? `<div class="m-small">${esc(note)}</div>` : ""}
        <div class="m-navrow"><div class="m-cta ghost tap"${tapAttr(`step|${bi}|prev`)}>←</div><div class="m-cta tap"${tapAttr(cur === n && b.finish ? actsFor(b.finish) : `step|${bi}|next`, "next")}>${esc(cur === n && b.finish ? b.finish.label : (b.next || "Next step →"))}</div></div></div>`;
    },

    timer: (b, bi, st) => {
      const id = b.id || "t" + bi;
      if (!st.timers[id]) st.timers[id] = { left: b.seconds || 60, total: b.seconds || 60, run: !!b.run };
      const t = st.timers[id], done = t.left <= 0;
      return `<div class="m-timer tap${t.run && !done ? " run" : ""}${done ? " done" : ""}${fixCls(b)}"${tapAttr("timer|" + id, id)}>
        <span>${done ? "✓" : t.run ? "⏱" : "▶"} ${esc(b.label || "Timer")}</span><b data-tid="${esc(id)}">${done ? esc(b.doneText || "Done") : fmt(t.left)}</b></div>`;
    },

    // ---------- maps and navigation ----------
    // map: a stylised street map. Points are percentages of the map box: [x, y] from 0 to 100.
    //   route, traffic: [{from, to, color}], walk: true (dotted), water: "right"|"left"|"top"|[[x,y]…], parks: [[x,y,w,h]…],
    //   roads: [[[x,y]…]] (highways), dot: [x,y], dest: {at, label} (red pin), pins: [{at, label, icon}], bubble: {at, text, tone}, labels: [{at, text}]
    map: (b) => mapSVG(b),
    directions: (b) => `<div class="m-dir${fixCls(b)}"><div class="m-dir-fields"><div class="m-dir-row"><i class="o"></i><span>${esc(b.from || "Your location")}</span></div>
      <div class="m-dir-row"><i class="pin"></i><span>${esc(b.to || "")}</span></div></div>${b.more ? `<span class="m-dir-more tap"${tapAttr(actsFor(b.more), "more")}>⋯</span>` : ""}</div>
      ${b.modes ? `<div class="m-modes">${b.modes.map((m) => `<span class="${m.on ? "on" : ""}${fixCls(m)}">${esc(m.icon || "")} ${esc(m.label)}</span>`).join("")}</div>` : ""}
      ${b.when ? `<div class="m-dir-when${b.whenFix ? " fix" : ""}">${esc(b.when)}</div>` : ""}`,
    navbanner: (b) => `<div class="m-navbanner${fixCls(b)}"><b>${esc(b.icon || "↑")}</b><div><div class="m-nav-main">${esc(b.text)}</div>${b.then ? `<div class="m-nav-then">Then ${esc(b.then)}</div>` : ""}</div></div>`,
    etabar: (b) => `<div class="m-etabar${fixCls(b)}"><div><b class="${esc(b.tone || "ok")}">${esc(b.eta)}</b><span>${esc(b.detail || "")}</span></div>${b.exit !== false ? `<span class="m-exit">Exit</span>` : ""}</div>`,
    actions: (b) => `<div class="m-actions${fixCls(b)}">${b.items.map((it, i) => `<span class="m-act tap${i === 0 && b.primary !== false ? " primary" : ""}${fixCls(it)}"${tapAttr(actsFor(it), it.id)}>${esc(it.label)}</span>`).join("")}</div>`,

    // ---------- dashboards (web apps) ----------
    sidenav: (b) => `<nav class="m-sidenav">${b.title ? `<div class="m-sidenav-title">${esc(b.title)}</div>` : ""}${b.items.map((it) => `<span class="${it.on ? "on" : ""}${it.go || it.toast ? " tap" : ""}${fixCls(it)}"${tapAttr(actsFor(it), it.id)}>${esc(it.icon || "")} ${esc(it.label)}</span>`).join("")}</nav>`,
    segtabs: (b) => `<div class="m-segtabs${fixCls(b)}">${b.items.map((it) => `<span class="${it.on ? "on" : ""}${it.go || it.toast ? " tap" : ""}${fixCls(it)}"${tapAttr(actsFor(it), it.id)}>${esc(it.label)}</span>`).join("")}${b.right ? `<em>${esc(b.right)}</em>` : ""}</div>`,
    kpis: (b) => `<div class="m-kpis${fixCls(b)}" style="grid-template-columns:repeat(${b.items.length},1fr)">${b.items.map((it) => `<div class="m-kpi${fixCls(it)}${it.empty ? " empty" : ""}">
      <span>${esc(it.label)}</span><b>${esc(it.value)}</b>${it.delta ? `<i class="${esc(it.tone || "ok")}">${esc(it.delta)}</i>` : ""}${it.spark ? spark(it.spark, it.tone) : ""}</div>`).join("")}</div>`,
    chart: (b) => chartSVG(b),
    table: (b) => `<div class="m-tablewrap${b.style === "sheet" ? " sheet" : ""}${fixCls(b)}">${b.title ? `<div class="m-h2">${esc(b.title)}</div>` : ""}<table class="m-table"><thead><tr>${b.style === "sheet" ? "<th></th>" : ""}${b.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${b.rows.map((r, i) => `<tr class="${b.highlight === i ? "hl" : ""}${(b.muted || []).includes(i) ? " muted" : ""}">${b.style === "sheet" ? `<td class="rn">${i + 2}</td>` : ""}${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      ${b.note ? `<div class="m-small">${esc(b.note)}</div>` : ""}</div>`,
    email: (b) => `<div class="m-email${fixCls(b)}"><div class="m-email-head"><b>${esc(b.subject)}</b><span>${esc(b.from)} · ${esc(b.time || "")}</span></div>
      ${(b.body || []).map((p) => `<p>${esc(p)}</p>`).join("")}
      ${b.attachment ? `<div class="m-attach tap"${tapAttr(actsFor(b.attachment), "attachment")}><i>📎</i><div><b>${esc(b.attachment.name)}</b><span>${esc(b.attachment.size || "")}</span></div></div>` : ""}</div>`,

    tabs: (b, bi, st) => `<div class="m-tabbar">${b.items.map((it, i) => `<span class="tap${(it.on || b.on === i) ? " on" : ""}"${tapAttr(actsFor(it), it.id)}>${esc(it.icon || "•")}<br>${esc(it.label)}</span>`).join("")}</div>`,

    // ---------- full-screen blocks ----------
    welcome: (b, bi, st, ctx) => `<div class="m-welcome">${ctx.status}<div class="m-welcome-in"><div class="m-welcome-emoji">${esc(b.emoji || "✨")}</div>
      <div class="m-welcome-title">${esc(b.title || ctx.app)}</div><div class="m-welcome-line">${esc(b.text || "")}</div>
      <div class="m-cta tap"${tapAttr(actsFor(b), "start")}>${esc(b.cta || "Get started")}</div></div></div>`,

    lock: (b) => `<div class="m-lock ${esc(b.tone || "")}"><div class="m-lock-date">${esc(b.date || "")}</div><div class="m-lock-time">${esc(b.time || "")}</div>
      ${b.notif ? `<div class="m-notif tap${fixCls(b.notif)}"${tapAttr(actsFor(b.notif), "notif")}><div class="m-notif-app">${esc(b.notif.app || "")}</div><b>${esc(b.notif.title || "")}</b><span>${esc(b.notif.text || "")}</span></div>`
        : `<div class="m-lock-empty">${esc(b.empty || "No notifications")}</div>`}</div>`,

    done: (b) => `<div class="m-done"><div class="m-done-emoji">${esc(b.emoji || "✅")}</div><div class="m-h1">${esc(b.title || "Done")}</div>
      ${b.text ? `<div class="m-ready big">${esc(b.text)}</div>` : ""}${b.cta ? `<div class="m-link tap"${tapAttr(actsFor(b.cta))}>${esc(b.cta.label)}</div>` : ""}</div>`,

    // ---------- overlays (shown while st.overlay === id) ----------
    popup: (b) => `<div class="m-sheet-bg"></div><div class="m-popup">${b.emoji ? `<div class="m-popup-emoji">${esc(b.emoji)}</div>` : ""}
      <div class="m-h2 center">${esc(b.title || "")}</div>${b.text ? `<div class="m-small center">${esc(b.text)}</div>` : ""}
      ${b.cta ? `<div class="m-cta tap"${tapAttr(actsFor(b.cta, "close"))}>${esc(b.cta.label || b.cta)}</div>` : ""}
      <div class="m-link tap center"${tapAttr("close", "close")}>${esc(b.close || "No thanks ✕")}</div></div>`,
    ask: (b) => `<div class="m-ask">🤔 ${esc(b.text)}${b.note ? `<span>${esc(b.note)}</span>` : ""}</div>`,
    away: (b) => `<div class="m-away"><div>${esc(b.emoji || "📱⬇️")}</div>${esc(b.text)}</div>`,
    sheet: (b) => `<div class="m-sheet-bg tap"${tapAttr("close")}></div><div class="m-sheet"><div class="m-h2">${esc(b.title || "")}</div>
      ${(b.items || []).map((it) => `<div class="m-sheetrow tap"${tapAttr(actsFor(it))}>${esc(it.label || it)}<span>›</span></div>`).join("")}
      ${b.cta ? `<div class="m-cta tap"${tapAttr(actsFor(b.cta, "close"))}>${esc(b.cta.label || b.cta)}</div>` : ""}</div>`,
    // shot: a real screenshot (Before evidence), optionally tappable to go to another screen
    shot: (b) => `<figure class="m-shot${b.go ? " tap" : ""}"${b.go ? tapAttr(actsFor(b), "shot") : ""}><img src="${esc(b.src)}" alt="${esc(b.alt || b.caption || "")}">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`,
    // dm: a chat message from a teammate (Slack-like, neutral)
    dm: (b) => `<div class="m-dm${fixCls(b)}"><div class="av">${esc(b.initial || (b.from || "?")[0])}</div><div><b>${esc(b.from || "")}</b> <em>${esc(b.when || "")}</em><p>${esc(b.text || "")}</p></div></div>`
  };

  // tiny trend line inside a KPI tile
  function spark(pts, tone) {
    const max = Math.max(...pts), min = Math.min(...pts), W = 90, H = 26;
    const p = pts.map((v, i) => `${(i * W) / (pts.length - 1)},${H - ((v - min) / (max - min || 1)) * (H - 4) - 2}`).join(" ");
    return `<svg class="m-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><polyline points="${p}" fill="none" stroke="${tone === "bad" ? "#d93025" : "var(--chart, #4f6bed)"}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  // chart: { title, kind: "line"|"bar", labels: [...], series: [{label, color, points: [...]}], height, unit, note, empty }
  function chartSVG(b) {
    const W = 1000, H = b.height || 220, L = 52, Rr = 16, T = 16, Bt = 28;
    const series = b.series || [];
    const all = series.flatMap((s) => s.points).filter((v) => v != null);
    const max = b.max || (all.length ? Math.max(...all) * 1.15 : 1);
    const n = (b.labels || []).length || (series[0] ? series[0].points.length : 1);
    const x = (i) => L + (n > 1 ? (i * (W - L - Rr)) / (n - 1) : (W - L - Rr) / 2);
    const y = (v) => T + (1 - v / max) * (H - T - Bt);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H * 0.62}" preserveAspectRatio="none" class="m-chart-svg">`;
    [0, 0.5, 1].forEach((f) => { const yy = T + f * (H - T - Bt); s += `<line x1="${L}" x2="${W - Rr}" y1="${yy}" y2="${yy}" stroke="#e8eaed" stroke-width="1.5"/><text x="${L - 8}" y="${yy + 5}" font-size="13" fill="#80868b" text-anchor="end">${esc((b.unit || "") + Math.round(max * (1 - f)).toLocaleString())}</text>`; });
    (b.labels || []).forEach((lab, i) => { if (n <= 12 || i % Math.ceil(n / 8) === 0) s += `<text x="${x(i)}" y="${H - 6}" font-size="13" fill="#80868b" text-anchor="middle">${esc(lab)}</text>`; });
    if (b.empty) s += `<text x="${W / 2}" y="${H / 2}" font-size="18" fill="#9aa0a6" text-anchor="middle">${esc(b.empty)}</text>`;
    series.forEach((se, k) => {
      const col = se.color || ["var(--chart, #4f6bed)", "#e8710a", "#12b5cb"][k % 3];
      if (b.kind === "bar") {
        const bw = Math.max(6, (W - L - Rr) / n / (series.length + 1));
        se.points.forEach((v, i) => { if (v != null) s += `<rect x="${x(i) - (series.length * bw) / 2 + k * bw}" y="${y(v)}" width="${bw - 3}" height="${H - Bt - y(v)}" rx="3" fill="${col}"/>`; });
      } else {
        const pts = se.points.map((v, i) => (v == null ? null : `${x(i)},${y(v)}`)).filter(Boolean).join(" ");
        s += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" ${se.dashed ? 'stroke-dasharray="8 8"' : ""}/>`;
      }
    });
    s += `</svg>`;
    const legend = series.length > 1 ? `<div class="m-legend">${series.map((se, k) => `<span><i style="background:${se.color || ["var(--chart, #4f6bed)", "#e8710a", "#12b5cb"][k % 3]}"></i>${esc(se.label)}</span>`).join("")}</div>` : "";
    return `<div class="m-chart${fixCls(b)}">${b.title ? `<div class="m-chart-head"><b>${esc(b.title)}</b>${b.right ? `<span>${esc(b.right)}</span>` : ""}</div>` : ""}${s}${legend}${b.note ? `<div class="m-small">${esc(b.note)}</div>` : ""}</div>`;
  }

  function mapSVG(b) {
    const W = 390, H = b.height || 300;
    const P = (p) => [p[0] * W / 100, p[1] * H / 100];
    const pts = (arr) => arr.map((p) => P(p).join(",")).join(" ");
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="m-map-svg" aria-hidden="true"><rect width="${W}" height="${H}" fill="#eef0eb"/>`;
    // water
    const waterPoly = Array.isArray(b.water) ? b.water
      : b.water === "right" ? [[72, 0], [100, 0], [100, 100], [80, 100], [76, 60]]
      : b.water === "left" ? [[0, 0], [24, 0], [20, 50], [28, 100], [0, 100]]
      : b.water === "top" ? [[0, 0], [100, 0], [100, 18], [50, 24], [0, 16]] : null;
    if (waterPoly) s += `<polygon points="${pts(waterPoly)}" fill="#aad3f5"/>`;
    (b.parks || [[8, 12, 16, 10], [52, 70, 14, 12]]).forEach(([x, y, w, h]) => { s += `<rect x="${x * W / 100}" y="${y * H / 100}" width="${w * W / 100}" height="${h * H / 100}" rx="6" fill="#cfe9cf"/>`; });
    // street grid
    for (let x = 20; x < W; x += 44) s += `<line x1="${x}" y1="0" x2="${x - 30}" y2="${H}" stroke="#fff" stroke-width="5"/>`;
    for (let y = 18; y < H; y += 40) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y + 14}" stroke="#fff" stroke-width="5"/>`;
    (b.roads || []).forEach((r) => { s += `<polyline points="${pts(r)}" fill="none" stroke="#f2c94c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts(r)}" fill="none" stroke="#fde293" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; });
    if (waterPoly) s += `<polygon points="${pts(waterPoly)}" fill="#aad3f5" opacity=".9"/>`;
    (b.labels || []).forEach((l) => { const [x, y] = P(l.at); s += `<text x="${x}" y="${y}" font-size="12" font-weight="600" fill="#5f6368" text-anchor="middle" stroke="#eef0eb" stroke-width="3" paint-order="stroke">${esc(l.text)}</text>`; });
    // route
    if (b.route) {
      const r = pts(b.route);
      if (b.walk) s += `<polyline points="${r}" fill="none" stroke="#1a73e8" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/>`;
      else s += `<polyline points="${r}" fill="none" stroke="#1557b0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${r}" fill="none" stroke="#4285f4" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      (b.traffic || []).forEach((t) => {
        const seg = b.route.slice(t.from, t.to + 1);
        s += `<polyline points="${pts(seg)}" fill="none" stroke="${t.color === "orange" ? "#f29900" : "#d93025"}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      });
    }
    (b.pins || []).forEach((p) => {
      const [x, y] = P(p.at);
      if (p.icon === "P") s += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="6" fill="${p.full ? "#9aa0a6" : "#1a73e8"}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">P</text>`;
      else s += `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="#dadce0" stroke-width="2"/><text x="${x}" y="${y + 5}" font-size="13" text-anchor="middle">${esc(p.icon || "•")}</text>`;
      if (p.label) s += `<text x="${x + 16}" y="${y + 4}" font-size="12" font-weight="700" fill="${p.full ? "#80868b" : "#202124"}" stroke="#eef0eb" stroke-width="3" paint-order="stroke">${esc(p.label)}</text>`;
    });
    if (b.dest) { const [x, y] = P(b.dest.at); s += `<path d="M${x},${y} c-9,-14 -14,-19 -14,-26 a14,14 0 1 1 28,0 c0,7 -5,12 -14,26z" fill="#ea4335" stroke="#b31412" stroke-width="1.5"/><circle cx="${x}" cy="${y - 26}" r="5" fill="#b31412"/>${b.dest.label ? `<text x="${x + 18}" y="${y - 22}" font-size="13" font-weight="800" fill="#202124" stroke="#eef0eb" stroke-width="3" paint-order="stroke">${esc(b.dest.label)}</text>` : ""}`; }
    if (b.dot) { const [x, y] = P(b.dot); s += `<circle cx="${x}" cy="${y}" r="20" fill="#4285f4" opacity=".18" class="m-dot-halo"/><circle cx="${x}" cy="${y}" r="8" fill="#4285f4" stroke="#fff" stroke-width="3"/>`; }
    if (b.bubble) {
      const [x, y] = P(b.bubble.at), t = String(b.bubble.text), w = t.length * 7.4 + 18;
      const bg = b.bubble.tone === "bad" ? "#d93025" : b.bubble.tone === "ok" ? "#188038" : "#1a73e8";
      s += `<rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="26" rx="5" fill="${bg}"/><text x="${x}" y="${y + 4}" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">${esc(t)}</text>`;
    }
    return `<div class="m-map${fixCls(b)}">${s}</svg></div>`;
  }

  // Chips with a `filter` hide cards/list items whose `tags` don't include it, on the same screen
  function visibleItems(b, st, ctx) {
    const filters = ctx.filters;
    // no active filter, or no item in this block has tags → show everything.
    // Otherwise an item stays only if its tags include every active filter (no tags = filtered out).
    if (!filters.length || !b.items.some((it) => it.tags)) return b.items.map((it, i) => ({ it, i }));
    return b.items.map((it, i) => ({ it, i })).filter(({ it }) => filters.every((f) => (it.tags || []).includes(f)));
  }

  function render(stageIdx, after, st) {
    const side = sideOf(stageIdx, after);
    const blocks = (side.screens || {})[st.screen] || [];
    const stage = D.stages[stageIdx];
    const app = after ? D.brand : D.beforeApp;
    const status = D.device === "browser"
      ? `<div class="b-url"><i></i><i></i><i></i><span>${esc((side.url || stage.url || (app.toLowerCase().replace(/\s+/g, "") + ".com")))}</span></div>`
      : `<div class="m-status"><span>${esc(stage.clock || "9:41")}</span><span>▮▮▮ ◔ ▭</span></div>`;
    // active filters on this screen
    const filters = [];
    blocks.forEach((b, bi) => { if (b.type === "chips") b.items.forEach((c, i) => { const k = bi + "-" + i; const on = st.chips[k] === undefined ? !!c.on : st.chips[k]; if (on && c.filter) filters.push(c.filter); }); });
    const ctx = { app, status, filters };
    const full = blocks.find((b) => FULL.includes(b.type));
    let overlay = "";
    blocks.forEach((b, bi) => { if (OVERLAY.includes(b.type) && st.overlay && st.overlay === b.id) overlay += R[b.type](b, bi, st, ctx); });
    const toast = st.toast ? `<div class="m-toast">${esc(st.toast)}</div>` : "";
    if (full) return R[full.type](full, blocks.indexOf(full), st, ctx) + overlay + toast;
    let top = status, body = "", bottom = "", tabs = "", sideNav = "";
    blocks.forEach((b, bi) => {
      if (OVERLAY.includes(b.type)) return;
      const fn = R[b.type];
      if (!fn) { body += `<div class="m-small">Unknown block: ${esc(b.type)}</div>`; return; }
      const html = fn(b, bi, st, ctx);
      if (b.type === "bar") top += html;
      else if (b.type === "sidenav") sideNav += html;          // web apps: a left menu next to the content
      else if (BOTTOM.includes(b.type)) tabs += html;
      else if (b.pin === "top") top += `<div class="m-pad tight">${html}</div>`;
      else if (b.pin) bottom += html;
      else body += html;
    });
    const main = `<div class="m-body"><div class="m-pad">${body}</div></div>${bottom ? `<div class="m-bottom">${bottom}</div>` : ""}`;
    return `<div class="m-top">${top}</div>${sideNav ? `<div class="m-split">${sideNav}<div class="m-main">${main}</div></div>` : main}${tabs}${overlay}${toast}`;
  }

  // ---------- Taps ----------
  function handle(acts, stageIdx, after, st) {
    let clearToast = 0;
    String(acts).split(";").filter(Boolean).forEach((one) => {
      const [cmd, a, b] = one.split("|");
      const side = sideOf(stageIdx, after);
      switch (cmd) {
        case "go": if (st.screen !== a) { st.history.push(st.screen); st.screen = a; st.overlay = null; st.typing = false; st.scrollTop = true; } break;
        case "back": st.screen = st.history.pop() || side.start || st.screen; st.overlay = null; st.scrollTop = true; break;
        case "chip": st.chips[a + "-" + b] = !st.chips[a + "-" + b]; break;
        case "check": st.checks[a + "-" + b] = !st.checks[a + "-" + b]; break;
        case "heart": st.hearts[a + "-" + b] = !st.hearts[a + "-" + b]; break;
        case "btn": st.btns[a + "-" + b] = !st.btns[a + "-" + b]; break;
        case "sel": st.sel[a] = st.sel[a] === +b ? null : +b; break;
        case "story": st.story[a] = !st.story[a]; break;
        case "step": {
          const n = st.stepsN[a] || 1, cur = st.steps[a] || 1;
          st.steps[a] = b === "next" ? Math.min(n, cur + 1) : b === "prev" ? Math.max(1, cur - 1) : +b;
          break;
        }
        case "timer": { const t = st.timers[a]; if (t) { if (t.left <= 0) { t.left = t.total; t.run = false; } else t.run = !t.run; } break; }
        case "open": st.overlay = a; break;
        case "close": st.overlay = null; break;
        case "toast": st.toast = a; clearToast = 1800; break;
        case "focus": st.typing = true; st.focus = a === "search" ? "search" : +a; break;
        case "blur": st.typing = false; break;
        case "clear": st.query = ""; break;
      }
    });
    return { clearToast };
  }

  // Typing (autoplay "type" step): into the focused input, else the search bar
  function typeChar(st, ch) {
    if (st.focus === "search") st.query = (st.query || "") + ch;
    else st.inputs[st.focus] = (st.inputs[st.focus] || "") + ch;
  }

  // Called every second. Returns true when a timer just finished.
  function tick(st) {
    let finished = false;
    Object.values(st.timers || {}).forEach((t) => { if (t.run && t.left > 0) { t.left -= 1; if (t.left === 0) { t.run = false; finished = true; } } });
    return finished;
  }

  window.Blocks = { init, render, handle, tick, typeChar, fmt, esc };
})();
