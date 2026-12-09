// journey.js: the one file you edit. Walk (index.html), Glance (glance.html) and Act (act.html) all read it.
// Full field list: docs/journey-js.md in the Journey Kit repo. A filled-in example: examples/foodieland/journey.js.
// feeling.score runs from -2 (very negative) to +2 (very positive).
window.JOURNEY = {
  title: "Will Sam finish setup?",          // a question the journey answers
  lede: "Sam's journey with the app",
  bubble: "Can I get this done before lunch?",
  persona: { name: "Sam", look: { skin: "#c99572", hair: "#2a1d16", hairStyle: "short", outfit: "tee", top: "#3b5bdb" } },
  scene: "desk",                             // kitchen | desk | street | room | stadium
  device: "browser",                         // phone | browser
  beforeApp: "The app today",
  brand: "The app, fixed",
  brandLine: "to the rescue!",
  theme: { accent: "#2f6fdf", accentSoft: "#e2ecfc", look: "notebook" },   // look: notebook | plain (Glance and Act)
  help: "Sam needs help.",
  finale: "Same Sam, same task, a different afternoon.",

  // ---------- Evidence for Glance and Act (all optional) ----------
  trace: { task: "What the person tried to do", method: "How you captured it: sessions, date, real or demo data", date: "" },
  glance: { hook: "One line: the finding, not the product.", numbers: [] },
  act: { hook: "", top3: [] },
  findings: [],     // { stage, title, what, fix: { small, medium, bold }, test, golden }. Empty = worked out from the stages.
  goldens: [],      // { id: "G1", test, expected, result: "pass" | "fail" | "partial", note }
  strengths: [],    // what already works, so the fix list stays fair

  stages: [
    {
      title: "Start", tab: "Start", goal: "Wants to get going",
      opportunity: "One clear first step",
      shots: { before: "", after: "" },     // e.g. "img/01-before.jpg". Screenshots make Glance and Act much stronger.
      before: {
        doing: ["Opens the app"],
        thinking: "Where do I even start?",
        feeling: { label: "Confused", score: -1, emoji: "😕", face: "confused" },
        pain: ["No clear first step", "Five buttons look equally important"],
        start: "home",
        screens: { home: [{ type: "bar" }, { type: "heading", text: "Welcome" }, { type: "text", text: "Replace with blocks, or a real screenshot: { type: \"shot\", src: \"img/01.jpg\" }" }] }
      },
      after: {
        doing: "Opens the app and sees one obvious next step",
        thinking: "Oh, that's easy.",
        feeling: { label: "Hopeful", score: 1, emoji: "🙂", face: "hopeful" },
        fix: ["One primary button: Start setup"],
        start: "home",
        screens: { home: [{ type: "bar" }, { type: "heading", text: "Welcome" }, { type: "button", label: "Start setup", fix: true }] }
      }
    },
    {
      title: "Finish", tab: "Finish", goal: "Wants it done",
      opportunity: "Show progress",
      shots: { before: "", after: "" },
      before: {
        doing: ["Fills in the form", "Hits an error at the end"],
        thinking: "Did any of that save?",
        feeling: { label: "Frustrated", score: -2, emoji: "😤", face: "frustrated" },
        pain: ["The error clears the whole form"],
        start: "form",
        screens: { form: [{ type: "bar" }, { type: "banner", tone: "bad", text: "Something went wrong" }] }
      },
      after: {
        doing: "Fills in the form; the one bad field is flagged as she types",
        thinking: "Fixed. Done.",
        feeling: { label: "Relieved", score: 2, emoji: "😌", face: "relieved" },
        fix: ["Inline errors, and nothing is lost"],
        start: "done",
        screens: { done: [{ type: "done", emoji: "✅", title: "All set", text: "Saved" }] }
      }
    }
  ]
};
