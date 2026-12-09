// The presenter engine: frames, reveals, keys, the live device, autoplay, curves, sounds.
// Everything it shows comes from journey.js. You should not need to edit it per project.
(function () {
  const D = window.JOURNEY;
  const S = D.stages, N = S.length;
  const B = window.Blocks, P = window.Persona, esc = B.esc;
  const stage = document.getElementById("stage");
  const lbl = Object.assign({
    pain: "Pain points", fix: "Fix applied", painPrompt: "What's the pain point?", fixPrompt: "What changed?",
    feelingPrompt: `What is ${D.persona.name} feeling?`, feelingHint: "Shout it out!", doing: "Doing", thinking: "Thinking",
    opps: "Where it breaks", oppsBadge: "THE PATTERN", stageCol: "Stage", painCol: "Pain point", oppCol: "Opportunity", finale: "FINALE",
    before: "Before"
  }, D.labels || {});
  const EMOTIONS = D.emotionChoices || [
    { emoji: "😩", label: "Overwhelmed" }, { emoji: "😤", label: "Frustrated" }, { emoji: "😕", label: "Confused" }, { emoji: "😰", label: "Anxious" },
    { emoji: "😵", label: "Defeated" }, { emoji: "🙂", label: "Hopeful" }, { emoji: "😌", label: "Relieved" }, { emoji: "😊", label: "Happy" }];
  const BAD = "#b5483c", GOOD = "#2f7d4f";
  if (D.theme && D.theme.accent) document.documentElement.style.setProperty("--accent", D.theme.accent);
  if (D.theme && D.theme.accentSoft) document.documentElement.style.setProperty("--accent-soft", D.theme.accentSoft);
  // Before = the same real app (e.g. redesigning Google Maps): keep its brand colour instead of grey
  if (D.theme && D.theme.beforeAccent) document.documentElement.style.setProperty("--before-accent", D.theme.beforeAccent);
  const sceneOf = (i) => (S[i] && S[i].scene) || D.scene;   // a stage can set its own scene
  document.title = D.title;

  // ---------- Frames: every press of → moves one frame ----------
  // Before:  doing (· doing2 · doing3) · thinking · (ask) · feeling
  // Opps:    map · pattern · help   → then the rescue beat
  // After:   fix · feel
  const doingOf = (side) => (Array.isArray(side.doing) ? side.doing : [side.doing]);
  const seqFor = (view, s) => view === "before"
    ? ["doing", ...doingOf(s.before).slice(1).map((_, k) => "doing" + (k + 2)), "thinking", ...(s.before.askFeeling ? ["ask"] : []), "feeling"]
    : view === "after" ? ["fix", "feel"]
    : view === "opps" ? ["map", ...(D.pattern ? ["pattern"] : []), "help"] : ["only"];
  const frames = [{ view: "title", stage: 0, step: 0 }];
  S.forEach((s, i) => seqFor("before", s).forEach((_, k) => frames.push({ view: "before", stage: i, step: k })));
  seqFor("opps").forEach((_, k) => frames.push({ view: "opps", stage: 0, step: k }));
  S.forEach((s, i) => seqFor("after", s).forEach((_, k) => frames.push({ view: "after", stage: i, step: k })));
  frames.push({ view: "finale", stage: N - 1, step: 0 });
  // Answers for the people who don't want a map: PMs get "fix these first", leaders get the one-page charter
  if (D.intel !== false && S.some((s) => s.intel)) frames.push({ view: "intel", stage: N - 1, step: 0 });
  if (D.charter) frames.push({ view: "charter", stage: N - 1, step: 0 });
  if (D.lesson) frames.push({ view: "lesson", stage: N - 1, step: 0 });
  const seqOf = (f) => seqFor(f.view, S[f.stage]);
  const at = (f, name) => seqOf(f)[f.step] === name;
  const reached = (f, name) => { const i = seqOf(f).indexOf(name); return i !== -1 && i <= f.step; };
  const firstOf = (view, st) => frames.findIndex((f) => f.view === view && (st === undefined || f.stage === st));
  const sideOf = (f) => (f.view === "after" ? S[f.stage].after : S[f.stage].before);

  let idx = 0, muted = false, introPlaying = false, lastFace = null, mockStates = {};

  // ---------- Scale the 1920×1080 slide to the window ----------
  function fit() { stage.style.transform = `translate(-50%, -50%) scale(${Math.min(window.innerWidth / 1920, window.innerHeight / 1080)})`; }
  window.addEventListener("resize", fit); fit();

  function go(n, opts = {}) {
    if (introPlaying) return;
    n = Math.max(0, Math.min(frames.length - 1, n));
    const from = frames[idx], to = frames[n], forward = n > idx;
    idx = n;
    if (from.view === "opps" && to.view === "after" && (forward || opts.intro)) playIntro(); else render(forward);
  }

  // ---------- Sounds (WebAudio, no files needed; M mutes) ----------
  let audioCtx = null;
  const ctx = () => (audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)());
  function tones(list, type = "sine", peak = 0.18) {
    if (muted) return;
    try {
      const c = ctx();
      list.forEach(([f, t, dur = 0.5]) => {
        const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + t;
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
      });
    } catch (e) { /* sound is optional */ }
  }
  const chime = () => tones([[660, 0], [880, 0.14], [1320, 0.28]]);
  const fanfare = () => tones([[523, 0, 0.14], [659, 0.1, 0.14], [784, 0.2, 0.14], [1047, 0.3, 0.14], [784, 0.42, 0.14], [1047, 0.5, 0.7]], "triangle", 0.22);
  function whoosh() {
    if (muted) return;
    try {
      const c = ctx(), len = c.sampleRate * 0.45, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf; f.type = "bandpass"; f.frequency.setValueAtTime(400, c.currentTime); f.frequency.exponentialRampToValueAtTime(3000, c.currentTime + 0.4);
      g.gain.value = 0.35; src.connect(f).connect(g).connect(c.destination); src.start();
    } catch (e) { /* sound is optional */ }
  }
  let alarmTimer = null, alarmStop = null, alarmDone = false;
  const beep = () => tones([[3100, 0, 0.14], [3100, 0.22, 0.14]], "square", 0.05);
  function updateAlarm() {
    const f = frames[idx];
    const on = f.view === "before" && S[f.stage].before.alarm && reached(f, "thinking") && !muted;
    if (on && !alarmTimer && !alarmDone) { beep(); alarmTimer = setInterval(beep, 1300); alarmStop = setTimeout(() => { clearInterval(alarmTimer); alarmTimer = null; alarmDone = true; }, 5000); }
    if (!on) { if (alarmTimer) { clearInterval(alarmTimer); alarmTimer = null; } clearTimeout(alarmStop); alarmDone = false; }
  }

  function playIntro() {
    introPlaying = true;
    const ov = document.createElement("div");
    ov.id = "intro";
    ov.innerHTML = `<div class="rays"></div><div class="word"><span class="brand">${esc(D.brand)}</span><span class="small">${esc(D.brandLine || "to the rescue!")}</span></div>`;
    stage.appendChild(ov);
    setTimeout(() => { ov.classList.add("go"); whoosh(); setTimeout(chime, 180); }, 80);
    setTimeout(() => render(true, true), 1500);
    setTimeout(() => { ov.remove(); introPlaying = false; }, 2200);
  }

  // ---------- The device (phone or browser) ----------
  const keyOf = (st, after) => `${st}-${after ? 1 : 0}`;
  const parseKey = (k) => { const [st, af] = k.split("-").map(Number); return [st, !!af]; };
  function stateFor(st, after) { const k = keyOf(st, after); if (!mockStates[k]) mockStates[k] = B.init(st, after); return mockStates[k]; }
  function deviceNode(st, after) {
    const el = document.createElement("div");
    el.className = `device ${D.device === "browser" ? "browser" : "phone"} ${after ? "after" : "before"}`;
    el.dataset.key = keyOf(st, after);
    el.innerHTML = `<div class="screen"><div class="screen-inner">${B.render(st, after, stateFor(st, after))}</div><div class="touch"></div></div><div class="replay" title="Play again (P)">↻ Replay</div>`;
    return el;
  }
  function rerender(ph) {
    const [st, after] = parseKey(ph.dataset.key), state = stateFor(st, after);
    const body = ph.querySelector(".m-body"), scroll = body ? body.scrollTop : 0;
    ph.querySelector(".screen-inner").innerHTML = B.render(st, after, state);
    const nb = ph.querySelector(".m-body");
    if (nb) nb.scrollTop = state.scrollTop ? 0 : scroll;
    state.scrollTop = false;
  }

  // ---------- Autoplay: a touch dot acts the stage out ----------
  // Steps: ["wait", ms] · ["tap", "text on screen" | "#id" | ".css"] · ["type", "text"] · ["scroll", px | "end" | "top"]
  //        ["go", "screen"] · ["open", "overlayId"] · ["close"] · ["act", "raw|action"] · ["reset"]
  let playToken = 0;
  const speed = D.autoplaySpeed || 1;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms * speed));
  function findTarget(ph, target) {
    const root = ph.querySelector(".screen-inner");
    if (target.startsWith("#")) return root.querySelector(`[data-id="${target.slice(1)}"]`);
    if (target.startsWith(".") || target.startsWith("[")) return root.querySelector(target);
    const t = target.toLowerCase();
    return [...root.querySelectorAll("[data-act]")].find((el) => el.textContent.toLowerCase().includes(t)) || null;
  }
  async function runSteps(ph, steps, my) {
    const screenEl = ph.querySelector(".screen"), inner = ph.querySelector(".screen-inner"), dot = ph.querySelector(".touch");
    const [st, after] = parseKey(ph.dataset.key), state = stateFor(st, after);
    const alive = () => my === playToken && document.body.contains(ph);
    const k = () => screenEl.getBoundingClientRect().width / inner.offsetWidth;
    const moveTo = (x, y) => { dot.style.left = x + "px"; dot.style.top = y + "px"; dot.classList.add("on"); };
    const centerOf = (el) => { const r = el.getBoundingClientRect(), s = screenEl.getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / k(), (r.top + r.height / 2 - s.top) / k()]; };
    for (const [type, a] of steps) {
      if (!alive()) return false;
      if (type === "wait") await sleep(a);
      else if (type === "reset") { mockStates[ph.dataset.key] = B.init(st, after); rerender(ph); }
      else if (type === "type") { for (const ch of a) { if (!alive()) return false; B.typeChar(stateFor(st, after), ch); rerender(ph); await sleep(85); } B.handle("blur", st, after, stateFor(st, after)); rerender(ph); }
      else if (type === "go") { B.handle("go|" + a, st, after, stateFor(st, after)); rerender(ph); await sleep(250); }
      else if (type === "open") { B.handle("open|" + a, st, after, stateFor(st, after)); rerender(ph); await sleep(250); }
      else if (type === "close") { B.handle("close", st, after, stateFor(st, after)); rerender(ph); await sleep(200); }
      else if (type === "act") { B.handle(a, st, after, stateFor(st, after)); rerender(ph); }
      else if (type === "tap") {
        const el = findTarget(ph, a);
        if (!el) { console.warn("Autoplay: nothing to tap for", a); continue; }
        const box = el.closest(".m-body");
        if (box) {
          const r = el.getBoundingClientRect(), br = box.getBoundingClientRect(), kk = br.height / box.clientHeight;
          if (r.top < br.top) box.scrollTop -= (br.top - r.top) / kk + 10; else if (r.bottom > br.bottom) box.scrollTop += (r.bottom - br.bottom) / kk + 10;
        }
        const [x, y] = centerOf(el);
        moveTo(x, y);
        await sleep(430);
        if (!alive()) return false;
        dot.classList.remove("press"); void dot.offsetWidth; dot.classList.add("press");
        el.click();
        await sleep(380);
      } else if (type === "scroll") {
        const box = ph.querySelector(".screen-inner .m-body");
        if (!box) continue;
        const from = box.scrollTop;
        const to = a === "end" ? box.scrollHeight - box.clientHeight : a === "top" ? 0 : Math.max(0, from + a);
        const [cx, cy] = centerOf(box), down = to >= from;
        moveTo(cx, cy + (down ? 90 : -90));
        await sleep(250);
        const dur = Math.min(1100, 300 + Math.abs(to - from) * 0.9) * speed, t0 = performance.now();
        dot.style.transition = "none";
        await new Promise((res) => {
          const stepFn = (now) => {
            if (!alive()) return res();
            const p = Math.min(1, (now - t0) / dur), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            box.scrollTop = from + (to - from) * e;
            dot.style.top = (cy + (down ? 90 : -90) - (down ? 180 : -180) * e) + "px";
            if (p < 1) requestAnimationFrame(stepFn); else res();
          };
          requestAnimationFrame(stepFn);
        });
        dot.style.transition = "";
        await sleep(150);
      }
    }
    return true;
  }
  async function autoplay(ph, scripts) {
    const my = ++playToken;
    ph.classList.add("playing");
    const dot = ph.querySelector(".touch");
    const inner = ph.querySelector(".screen-inner");
    moveTo0();
    function moveTo0() { dot.style.left = inner.offsetWidth / 2 + "px"; dot.style.top = inner.offsetHeight * 0.62 + "px"; }
    for (const steps of scripts) { if (!(await runSteps(ph, steps, my))) return; }
    if (my === playToken) { dot.classList.remove("on"); ph.classList.remove("playing"); }
  }
  // Replay (P / button): start the device fresh and play every script reached so far on this stage
  function replay(ph) {
    const f = frames[idx], side = sideOf(f), plays = side.play || {};
    mockStates[ph.dataset.key] = B.init(f.stage, f.view === "after");
    rerender(ph);
    const scripts = seqOf(f).slice(0, f.step + 1).map((n) => plays[n]).filter(Boolean);
    autoplay(ph, scripts);
  }

  stage.addEventListener("click", (e) => {
    const ph = e.target.closest(".device");
    if (!ph) return;
    if (e.target.closest(".replay")) { replay(ph); return; }
    if (e.isTrusted && ph.classList.contains("playing")) { playToken++; ph.classList.remove("playing"); ph.querySelector(".touch").classList.remove("on"); }
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const [st, after] = parseKey(ph.dataset.key), state = stateFor(st, after);
    const res = B.handle(a.dataset.act, st, after, state);
    rerender(ph);
    if (res.clearToast) setTimeout(() => { state.toast = null; const p = document.querySelector(`.device[data-key="${ph.dataset.key}"]`); if (p) rerender(p); }, res.clearToast);
  });

  // Timers tick once a second on whatever device is showing
  setInterval(() => {
    const ph = stage.querySelector(".device");
    if (!ph) return;
    const [st, after] = parseKey(ph.dataset.key), state = stateFor(st, after);
    if (B.tick(state)) { rerender(ph); chime(); return; }
    ph.querySelectorAll("[data-tid]").forEach((el) => { const t = state.timers[el.dataset.tid]; if (t && t.left > 0) el.textContent = B.fmt(t.left); });
  }, 1000);

  // ---------- Rendering ----------
  function render(forward, keepIntro) {
    const f = frames[idx];
    const intro = keepIntro ? document.getElementById("intro") : null;
    const help = document.getElementById("help");
    const oldDev = stage.querySelector(".device");
    let html;
    if (f.view === "title") html = titleView();
    else if (f.view === "before" || f.view === "after") html = journey(f, forward);
    else if (f.view === "opps") html = at(f, "help") ? helpView() : at(f, "pattern") ? patternView() : mapView();
    else if (f.view === "lesson") html = lessonView();
    else if (f.view === "intel") html = intelView();
    else if (f.view === "charter") html = charterView();
    else html = finale();
    stage.className = (f.view === "after" ? "after-mode " : "") + (D.device === "browser" ? "is-browser" : "");
    stage.innerHTML = html + nav();
    const slot = stage.querySelector("#device-slot");
    if (slot) {
      const after = f.view === "after", key = keyOf(f.stage, after);
      let ph;
      if (oldDev && oldDev.dataset.key === key) { ph = oldDev; slot.appendChild(ph); rerender(ph); }
      else {
        playToken++;
        if (forward && f.step === 0) delete mockStates[key];   // entering a stage going forward: start fresh
        ph = deviceNode(f.stage, after);
        slot.appendChild(ph);
      }
      ph.classList.toggle("hl", after && reached(f, "fix"));
      const script = (sideOf(f).play || {})[seqOf(f)[f.step]];
      if (forward && script) setTimeout(() => autoplay(ph, [script]), 600);
    }
    if (intro) stage.appendChild(intro);
    if (help) stage.appendChild(help);
    bindNav();
    updateAlarm();
    if (forward && f.view === "after" && at(f, "feel") && S[f.stage].after.yay) fanfare();
  }

  function header(right) { return `<header class="top"><div class="titles"><h1>${esc(D.title)}</h1></div><div class="right-head">${right}</div></header>`; }
  const tabs = (cur) => `<div class="tabs">${S.map((s, i) => `<span class="tab ${i === cur ? "on" : ""} ${i < cur ? "done" : ""}">${i + 1} ${esc(s.tab || s.title)}</span>`).join("")}</div>`;
  const bullets = (arr) => `<ul class="bul">${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

  function titleView() {
    const k = P.scene(sceneOf(0), true);
    return `<main class="titleview"><div class="tv-left">
        ${D.eyebrow ? `<div class="tv-eyebrow">${esc(D.eyebrow)}</div>` : ""}
        <h1 class="tv-title enter">${esc(D.title)}</h1><p class="tv-lede">${esc(D.lede || "")}</p>
        ${D.facts ? `<div class="tv-facts">${D.facts.map((x) => `<div class="tv-fact"><span>${esc(x.label)}</span>${esc(x.value)}</div>`).join("")}</div>` : ""}
      </div><div class="tv-right"><div class="scene warm tv-scene">${k.back}<div class="fig-wrap pop">${P.figure("hopeful", { after: false, prop: "phone" })}</div>${k.front}
        <div class="sbubble think enter">${esc(D.bubble || D.title)}</div></div></div></main>`;
  }

  function scene(f, forward) {
    const after = f.view === "after", s = S[f.stage], side = sideOf(f);
    const showThinking = reached(f, after ? "feel" : "thinking"), showFeeling = reached(f, after ? "feel" : "feeling");
    const face = showFeeling ? side.feeling.face : (side.startFace || "neutral");
    const pop = face !== lastFace ? "pop" : "";
    lastFace = face;
    const k = P.scene(sceneOf(f.stage), after);
    const dl = doingOf(side);
    const shown = after ? dl.length : dl.filter((_, j) => reached(f, j ? "doing" + (j + 1) : "doing")).length;
    const doingHTML = dl.length === 1 ? esc(dl[0])
      : `<ol class="dsteps">${dl.slice(0, shown).map((t, j) => `<li class="${forward && j === shown - 1 && j > 0 && at(f, "doing" + (j + 1)) ? "new" : ""}">${esc(t)}</li>`).join("")}</ol>`;
    const fresh = forward && (f.step === 0 || at(f, after ? "feel" : "thinking"));
    const bubble = showThinking
      ? `<div class="sbubble think ${fresh ? "enter" : ""}"><span class="slbl">${esc(lbl.thinking)}</span>“${esc(side.thinking)}”</div>`
      : `<div class="sbubble doing ${fresh ? "enter" : ""}"><span class="slbl">${esc(lbl.doing)}</span>${doingHTML}</div>`;
    const feelFresh = forward && at(f, after ? "feel" : "feeling");
    const tag = showFeeling
      ? `<div class="feel-tag ${side.feeling.score >= 0 ? "pos" : "neg"} ${feelFresh ? "enter" : ""}"><span>${side.feeling.emoji}</span>${esc(side.feeling.label)}</div>`
      : `<div class="feel-tag ask">${after ? "…" : "? " + esc(lbl.feelingPrompt)}</div>`;
    const prop = (showFeeling && side.propOnFeel) || side.prop || "phone";
    return `<div class="scene ${after ? "warm" : ""}">${k.back}<div class="fig-wrap ${pop}">${P.figure(face, { after, prop })}</div>${k.front}${bubble}${tag}</div>`;
  }

  function journey(f, forward) {
    const after = f.view === "after", s = S[f.stage];
    const anim = (c) => (forward && c ? "enter" : "");
    let card;
    if (after && reached(f, "fix")) card = `<div class="card fixcard ${anim(at(f, "fix"))}"><div class="before-line">${esc(lbl.before)}: ${esc(s.before.pain[0])}</div><div class="lbl">${esc(lbl.fix)}</div>${bullets(s.after.fix)}</div>`;
    else if (after) card = `<div class="card ask"><div class="lbl">${esc(lbl.fix)}</div><div class="q">${esc(lbl.fixPrompt)}</div></div>`;
    else if (reached(f, "feeling")) card = `<div class="card pain ${anim(at(f, "feeling"))}"><div class="lbl">${esc(lbl.pain)}</div>${bullets(s.before.pain)}</div>`;
    else card = `<div class="card ask"><div class="lbl">${esc(lbl.pain)}</div><div class="q">${esc(lbl.painPrompt)}</div></div>`;
    const badge = `<span class="badge ${after ? "after" : "before"}">${esc(after ? D.brand : D.beforeApp).toUpperCase()}</span>`;
    return `${header(tabs(f.stage) + badge)}
      <main class="journey"><div class="left" id="device-slot"></div><div class="right">
        <div class="stagehead"><span class="snum">${f.stage + 1}</span><div><h2>${esc(s.title)}</h2>${s.goal ? `<div class="sgoal">${esc(s.goal)}</div>` : ""}</div></div>
        ${scene(f, forward)}<div class="row2">${card}</div></div></main>
      <section class="curve">${curveStrip(f)}</section>
      ${!after && (at(f, "ask") || (forward && s.before.askFeeling && at(f, "feeling"))) ? emotionModal(s.before, at(f, "feeling")) : ""}`;
  }

  // ---------- Emotion curves ----------
  const W = 1840, H = 150, PADX = 150;
  const xs = S.map((_, i) => PADX + (N > 1 ? (i * (W - PADX - 260)) / (N - 1) : (W - PADX - 260) / 2));
  const yScore = (sc, h = H, top = 30) => top + ((2 - sc) / 4) * (h - 2 * top);
  function line(scores, shown, color, opacity, opts = {}) {
    const h = opts.h || H, top = opts.top || 30, xArr = opts.xs || xs, r = opts.r || 24, fs = opts.fs || 28;
    const pts = scores.map((sc, i) => ({ x: xArr[i], y: yScore(sc, h, top), i })).filter((p) => shown[p.i]);
    if (!pts.length) return "";
    let out = `<g opacity="${opacity}">`;
    if (pts.length > 1) out += `<polyline points="${pts.map((p) => `${p.x},${p.y}`).join(" ")}" fill="none" stroke="${color}" stroke-width="${opts.sw || 5}" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach((p) => {
      out += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#fff" stroke="${color}" stroke-width="4"/><text x="${p.x}" y="${p.y + fs * 0.36}" font-size="${fs}" text-anchor="middle">${opts.emojis[p.i] || ""}</text>`;
      if (opts.labels) { const ly = scores[p.i] >= 2 ? p.y + r + 18 : p.y - r - 8; out += `<text x="${p.x}" y="${ly}" font-size="16" font-weight="700" fill="${color}" text-anchor="middle" stroke="#f3f4f1" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${esc(opts.labels[p.i])}</text>`; }
    });
    return out + "</g>";
  }
  const scoresB = S.map((s) => s.before.feeling.score), scoresA = S.map((s) => s.after.feeling.score);
  const emoB = S.map((s) => s.before.feeling.emoji), emoA = S.map((s) => s.after.feeling.emoji);
  function curveStrip(f) {
    const inBefore = f.view === "before";
    const bShown = S.map((_, i) => !inBefore || i < f.stage || (i === f.stage && reached(f, "feeling")));
    const aShown = S.map((_, i) => f.view === "after" && (i < f.stage || (i === f.stage && reached(f, "feel"))));
    let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><line x1="${PADX - 60}" x2="${W - 200}" y1="${yScore(0)}" y2="${yScore(0)}" stroke="#c9cec9" stroke-dasharray="6 8" stroke-width="2"/>`;
    S.forEach((s, i) => { svg += `<text x="${xs[i]}" y="${H - 2}" font-size="15" fill="#8a9196" text-anchor="middle">${i + 1}</text>`; });
    svg += `<text x="0" y="${yScore(2) + 6}" font-size="16" font-weight="700" fill="${GOOD}" letter-spacing="0.06em">▲ POSITIVE</text><text x="0" y="${yScore(-2) + 6}" font-size="16" font-weight="700" fill="${BAD}" letter-spacing="0.06em">▼ NEGATIVE</text>`;
    svg += line(scoresB, bShown, BAD, f.view === "after" ? 0.3 : 1, { emojis: emoB, labels: f.view === "after" ? null : S.map((s) => s.before.feeling.label) });
    if (f.view === "after") svg += line(scoresA, aShown, GOOD, 1, { emojis: emoA, labels: S.map((s) => s.after.feeling.label) });
    svg += `</svg>`;
    const legend = f.view === "after"
      ? `<div class="curve-legend"><span style="color:${BAD}">● ${esc(D.beforeApp)}</span><span style="color:${GOOD}">● ${esc(D.brand)}</span></div>`
      : `<div class="curve-legend"><span>How ${esc(D.persona.name)}</span><span>feels</span></div>`;
    return legend + svg;
  }
  function finale() {
    const FW = 1700, FH = 640, top = 60, fxs = S.map((_, i) => 140 + (N > 1 ? (i * (FW - 280)) / (N - 1) : (FW - 280) / 2)), all = S.map(() => true);
    let svg = `<svg width="${FW}" height="${FH + 70}" viewBox="0 0 ${FW} ${FH + 70}">`;
    [2, 1, 0, -1, -2].forEach((sc) => {
      const y = yScore(sc, FH, top);
      svg += `<line x1="100" x2="${FW - 60}" y1="${y}" y2="${y}" stroke="${sc === 0 ? "#b9bfba" : "#e2e5e1"}" stroke-width="2" ${sc === 0 ? 'stroke-dasharray="8 10"' : ""}/><text x="20" y="${y + 8}" font-size="22" fill="#5d6970">${sc > 0 ? "+" + sc : sc}</text>`;
    });
    S.forEach((s, i) => { svg += `<text x="${fxs[i]}" y="${FH + 50}" font-size="28" font-weight="700" fill="#1c2226" text-anchor="middle">${i + 1} ${esc(s.tab || s.title)}</text>`; });
    const o = { h: FH, top, xs: fxs, r: 40, fs: 46, sw: 8 };
    svg += line(scoresB, all, BAD, 1, { ...o, emojis: emoB }) + line(scoresA, all, GOOD, 1, { ...o, emojis: emoA }) + `</svg>`;
    return `${header(`<span class="badge neutral">${esc(lbl.finale)}</span>`)}<main class="finale"><h2 class="enter">${esc(D.finale || "")}</h2>
      <div class="legend"><span class="b">● ${esc(D.beforeApp)}</span><span class="a">● ${esc(D.brand)}</span></div>${svg}</main>`;
  }

  // ---------- Opportunities: pain → opportunity table, the pattern, the call for help ----------
  function mapView() {
    return `${header(`<span class="badge neutral">${esc(lbl.oppsBadge)}</span>`)}<main class="opps"><h2 class="opps-h enter">${esc(lbl.opps)}</h2>
      <div class="otable"><div class="orow head"><span>${esc(lbl.stageCol)}</span><span>${esc(lbl.painCol)}</span><span>${esc(lbl.oppCol)}</span></div>
      ${S.map((s, i) => `<div class="orow"><span class="ostage"><b>${i + 1}</b>${esc(s.tab || s.title)}</span><span class="opain">${esc(s.before.pain[0])}</span><span class="oopp">${esc(s.opportunity || "")}</span></div>`).join("")}</div></main>`;
  }
  function patternView() {
    const p = D.pattern;
    return `${header(`<span class="badge neutral">${esc(lbl.oppsBadge)}</span>`)}<main class="pattern">${p.eyebrow ? `<div class="pt-eyebrow">${esc(p.eyebrow)}</div>` : ""}
      <div class="callout big pt-box enter"><div class="pt-title">${esc(p.title || "Repeated friction")}</div><ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></main>`;
  }
  function helpView() {
    const k = P.scene(sceneOf(N - 1), false);
    return `<main class="helpview"><div class="help-scene scene">${k.back}<div class="fig-wrap">${P.figure(D.helpFace || "defeated", { after: false, prop: "phone" })}</div>${k.front}</div>
      <div class="help-line enter">${esc(D.help || `${D.persona.name} needs help.`)}</div></main>`;
  }
  // ---------- Journey intelligence: the top pain points ranked for a PM ----------
  // score = reach (share of users who hit the stage, 0–1) × severity (from the Before feeling) × metric gap (target − now)
  const num = (v) => { const m = String(v == null ? "" : v).match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  function ranked() {
    const rows = S.map((s, i) => {
      const it = s.intel || {};
      const severity = Math.max(0, Math.min(4, 2 - s.before.feeling.score)) / 4;
      const reach = it.reach != null ? it.reach : 0.5;
      const now = num(it.now), target = num(it.target);
      const gap = now != null && target != null ? Math.min(1, Math.abs(target - now) / 100) : 0.25;
      const guessed = it.reach == null || now == null || target == null || it.hypothesis;
      return { s, i, it, severity, reach, now, target, gap, guessed, score: reach * severity * gap };
    });
    const max = Math.max(...rows.map((r) => r.score), 0.0001);
    rows.forEach((r) => { r.pct = Math.round((r.score / max) * 100); });
    return rows.sort((a, b) => b.score - a.score);
  }
  function intelView() {
    const rows = ranked(), top = rows.slice(0, 3), rest = rows.slice(3);
    const card = (r, n) => `<div class="ic-card enter" style="animation-delay:${n * 0.12}s">
        <div class="ic-head"><span class="ic-rank">${n + 1}</span><span class="ic-stage">Stage ${r.i + 1} · ${esc(r.s.tab || r.s.title)}</span>${r.guessed ? `<span class="ic-hyp">Hypothesis</span>` : ""}</div>
        <div class="ic-pain">${esc(r.s.before.pain[0])}</div>
        ${r.it.evidence ? `<ul class="ic-ev">${r.it.evidence.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : `<div class="ic-ev empty">Evidence: add interviews or analytics</div>`}
        <div class="ic-impact"><div class="ic-mname">${esc(r.it.metric || "Metric: who owns it?")}</div>
          <div class="ic-move"><b class="now">${esc(r.it.now != null ? r.it.now : "?")}</b><span>→</span><b class="tgt">${esc(r.it.target != null ? r.it.target : "?")}</b></div>
          <div class="ic-fix">If you fix it: ${esc(r.s.opportunity || r.s.after.fix[0])}</div></div>
        <div class="ic-bar"><i style="width:${r.pct}%"></i></div>
        <div class="ic-why">Reach ${Math.round(r.reach * 100)}% · severity ${Math.round(r.severity * 4)}/4 · gap ${r.now != null && r.target != null ? Math.round(Math.abs(r.target - r.now)) + " pts" : "?"}</div>
      </div>`;
    return `${header(`<span class="badge neutral">JOURNEY INTELLIGENCE</span>`)}
      <main class="intel"><div class="intel-top"><h2 class="enter">Fix these ${top.length} first</h2>
        <p>Ranked by how many users hit it × how bad it feels × how far it moves the metric${D.charter && D.charter.metricsOwner ? ` · for ${esc(D.charter.metricsOwner)}` : ""}</p></div>
        <div class="ic-grid">${top.map(card).join("")}</div>
        ${rest.length ? `<div class="ic-rest"><span>Also on the radar:</span>${rest.map((r) => `<em>${r.i + 1} ${esc(r.s.tab || r.s.title)}: ${esc(r.s.before.pain[0])}</em>`).join("")}</div>` : ""}
      </main>`;
  }

  // ---------- Journey charter: the one page a leader reads ----------
  // Empty fields stay visible on purpose: they prompt the team to answer them.
  function charterView() {
    const C = D.charter;
    const field = (label, value, prompt) => `<div class="ch-field${value ? "" : " empty"}"><span>${esc(label)}</span><b>${esc(value || prompt)}</b></div>`;
    const metrics = C.metrics || S.filter((s) => s.intel && s.intel.metric).map((s) => ({ name: s.intel.metric, now: s.intel.now, target: s.intel.target }));
    const dots = (n, cls) => Array.from({ length: n }, () => `<i class="${cls}"></i>`).join("");
    const phases = `<div class="ch-phases" style="grid-template-columns:200px repeat(${N},1fr)">
        <span></span>${S.map((s, i) => `<b>${i + 1} ${esc(s.tab || s.title)}</b>`).join("")}
        <span class="lab bad">Pain points</span>${S.map((s) => `<div>${dots(s.before.pain.length, "p")}</div>`).join("")}
        <span class="lab">Opportunities</span>${S.map((s) => `<div>${dots(s.opportunity ? 1 : 0, "o")}<small>${esc(s.opportunity || "—")}</small></div>`).join("")}
        <span class="lab good">Fixes</span>${S.map((s) => `<div>${dots(s.after.fix.length, "f")}</div>`).join("")}
      </div>`;
    return `${header(`<span class="badge neutral">JOURNEY CHARTER</span>`)}
      <main class="charter">
        <div class="ch-col">
          <div class="ch-h">Who</div>
          ${field("Journey owner", C.owner, "Who owns this journey?")}
          ${field("Metrics owner", C.metricsOwner, "Who answers for the metric?")}
          ${field("Research lead", C.researchLead, "Who keeps the evidence fresh?")}
          <div class="ch-status"><span>Status</span><b>${esc(C.status || "Draft")}</b></div>
          ${field("Audience", C.audience || D.persona.name, "Who is this journey for?")}
        </div>
        <div class="ch-col">
          <div class="ch-h">What and why</div>
          ${field("Purpose", C.purpose, "Why does this journey matter now?")}
          ${field("Scope", C.scope || S.map((s) => s.tab || s.title).join(" → "), "Where does it start and end?")}
          <div class="ch-h">Key takeaways</div>
          ${(C.takeaways && C.takeaways.length) ? `<ul class="ch-take">${C.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : `<div class="ch-field empty"><b>What should a leader remember?</b></div>`}
        </div>
        <div class="ch-col">
          <div class="ch-h">Key metrics</div>
          ${metrics.length ? `<table class="ch-metrics"><tr><th>Metric</th><th>Now</th><th>Target</th></tr>${metrics.map((m) => `<tr><td>${esc(m.name)}</td><td class="now">${esc(m.now != null ? m.now : "?")}</td><td class="tgt">${esc(m.target != null ? m.target : "?")}</td></tr>`).join("")}</table>` : `<div class="ch-field empty"><b>Which metric does this journey move?</b></div>`}
          ${C.note ? `<p class="ch-note">${esc(C.note)}</p>` : ""}
        </div>
        <div class="ch-wide"><div class="ch-h">Across the journey</div>${phases}</div>
      </main>`;
  }

  function lessonView() { return `<main class="lesson2"><h2 class="enter">${esc(D.lesson.headline)}</h2><p class="enter">${esc(D.lesson.subline || "")}</p></main>`; }
  function emotionModal(side, answer) {
    const choices = EMOTIONS.slice();
    if (!choices.some((c) => c.label === side.feeling.label)) choices.push({ emoji: side.feeling.emoji, label: side.feeling.label });
    return `<div class="emo-modal ${answer ? "answer" : ""}"><div class="emo-box ${answer ? "" : "enter"}"><h3>${esc(lbl.feelingPrompt)}</h3>
      <div class="emo-grid">${choices.map((c) => `<div class="emo ${answer && c.label === side.feeling.label ? "right" : ""}"><span>${c.emoji}</span>${esc(c.label)}</div>`).join("")}</div>
      <p>${esc(lbl.feelingHint)}</p></div></div>`;
  }

  // ---------- Nav buttons, help, keys ----------
  // "Made with Journey Kit": a small link back to the kit's home. Turn it off with credit: false in journey.js.
  const credit = () => D.credit === false ? "" : `<a class="credit" href="https://waris.page/journey-kit" target="_blank" rel="noopener">Made with Journey Kit</a>`;
  const nav = () => `<div class="nav">${credit()}<button id="nav-back" type="button">← Back</button><button id="nav-next" type="button">Next →</button><button id="nav-help" type="button">?</button></div>`;
  function bindNav() {
    document.getElementById("nav-back").onclick = () => go(idx - 1);
    document.getElementById("nav-next").onclick = () => go(idx + 1);
    document.getElementById("nav-help").onclick = toggleHelp;
  }
  function toggleHelp() {
    const h = document.getElementById("help");
    if (h) { h.remove(); return; }
    const d = document.createElement("div");
    d.id = "help";
    d.innerHTML = `<div class="box"><div><kbd>→</kbd><kbd>Space</kbd> next &nbsp; <kbd>←</kbd> back &nbsp; (a clicker works too)</div>
      <div><kbd>1</kbd>–<kbd>${Math.min(9, N)}</kbd> jump to a stage</div><div><kbd>B</kbd> Before · <kbd>O</kbd> Opportunities · <kbd>A</kbd> After · <kbd>F</kbd> Finale · <kbd>I</kbd> Intelligence · <kbd>C</kbd> Charter</div>
      <div><kbd>P</kbd> replay the device · click the device to take over by hand</div><div><kbd>R</kbd> reset · <kbd>M</kbd> sound ${muted ? "off" : "on"} · <kbd>?</kbd> close</div></div>`;
    d.onclick = () => d.remove();
    stage.appendChild(d);
  }
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, f = frames[idx];
    if (k === "Enter" && e.target.closest && e.target.closest("a")) return;   // let a focused link open
    if (["ArrowRight", " ", "PageDown", "Enter"].includes(k)) { e.preventDefault(); go(idx + 1); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); go(idx - 1); }
    else if (/^[1-9]$/.test(k)) { const st = +k - 1; if (st < N && (f.view === "before" || f.view === "after")) go(firstOf(f.view, st)); }
    else if (k === "b" || k === "B") go(firstOf("before"));
    else if (k === "o" || k === "O") go(firstOf("opps"));
    else if (k === "a" || k === "A") go(firstOf("after"), { intro: f.view === "opps" });
    else if (k === "f" || k === "F") go(firstOf("finale"));
    else if ((k === "i" || k === "I") && firstOf("intel") !== -1) go(firstOf("intel"));
    else if ((k === "c" || k === "C") && firstOf("charter") !== -1) go(firstOf("charter"));
    else if (k === "r" || k === "R") { idx = 0; mockStates = {}; stage.innerHTML = ""; render(false); }
    else if (k === "m" || k === "M") { muted = !muted; updateAlarm(); }
    else if (k === "p" || k === "P") { const ph = stage.querySelector(".device"); if (ph) replay(ph); }
    else if (k === "?" || k === "/") toggleHelp();
  });

  render(false);
})();
