// The persona cartoon and the scene behind them. Configured from journey.js:
//   persona.look = { skin, hair, hairStyle, beard, glasses, outfit, top, tie, afterItem }
//   scene = "kitchen" | "desk" | "street" | "room"
// window.Persona.figure(face, { after, prop }) → SVG string
// window.Persona.scene(name, after, opts) → { back, front } SVG strings
(function () {
  const D = window.JOURNEY;
  const L = Object.assign({
    skin: "#c68a62", hair: "#2b1d16", hairStyle: "short",   // short | long | bun | curly | bald
    beard: false,                                            // false or a colour, e.g. "#4b3325"
    glasses: false,
    outfit: "tee",                                           // tee | hoodie | suit
    top: "#3d6fb6", tie: "#2a2d3a",
    afterItem: null                                          // apron | lanyard | none (default: apron in a kitchen, else lanyard)
  }, (D.persona && D.persona.look) || {});
  const ACCENT = (D.theme && D.theme.accent) || "#e8743b";
  const shade = (hex, k) => {   // darken (k<0) or lighten (k>0) a hex colour
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)));
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  };
  const SKIN = L.skin, SKIN_D = shade(L.skin, -0.15), HAIR = L.hair, INK = "#241914", TOP = L.top, TOP_D = shade(L.top, -0.12);
  const LIP = "#5a2a22";

  const EYES = {
    dot: `<g class="blink"><ellipse cx="98" cy="108" rx="5.5" ry="7" fill="${INK}"/><ellipse cx="142" cy="108" rx="5.5" ry="7" fill="${INK}"/><circle cx="100" cy="105" r="2" fill="#fff"/><circle cx="144" cy="105" r="2" fill="#fff"/></g>`,
    shine: `<g class="blink"><ellipse cx="98" cy="107" rx="7" ry="8.5" fill="${INK}"/><ellipse cx="142" cy="107" rx="7" ry="8.5" fill="${INK}"/><circle cx="100.5" cy="103.5" r="2.8" fill="#fff"/><circle cx="144.5" cy="103.5" r="2.8" fill="#fff"/></g>`,
    wide: `<g class="blink"><ellipse cx="98" cy="107" rx="9" ry="10" fill="#fff" stroke="${INK}" stroke-width="2.2"/><ellipse cx="142" cy="107" rx="9" ry="10" fill="#fff" stroke="${INK}" stroke-width="2.2"/><circle class="dart" cx="98" cy="109" r="4" fill="${INK}"/><circle class="dart" cx="142" cy="109" r="4" fill="${INK}"/></g>`,
    squint: `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M90,102 L104,108 L90,114"/><path d="M150,102 L136,108 L150,114"/></g>`,
    narrow: `<g><ellipse cx="98" cy="110" rx="6" ry="4" fill="${INK}"/><ellipse cx="142" cy="110" rx="6" ry="4" fill="${INK}"/></g>`,
    closed: `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"><path d="M90,106 Q98,114 106,106"/><path d="M134,106 Q142,114 150,106"/></g>`,
    arc: `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"><path d="M90,111 Q98,100 106,111"/><path d="M134,111 Q142,100 150,111"/></g>`,
    side: `<g class="blink"><ellipse cx="98" cy="108" rx="7" ry="8" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="142" cy="108" rx="7" ry="8" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="102" cy="106" r="3.8" fill="${INK}"/><circle cx="146" cy="106" r="3.8" fill="${INK}"/></g>`,
    dizzy: `<g fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"><path d="M92,102 L104,114 M104,102 L92,114"/><path d="M136,102 L148,114 M148,102 L136,114"/></g>`
  };
  const BROWS = {
    flat: "M86,88 L108,88 M132,88 L154,88", raised: "M86,85 Q97,77 108,83 M132,83 Q143,77 154,85",
    worried: "M86,90 L108,81 M132,81 L154,90", angry: "M86,82 L108,92 M132,92 L154,82",
    soft: "M86,89 Q97,84 108,88 M132,88 Q143,84 154,89", quizzical: "M86,84 Q97,74 108,82 M132,91 L154,88"
  };
  const MOUTH = {
    smile: `<path d="M104,136 Q120,152 136,136 Q120,141 104,136 Z" fill="#fff" stroke="${LIP}" stroke-width="2.5" stroke-linejoin="round"/>`,
    open: `<path d="M101,134 Q120,164 139,134 Z" fill="#6b2420" stroke="${LIP}" stroke-width="2"/><path d="M104,135 Q120,140 136,135 L134,140 Q120,144 106,140 Z" fill="#fff"/><path d="M110,152 Q120,158 130,152 Q120,148 110,152 Z" fill="#e8767a"/>`,
    frown: `<path d="M106,148 Q120,136 134,148" fill="none" stroke="${LIP}" stroke-width="4.5" stroke-linecap="round"/>`,
    wavy: `<path d="M102,143 q4.5,-5 9,0 t9,0 t9,0 t9,0" fill="none" stroke="${LIP}" stroke-width="4" stroke-linecap="round"/>`,
    wobble: `<ellipse cx="120" cy="144" rx="7" ry="8.5" fill="#6b2420" stroke="${LIP}" stroke-width="2"/>`,
    squiggle: `<path d="M106,145 q4,-5 8,0 t8,0 t8,0" fill="none" stroke="${LIP}" stroke-width="4" stroke-linecap="round"/>`,
    smirk: `<path d="M106,142 Q124,150 137,134" fill="none" stroke="${LIP}" stroke-width="4.5" stroke-linecap="round"/>`
  };
  const FX = {
    stress: `<g class="fx-stress" stroke="${INK}" stroke-width="4" stroke-linecap="round"><path d="M44,58 L30,44"/><path d="M64,34 L58,18"/><path d="M196,58 L210,44"/><path d="M176,34 L182,18"/></g>`,
    steam: `<g class="fx-steam" fill="#c9cfd3"><circle cx="64" cy="32" r="11"/><circle cx="50" cy="20" r="7"/><circle cx="176" cy="28" r="12"/><circle cx="192" cy="16" r="7"/></g>`,
    sparkle: `<g class="fx-sparkle" fill="#f2b53b"><path d="M198,46 l5,12 l12,5 l-12,5 l-5,12 l-5,-12 l-12,-5 l12,-5 z"/><path d="M38,64 l3,7 l7,3 l-7,3 l-3,7 l-3,-7 l-7,-3 l7,-3 z"/></g>`,
    sweat: `<g class="fx-sweat"><path d="M172,64 Q182,82 172,90 Q162,82 172,64 Z" fill="#7cc0ef" stroke="#4a9fd6" stroke-width="2"/></g>`,
    puff: `<g class="fx-puff" fill="#dfe8ee"><circle cx="160" cy="146" r="7"/><circle cx="173" cy="140" r="9"/><circle cx="186" cy="146" r="7"/></g>`,
    confetti: `<g class="fx-confetti">${[[ACCENT, 30, 0], ["#2f7d4f", 70, 0.3], ["#f2b53b", 120, 0.6], ["#3d6fb6", 170, 0.15], ["#e8767a", 210, 0.45], ["#2f7d4f", 150, 0.8], [ACCENT, 95, 1.0]]
      .map(([c, x, d]) => `<rect x="${x}" y="-14" width="8" height="12" rx="2" fill="${c}" style="animation-delay:${d}s"/>`).join("")}</g>`,
    qmarks: `<g class="fx-q" font-family="sans-serif" font-weight="900" fill="${ACCENT}"><text x="190" y="56" font-size="40">?</text><text x="28" y="76" font-size="30">?</text><text x="206" y="96" font-size="22">?</text></g>`,
    rain: `<g class="fx-rain" fill="#7cc0ef"><path d="M60,10 q4,8 0,12 q-4,-4 0,-12z"/><path d="M120,0 q4,8 0,12 q-4,-4 0,-12z"/><path d="M180,12 q4,8 0,12 q-4,-4 0,-12z"/></g>`,
    soot: `<g fill="#2b2b2b" opacity=".55"><ellipse cx="80" cy="128" rx="10" ry="6"/><ellipse cx="160" cy="124" rx="8" ry="5"/><ellipse cx="134" cy="66" rx="12" ry="5"/></g>`,
    smoke: `<g class="fx-smoke" fill="#5b5f63"><circle cx="70" cy="30" r="13"/><circle cx="120" cy="10" r="16"/><circle cx="172" cy="28" r="14"/><circle cx="96" cy="-4" r="10"/></g>`
  };
  // Faces you can use in journey.js (feeling.face)
  const FACES = {
    neutral: { eyes: "dot", brows: "flat", mouth: "smile" },
    overwhelmed: { eyes: "squint", brows: "worried", mouth: "wavy", fx: ["stress"] },
    frustrated: { eyes: "narrow", brows: "angry", mouth: "frown", fx: ["steam"], blush: "#c9564a" },
    confused: { eyes: "side", brows: "quizzical", mouth: "squiggle", fx: ["qmarks"] },
    hopeful: { eyes: "shine", brows: "raised", mouth: "smile", fx: ["sparkle"] },
    anxious: { eyes: "wide", brows: "worried", mouth: "wobble", fx: ["sweat"] },
    sad: { eyes: "closed", brows: "worried", mouth: "frown", fx: ["rain"] },
    relieved: { eyes: "closed", brows: "soft", mouth: "smile", fx: ["puff"] },
    happy: { eyes: "arc", brows: "raised", mouth: "open", blush: "#d9776a" },
    cool: { eyes: "dot", brows: "flat", mouth: "smirk", shades: true },
    celebrate: { eyes: "arc", brows: "raised", mouth: "open", fx: ["confetti"], blush: "#d9776a" },
    defeated: { eyes: "dizzy", brows: "worried", mouth: "wobble", fx: ["stress"] },
    burnt: { eyes: "dizzy", brows: "worried", mouth: "wobble", fx: ["soot", "smoke"], fog: true }
  };

  function body(after) {
    const item = L.afterItem || (D.scene === "kitchen" ? "apron" : "lanyard");
    let s = `<path d="M38,300 L38,222 Q38,172 96,166 L144,166 Q202,172 202,222 L202,300 Z" fill="${TOP}"/>`;
    s += `<rect x="106" y="146" width="28" height="26" rx="9" fill="${SKIN_D}"/>`;
    if (L.outfit === "suit") {
      s += `<path d="M97,166 L120,214 L143,166 Z" fill="#fff"/>`;
      if (L.tie) s += `<path d="M112,170 L128,170 L124,180 L116,180 Z" fill="${L.tie}"/><path d="M116,180 L124,180 L130,240 L120,252 L110,240 Z" fill="${L.tie}"/>`;
      s += `<path d="M96,166 L120,214 L104,236 L82,180 Z" fill="${TOP_D}"/><path d="M144,166 L120,214 L136,236 L158,180 Z" fill="${TOP_D}"/>`;
    } else if (L.outfit === "hoodie") {
      s += `<path d="M86,170 Q120,198 154,170 Q150,186 120,192 Q90,186 86,170 Z" fill="${TOP_D}"/>`;
      s += `<path d="M110,190 L108,224 M130,190 L132,224" stroke="#f3f3f3" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M84,250 L156,250 L150,290 L90,290 Z" fill="${TOP_D}" opacity=".6"/>`;
    } else {
      s += `<path d="M100,166 Q120,184 140,166" fill="none" stroke="${TOP_D}" stroke-width="6" stroke-linecap="round"/>`;
    }
    if (after && item === "apron") {
      s += `<path d="M90,206 L106,170 M150,206 L134,170" stroke="${ACCENT}" stroke-width="6" stroke-linecap="round"/>`;
      s += `<path d="M84,206 L156,206 L166,300 L74,300 Z" fill="${ACCENT}"/><rect x="102" y="236" width="36" height="20" rx="5" fill="${shade(ACCENT, -0.15)}"/>`;
    } else if (after && item === "lanyard") {
      s += `<path d="M100,168 L114,228 M140,168 L126,228" stroke="${ACCENT}" stroke-width="5" stroke-linecap="round"/>`;
      s += `<rect x="104" y="226" width="32" height="40" rx="5" fill="#fff" stroke="${ACCENT}" stroke-width="3"/><rect x="110" y="234" width="20" height="5" rx="2" fill="${ACCENT}"/>`;
    }
    return s;
  }

  function arms(prop) {
    let s = `<path d="M50,212 Q28,252 60,266" fill="none" stroke="${TOP}" stroke-width="26" stroke-linecap="round"/><circle cx="64" cy="265" r="13" fill="${SKIN}"/>`;
    if (prop === "spatula") s += `<g class="fx-stir"><rect x="176" y="176" width="7" height="80" rx="3" fill="#6b4a2e"/><rect x="167" y="160" width="25" height="30" rx="6" fill="#9aa3a8"/></g>`;
    else if (prop === "phone") s += `<rect x="158" y="214" width="30" height="50" rx="6" fill="#1f2326"/><rect x="161" y="218" width="24" height="40" rx="3" fill="#cfe0ea"/>`;
    else if (prop === "cup") s += `<rect x="160" y="222" width="30" height="36" rx="5" fill="#fff" stroke="#c8ccc9" stroke-width="3"/><path d="M190,230 Q202,236 190,248" fill="none" stroke="#c8ccc9" stroke-width="4"/>`;
    else if (prop === "flag") s += `<g class="fx-wave"><rect x="178" y="150" width="4" height="100" fill="#6b4a2e"/><path d="M182,152 L222,162 L182,174 Z" fill="${ACCENT}"/></g>`;
    s += `<path d="M190,212 Q214,250 182,262" fill="none" stroke="${TOP}" stroke-width="26" stroke-linecap="round"/><circle cx="178" cy="259" r="13" fill="${SKIN}"/>`;
    return s;
  }

  function hairBack() {
    // drawn behind the body, so the shoulders sit in front of it
    if (L.hairStyle === "long") return `<path d="M56,100 C50,140 50,176 60,200 L86,192 C78,170 76,140 80,110 Z M184,100 C190,140 190,176 180,200 L154,192 C162,170 164,140 160,110 Z" fill="${HAIR}"/>`;
    return "";
  }
  function hairTop() {
    const cap = `<path d="M58,100 C56,50 90,36 120,36 C150,36 184,50 182,100 C178,80 170,68 160,62 C142,54 98,54 80,62 C70,68 62,80 58,100 Z" fill="${HAIR}"/>`;
    if (L.hairStyle === "bald") return `<path d="M70,62 Q120,40 170,62" fill="none" stroke="${shade(SKIN, 0.18)}" stroke-width="6" stroke-linecap="round"/>`;
    if (L.hairStyle === "bun") return cap + `<circle cx="120" cy="30" r="22" fill="${HAIR}"/>`;
    if (L.hairStyle === "curly") return [[66, 76, 16], [80, 56, 18], [102, 44, 18], [126, 42, 18], [150, 48, 18], [170, 64, 17], [178, 86, 13], [60, 96, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HAIR}"/>`).join("");
    if (L.hairStyle === "long") return `<path d="M58,104 C54,48 92,34 120,34 C148,34 186,48 182,104 C176,78 160,62 120,60 C86,60 66,76 58,104 Z" fill="${HAIR}"/>`;
    return cap;
  }
  function glasses(f) {
    if (!L.glasses && !f.shades) return "";
    const lens = f.shades ? "#111" : f.fog ? "rgba(205,208,210,.85)" : "rgba(255,255,255,.14)";
    let s = `<g fill="${lens}" stroke="#1d1d1d" stroke-width="3.5"><rect x="81" y="95" width="34" height="27" rx="10"/><rect x="125" y="95" width="34" height="27" rx="10"/></g>
      <path d="M115,105 Q120,100 125,105 M81,104 L63,101 M159,104 L177,101" fill="none" stroke="#1d1d1d" stroke-width="3.5" stroke-linecap="round"/>`;
    if (f.shades) s += `<path d="M87,100 L97,100 M131,100 L141,100" stroke="#fff" stroke-width="2.5" opacity=".5" stroke-linecap="round"/>`;
    return s;
  }
  function head(f) {
    let s = hairBack();
    s += `<circle cx="57" cy="110" r="12" fill="${SKIN}"/><circle cx="183" cy="110" r="12" fill="${SKIN}"/>`;
    s += `<ellipse cx="120" cy="106" rx="63" ry="66" fill="${SKIN}"/>`;
    s += hairTop();
    if (L.beard) {
      s += `<path d="M58,106 C56,152 86,184 120,186 C154,184 184,152 182,106 C180,128 172,142 158,148 C150,162 136,166 120,166 C104,166 90,162 82,148 C68,142 60,128 58,106 Z" fill="${L.beard}"/>`;
      s += `<path d="M100,129 Q110,122 120,126 Q130,122 140,129 Q130,132 120,130 Q110,132 100,129 Z" fill="${L.beard}"/>`;
    }
    if (L.cap) s += `<path d="M58,90 C56,44 184,44 182,90 Z" fill="${L.cap}"/><path d="M58,88 L182,88 Q214,90 214,100 L182,98 L58,96 Z" fill="${shade(L.cap, -0.25)}"/>${L.capLetter ? `<text x="120" y="78" font-size="26" font-weight="900" fill="${L.capLetterColor || "#fff"}" text-anchor="middle" font-family="sans-serif">${L.capLetter}</text>` : ""}`;
    if (f.blush) s += `<ellipse cx="80" cy="124" rx="10" ry="6" fill="${f.blush}" opacity=".45"/><ellipse cx="160" cy="124" rx="10" ry="6" fill="${f.blush}" opacity=".45"/>`;
    s += EYES[f.eyes] + glasses(f);
    s += `<path d="${BROWS[f.brows]}" fill="none" stroke="${HAIR}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M114,112 Q120,122 126,112" fill="none" stroke="${SKIN_D}" stroke-width="3" stroke-linecap="round"/>`;
    s += MOUTH[f.mouth];
    return s;
  }

  function figure(face, opts = {}) {
    const name = FACES[face] ? face : "neutral";
    const f = FACES[name];
    const fx = (f.fx || []).map((k) => FX[k]).join("");
    const who = (D.persona && D.persona.name) || "The persona";
    return `<svg class="fig expr-${name}" viewBox="0 -30 240 330" width="264" height="363" aria-label="${who} looks ${name}">
      <g class="fig-body">${body(opts.after)}${arms(opts.prop || "phone")}</g><g class="fig-head">${head(f)}${fx}</g></svg>`;
  }

  // ---------- Scenes: grey and flat in Before, warm in After ----------
  function scene(name, after) {
    const c = after
      ? { wall: "#fdf1e6", a: shade(ACCENT, 0.55), b: "#d9e7c4", c: "#f6e3a1", line: shade(ACCENT, -0.1), green: "#2f7d4f", top: "#d9a877", front: "#c48b57", sky: "#ffe6cf" }
      : { wall: "#eceeec", a: "#d6d9d8", b: "#d6d9d8", c: "#d6d9d8", line: "#9aa1a0", green: "#a9afad", top: "#bfc4c2", front: "#a9afad", sky: "#e4e7e6" };
    let back = "", props = "";
    if (name === "stadium") {
      const seatC = after ? ["#fd5a1e", "#27251f", "#f4f1ea", "#fd5a1e", "#f2b53b"] : ["#b9bebc", "#8f9593", "#d6d9d8"];
      back = `<rect width="980" height="400" fill="${after ? "#ffd9b8" : "#cfd4d6"}"/>
        <rect x="0" y="40" width="980" height="200" fill="${after ? "#7d5a4a" : "#9aa1a0"}"/>
        ${[60, 100, 140, 180, 220].map((y, r) => Array.from({ length: 34 }, (_, i) => `<circle cx="${14 + i * 29 + (r % 2) * 14}" cy="${y}" r="9" fill="${seatC[(i * 7 + r * 3) % seatC.length]}"/>`).join("")).join("")}
        <rect x="0" y="240" width="980" height="60" fill="${after ? "#4f9a5a" : "#a9b3ab"}"/><path d="M0,270 L980,270" stroke="#fff" stroke-width="3" opacity=".6"/>
        <rect x="70" y="0" width="10" height="60" fill="${c.line}"/><rect x="40" y="0" width="70" height="22" rx="4" fill="${after ? "#fff6c9" : "#e4e7e6"}"/>
        <rect x="900" y="0" width="10" height="60" fill="${c.line}"/><rect x="870" y="0" width="70" height="22" rx="4" fill="${after ? "#fff6c9" : "#e4e7e6"}"/>`;
      props = `<rect x="560" y="268" width="36" height="34" rx="5" fill="#fff" stroke="#c8ccc9" stroke-width="3"/><path d="M566,276 L590,276" stroke="${after ? ACCENT : "#bbb"}" stroke-width="4"/>`;
    } else if (name === "street") {
      back = `<rect width="980" height="400" fill="${c.sky}"/>
        <g fill="${after ? "#f4d3b5" : "#cfd3d2"}"><rect x="40" y="90" width="150" height="230"/><rect x="210" y="40" width="120" height="280"/><rect x="700" y="70" width="170" height="250"/></g>
        <g fill="${after ? "#fff6e8" : "#e9ecea"}">${[60, 100, 140].map((x) => [120, 170, 220].map((y) => `<rect x="${x}" y="${y}" width="22" height="26"/>`).join("")).join("")}${[724, 770, 816].map((x) => [100, 150, 200].map((y) => `<rect x="${x}" y="${y}" width="24" height="28"/>`).join("")).join("")}</g>
        <rect x="560" y="120" width="8" height="190" fill="${c.line}"/><rect x="530" y="96" width="68" height="44" rx="8" fill="${after ? ACCENT : "#9aa1a0"}"/><text x="564" y="126" font-size="22" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">BUS</text>`;
      props = `<rect x="600" y="262" width="150" height="12" rx="4" fill="${c.line}"/><rect x="610" y="274" width="8" height="28" fill="${c.line}"/><rect x="732" y="274" width="8" height="28" fill="${c.line}"/>`;
    } else if (name === "desk") {
      back = `<rect width="980" height="400" fill="${c.wall}"/>
        <rect x="610" y="50" width="220" height="150" rx="8" fill="${after ? "#cfe6f5" : "#dfe3e2"}" stroke="${c.line}" stroke-width="6"/><path d="M720,50 L720,200 M610,125 L830,125" stroke="${c.line}" stroke-width="5"/>
        <rect x="380" y="150" width="180" height="9" rx="3" fill="${c.line}"/><rect x="392" y="112" width="18" height="38" fill="${c.a}"/><rect x="414" y="104" width="22" height="46" fill="${c.b}"/><rect x="440" y="118" width="16" height="32" fill="${c.c}"/><rect x="462" y="108" width="20" height="42" fill="${c.a}"/>`;
      props = `<rect x="560" y="196" width="190" height="104" rx="10" fill="#2e3437"/><rect x="570" y="206" width="170" height="80" rx="4" fill="${after ? shade(ACCENT, 0.7) : "#cfd3d2"}"/><rect x="636" y="292" width="40" height="10" fill="#2e3437"/>
        <rect x="790" y="262" width="34" height="40" rx="7" fill="#fff" stroke="#c8ccc9" stroke-width="3"/>`;
    } else if (name === "room") {
      back = `<rect width="980" height="400" fill="${c.wall}"/>
        <rect x="640" y="60" width="160" height="110" rx="6" fill="${c.a}" stroke="${c.line}" stroke-width="6"/><path d="M660,150 L700,105 L730,135 L755,115 L785,150 Z" fill="${c.green}" opacity=".7"/>
        <rect x="420" y="190" width="420" height="110" rx="30" fill="${after ? shade(ACCENT, 0.45) : "#c9cecc"}"/><rect x="440" y="150" width="380" height="70" rx="26" fill="${after ? shade(ACCENT, 0.3) : "#bfc4c2"}"/>
        <rect x="880" y="200" width="40" height="100" rx="6" fill="${c.line}"/><circle cx="900" cy="180" r="34" fill="${c.green}"/>`;
    } else {   // kitchen
      back = `<rect width="980" height="400" fill="${c.wall}"/>
        <rect x="600" y="214" width="300" height="9" rx="3" fill="${c.line}"/>
        <rect x="626" y="176" width="34" height="38" rx="7" fill="${c.a}"/><rect x="622" y="170" width="42" height="10" rx="4" fill="${c.line}"/>
        <rect x="684" y="166" width="40" height="48" rx="8" fill="${c.b}"/><rect x="680" y="160" width="48" height="10" rx="4" fill="${c.green}"/>
        <rect x="748" y="182" width="30" height="32" rx="6" fill="${c.c}"/><rect x="745" y="176" width="36" height="9" rx="4" fill="${c.line}"/>
        <path d="M820,214 L820,150 M806,214 L834,150 M834,214 L806,150" stroke="${c.green}" stroke-width="5" stroke-linecap="round"/>`;
      props = `<rect x="560" y="258" width="40" height="44" rx="8" fill="#fff" stroke="#c8ccc9" stroke-width="3"/><path d="M600,268 Q618,272 600,290" fill="none" stroke="#c8ccc9" stroke-width="5"/>`;
    }
    const ground = name === "street"
      ? `<rect x="0" y="300" width="980" height="16" fill="${after ? "#cdb59b" : "#b6bbb9"}"/><rect x="0" y="316" width="980" height="84" fill="${after ? "#8e8378" : "#8f9593"}"/><path d="M60,360 L180,360 M300,360 L420,360 M540,360 L660,360 M780,360 L900,360" stroke="#f3efe6" stroke-width="6" opacity=".7"/>`
      : `<rect x="0" y="300" width="980" height="16" fill="${c.top}"/><rect x="0" y="316" width="980" height="84" fill="${c.front}"/><path d="M180,330 L180,392 M490,330 L490,392 M800,330 L800,392" stroke="${c.top}" stroke-width="4" opacity=".6"/>`;
    return {
      back: `<svg viewBox="0 0 980 400" preserveAspectRatio="none" class="k-back">${back}</svg>`,
      front: `<svg viewBox="0 0 980 400" preserveAspectRatio="none" class="k-front">${props}${ground}</svg>`
    };
  }

  window.Persona = { figure, scene, faces: Object.keys(FACES) };
})();
