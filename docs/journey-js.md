# journey.js reference

Everything the three views show comes from this one file. Walk uses the stages and screens; Glance and Act add the evidence fields at the end of this page.


### Top level

| Key | Example | Notes |
|---|---|---|
| `title`, `lede`, `bubble` | `"Will Maya make her 9:00?"` | Title slide; `bubble` is the persona's thought |
| `eyebrow`, `facts` | `[{label, value}]` | Optional extras on the title slide |
| `persona.name` | `"Maya"` | Used in "What is Maya feeling?" and similar lines |
| `persona.look` | see below | The cartoon |
| `scene` | `kitchen` · `desk` · `street` · `room` · `stadium` | Grey in Before, warm in After. A stage can set its own `scene` |
| `device` | `phone` · `browser` | `browser` gives a desktop frame with a URL bar and a 4-column card grid |
| `beforeApp`, `brand`, `brandLine` | `"TransitNow"`, `"Hop"` | The badge in the top right, the curve legend and the rescue beat |
| `theme` | `{ accent: "#2f6fdf", accentSoft: "#e2ecfc", beforeAccent }` | One accent colour drives the whole After look. Set `beforeAccent` when the Before is the same real app (for example, redesigning Google Maps), so its buttons keep the brand colour instead of grey |
| `pattern` | `{ eyebrow, title, points: [...] }` | Optional. Leave it out to skip that slide |
| `help`, `helpFace` | `"Maya needs help…"`, `"defeated"` | The line before the rescue |
| `finale`, `lesson` | `"Same Maya…"`, `{ headline, subline }` | `lesson` is optional |
| `labels` | `{ pain: "Pain points", fix: "Fix applied", … }` | Rename any on-screen label (useful for other languages) |
| `emotionChoices` | `[{emoji, label}] ×8` | The faces in the feeling quiz |
| `autoplaySpeed` | `1` | Use `1.5` for slower and `0.7` for faster |

**`persona.look`:**
- `skin`, `hair`: colours
- `hairStyle`: `short | long | bun | curly | bald`
- `beard`: `false` or a colour
- `glasses`: `true` or `false`
- `outfit`: `tee | hoodie | suit`
- `top`, `tie`: colours
- `afterItem`: `apron | lanyard | none`
- `cap`, `capLetter`, `capLetterColor`: a baseball cap, for example `"#27251f"`, `"SF"`, `"#fd5a1e"`

To draw a real person, match their hair, skin, beard and glasses, and ask them first.

### Per stage

```js
{
  title: "Plan the route", tab: "Plan", goal: "Wants the fastest way to class", clock: "8:20",
  opportunity: "Show arrival time on every route",          // goes in the middle table
  before: {
    doing: ["line 1", "line 2"],                            // 1–3 lines, one click each
    thinking: "a quote",
    feeling: { label: "Overwhelmed", score: -1, emoji: "😩", face: "overwhelmed" },
    askFeeling: true,                                       // optional quiz before the reveal
    pain: ["headline pain", "detail", "detail"],            // the first one also appears in the middle table and on the Fix card
    startFace: "anxious", alarm: true,                      // optional: worried from the start · beeps for 5 s
    start: "search", screens: { search: [...blocks] },
    play: { doing2: [...steps], thinking: [...steps] }      // keys are click names
  },
  after: {
    doing: "one line",                                      // or a list; shown all at once
    thinking: "…", feeling: { … score: 2 … },
    fix: ["what changed", "what changed"],
    yay: true, propOnFeel: "flag",                          // optional: fanfare · prop on the last click
    start: "search", screens: { … }, play: { fix: [...], feel: [...] }
  }
}
```

Faces you can use: `neutral overwhelmed frustrated confused hopeful anxious sad relieved happy cool celebrate defeated burnt`.

Props: `phone` (the default), `cup`, `spatula`, `flag`, `none`.

---

## Closing slides for PMs and leaders: intelligence + charter

The map is for you and the UX team. These two slides are for the people who own the metrics. They appear after the finale, and only when you add their data.

**Journey intelligence: "Fix these 3 first"** (key **I**). Add `intel` to any stage:

```js
intel: { metric: "Ticket checkout completion", now: "35%", target: "80%", reach: 0.6,
         evidence: ["65% drop-off on the card form (analytics)", "Median form time: 74 s"], hypothesis: false }
```

- **Score** = `reach` (share of users who hit this stage, 0–1) × **severity** (taken from the Before feeling, −2 = worst) × **metric gap** (|target − now| in points).
- **Missing values** show as **?**, and the card is tagged **Hypothesis**. Never invent a "now" number; write `now: "?"` and an evidence line starting "To collect: …".
- Each card shows: the pain, the evidence, the metric now → target, "If you fix it: [opportunity]", and the score inputs. Stages outside the top 3 appear under "Also on the radar".

**Journey charter: one page for leaders** (key **C**). Add `charter` at the top level:

```js
charter: { owner, metricsOwner, researchLead, status, audience, purpose, scope,
           takeaways: [...], metrics: [{ name, now, target }], note }
```

- **Leave fields empty on purpose:** they show as dashed prompts ("Who answers for the metric?"), which pushes the team to answer them.
- `scope` defaults to the stage names. `metrics` defaults to the stages' `intel` metrics.
- **"Across the journey"** is drawn automatically: pain points, opportunities and fixes per stage.

---

## Screen blocks

A screen is a list of blocks drawn from top to bottom. Add `fix: true` to any block or item to outline it in the accent colour when the Fix card shows. Add `pin: "top"` to keep a block above the scroll, or `pin: true` to stick it to the bottom.

**Text and layout**

| Block | Fields |
|---|---|
| `bar` | `title`, `back` (true shows "‹ Back"), `right`. The app name shows by itself |
| `title` · `heading` · `text` · `small` · `meta` | `text` |
| `photo` | `emoji`, `bg`, `height` |
| `story` | `paras: [...]`, `collapsed`, `teaser`, `open`, `close`. Long blog text, or a collapsed "Read more" |
| `stat` | `text`, `tone: ok\|warn\|bad\|muted`. A sticky strip for the key number |
| `banner` | `text`, `sub`, `tone` |
| `progress` | `label`, `value` (0–1) |

**Things to tap**

| Block | Fields |
|---|---|
| `search` | `placeholder`, `value`. The autoplay `type` step types into it |
| `chips` | `items: [{label, on, filter, fix}]`. A chip with `filter: "x"` hides cards or list items whose `tags` don't include `"x"` |
| `cards` | `items: [{title, sub, emoji, bg, pill, badge, badgeTone, tags, go, toast, open}]`, plus `select` and `hearts` |
| `list` | `items: [{title, sub, emoji, bg, right, badge, badgeTone, button, buttonOn, tags, muted, go}]`, plus `select` and `label` |
| `checklist` | `label`, `items: [{label, value, done}]`. Tap to tick |
| `stepper` | `steps: ["text" \| {text, note}]`, `start`, `label`, `next`, `finish: {label, go}`. Shows "Step 2 of 5", progress bars and Next/Back |
| `timer` | `id`, `label`, `seconds`, `run`, `doneText`. Counts down live and chimes at 0 |
| `input` | `label`, `placeholder`, `value`. Tap it to focus, then `type` fills it |
| `button` | `label`, `go`, `toast`, `open`, `ghost`, `pin` |
| `tabs` | `items: [{label, icon, go, on}]`. The bottom tab bar |

**Maps and navigation** (fits maps, ride-hailing, delivery and travel apps)

| Block | Fields |
|---|---|
| `map` | `height`, `route: [[x,y]…]` (points are 0–100 % of the map box), `traffic: [{from, to, color: "red"\|"orange"}]` (point indexes), `walk` (dotted route), `water: "right"\|"left"\|"top"\|[[x,y]…]`, `parks: [[x,y,w,h]…]`, `roads: [[[x,y]…]]`, `labels: [{at, text}]`, `dot: [x,y]` (you are here), `dest: {at, label}` (red pin), `pins: [{at, label, icon: "P"\|emoji, full}]`, `bubble: {at, text, tone}`. Never name a field `pin` inside a map: `pin` is the layout option |
| `directions` | `from`, `to`, `modes: [{icon, label, on, fix}]`, `when` + `whenFix`, `more: {open: "id"}` (a ⋯ button). Usually `pin: "top"` |
| `navbanner` | `icon`, `text`, `then`. The green turn-by-turn banner. Usually `pin: "top"` |
| `etabar` | `eta`, `detail`, `tone: ok\|warn\|bad`, `exit: false`. The bottom ETA bar. Usually `pin: true` |
| `actions` | `items: [{label, go, toast, open}]`. A row of pill buttons (Start · Steps · Save); the first one is filled |

**Dashboards and web apps** (use with `device: "browser"`)

| Block | Fields |
|---|---|
| `sidenav` | `title`, `items: [{label, icon, on, go, fix}]`. A left menu. The screen becomes menu + content |
| `segtabs` | `items: [{label, on, go}]`, `right`. Underlined tabs (Campaigns · Ads · By device) |
| `kpis` | `items: [{label, value, delta, tone: ok\|bad\|muted, spark: [numbers], fix, empty}]`. A row of metric tiles with tiny trend lines |
| `chart` | `title`, `right`, `kind: "line"\|"bar"`, `labels`, `series: [{label, points, color, dashed}]` (use `null` for gaps), `unit`, `max`, `height`, `note`, `empty` |
| `table` | `columns`, `rows`, `highlight` (row index), `muted: [row indexes]`, `title`, `note`, `style: "sheet"` (spreadsheet look with row numbers) |
| `email` | `subject`, `from`, `time`, `body: [paragraphs]`, `attachment: {name, size, go}` (tap target `#attachment`) |
| `progress` (extra fields) | `valueText`, `tone: warn\|bad`, `marker` (0–1) + `markerLabel`, for "where you should be" pacing |

A page's address bar comes from `url` on the stage, overridden by `url` on `before` or `after`. Give a `bar` its own `brand` to replace the app name.

**Full-screen blocks** (a screen that holds only this block)

| Block | Fields |
|---|---|
| `welcome` | `emoji`, `title`, `text`, `cta`, `go`. An onboarding or splash screen |
| `lock` | `time`, `date`, `tone: warm\|alarm`, `empty`, `notif: {app, title, text, go}`. A lock screen, with or without an alert |
| `done` | `emoji`, `title`, `text`, `cta: {label, go}`. A success screen |

**Overlays** (hidden until opened by `open: "id"` or the autoplay step `["open", "id"]`)

| Block | Fields |
|---|---|
| `popup` | `id`, `emoji`, `title`, `text`, `cta`, `close`. Promos and pop-ups for the Before |
| `ask` | `id`, `text`, `note`. A dark bubble: "🤔 Do I have spinach? The app can't tell you" |
| `away` | `id`, `emoji`, `text`. The phone goes down: "Bus 44 left…" |
| `sheet` | `id`, `title`, `items`, `cta`. A bottom sheet |

**What a tap does.** Any item or button can have:
- `go: "screen"`: move to another screen. "‹ Back" returns.
- `toast: "text"`: show a short message.
- `open: "overlayId"`: show an overlay.
- `close: true`: close the overlay.

---

## Autoplay

`play` maps a click name to a list of steps. The touch dot runs the steps when the presenter reaches that click (going forward only).

| Step | What it does |
|---|---|
| `["tap", "Bus 44"]` | Moves the dot to the first tappable thing whose text contains "Bus 44", then taps it |
| `["tap", "#notif"]` | Taps by id. Built-in ids are `#search`, `#start` (welcome CTA), `#notif` (lock-screen alert), `#next` (stepper) and `#close` (popup). Items take an `id` too |
| `["type", "Mary Gates Hall"]` | Types into the focused input, or into the search bar |
| `["scroll", 300]` · `["scroll", "end"]` · `["scroll", "top"]` | Scrolls the screen with a swipe |
| `["wait", 600]` | Pauses (in ms) |
| `["go", "detail"]` · `["open", "promo"]` · `["close"]` | Changes the screen or an overlay without showing a tap |
| `["reset"]` | Starts the screen over |

**Tips:**
- Keep each script under 6 seconds.
- Put the "aha" tap last.
- A real click on the device stops autoplay and hands control to you.
- P (or ↻ Replay) starts the stage over and plays every script reached so far.

---


## Evidence blocks

| Block | Fields |
|---|---|
| `shot` | `src`, `caption`, `alt`, `go`. A real screenshot as the screen. Best for the Before: real evidence beats a mock-up. Tap it to `go` to the next screen |
| `dm` | `from`, `initial`, `when`, `text`. A message from a teammate, for moments where a second person feels the problem |

## Fields for Glance and Act

All optional. Without them, Glance and Act are worked out from the stages (the worst Before feeling opens first, pain points become findings, fixes become fix sizes).

| Key | Example | Used by |
|---|---|---|
| `theme.look` | `"notebook"` or `"plain"` | Glance, Act. Notebook is paper, ink and one yellow; plain is white with your accent |
| `stage.shots` | `{ before: "img/04-before.jpg", after: "img/04-after.jpg", beforeCaption, afterCaption }` | The Before/After pair. Without images, a text card shows the pains and fixes |
| `trace` | `{ task, method, date }` | Act header. Say plainly if the data is a demo |
| `glance` | `{ hook, sub, open: 4, numbers: [{ value, label }], note }` | Glance. `open` is the stage index to open first (default: the lowest Before feeling) |
| `act` | `{ hook, sub, top3: [...], note }` | Act header and the "fix three things" note |
| `findings` | `[{ stage: 4, title, what, fix: { small, medium, bold }, test, golden: "G7" }]` | Act rows, in the order you rank them. `stage` is 0-based |
| `goldens` | `[{ id: "G7", test, expected, result: "pass" \| "fail" \| "partial", note }]` | Act table. Re-run them after the fix ships |
| `strengths` | `["Shows a preview before writing", …]` | Act. Keeps the fix list fair |
| `links` | `{ walk: "index.html", glance: "glance.html", act: "act.html" }` | The tabs, if you rename the pages |
| `credit` | `false` | All three views. Hides the small "Made with Journey Kit" link in the footer (on by default) |

## Presenting

- **Keys:**
  - → / Space / Enter go forward, and ← goes back. A clicker's next/back keys work too.
  - 1–9 jump to a stage.
  - B, O, A and F jump to Before, Opportunities, After and Finale.
  - P replays, R resets, M mutes and ? shows help.
- **Publishing:** it's a static folder. Put it on any static host (GitHub Pages, Vercel, Netlify), or publish it as a Claude Artifact.
- **Rehearse once with the sound on.** The alarm, chime and fanfare all use WebAudio, so the browser needs one click on the page before it plays sound.

## Limits

- Screens are mock-ups made from blocks, not your real app. For pixel-perfect screens, put a screenshot in a `photo` block or build a custom block in `blocks.js`.
- The scenes are four simple backdrops. A new backdrop is about 15 lines in `persona.js` (`scene()`).
- It's built for a 16:9 projector. It scales to any window but isn't meant for phones.
