// ============================================================
// journey.js: THE ONLY FILE YOU EDIT PER PROJECT.
// Everything on screen comes from here: persona, stages, Before/After, the phone screens and what the
// touch dot does on them. Reload the page to see a change.
//
// This example is a made-up commuter app (Maya, bus, 9:00 class), so you can see every part in use.
// Copy the kit folder, then replace this content with your own journey. Full reference: README.md.
//
// feeling.score: -2 (very negative) … +2 (very positive)
// feeling.face:  neutral, overwhelmed, frustrated, confused, hopeful, anxious, sad, relieved, happy,
//                cool, celebrate, defeated, burnt
// ============================================================
window.JOURNEY = {
  title: "Will Maya make her 9:00?",
  lede: "Maya's UX journey map",
  bubble: "Can I make my 9:00?",          // the persona's thought on the title slide
  persona: {
    name: "Maya",
    // the cartoon: hairStyle short | long | bun | curly | bald · outfit tee | hoodie | suit · beard false or a colour
    look: { skin: "#a86b4a", hair: "#1f1612", hairStyle: "long", glasses: true, outfit: "hoodie", top: "#5b6fb5" }
  },
  scene: "street",          // kitchen | desk | street | room
  device: "phone",          // phone | browser
  beforeApp: "TransitNow",  // the product they use today
  brand: "Hop",             // your redesign
  brandLine: "to the rescue! 🦸",
  theme: { accent: "#2f6fdf", accentSoft: "#e2ecfc" },

  // ---------- The middle and the end ----------
  pattern: { eyebrow: "Four pain points. One friction that keeps repeating:", title: "Repeated friction",
    points: ["No arrival time where she decides", "Old data when she needs live", "Too many taps at the worst moment"] },
  help: "Maya needs help, and her 9:00 class needs saving.",
  finale: "Same Maya, same bus, a very different morning.",
  lesson: { headline: "Map the journey. Fix where it breaks.", subline: "Four small fixes changed the whole morning, not just four screens." },

  // Closing slides for PMs and leaders (optional). Empty charter fields show as prompts on purpose.
  charter: {
    owner: "Priya N. · PM, Trip planning", metricsOwner: "Head of Rider Growth", researchLead: "",
    status: "In discovery", audience: "Students commuting before 9 AM",
    purpose: "Get riders to class on time, not just to the stop",
    takeaways: ["Riders decide on arrival time, but we show departure time", "Paying at the stop costs the bus", "Nothing warns riders before their stop"],
    note: "Demo data: every number here is illustrative."
  },

  // ---------- Short views (glance.html, act.html). All optional. ----------
  // The curve uses before/after feeling scores. Findings are ranked as written.
  trace: { task: "Get from home to a 9:00 class by bus", method: "Demo data: an illustrative journey, not a real study", date: "" },
  glance: {
    hook: "The bus was on time. Maya wasn't.",
    sub: "How Maya felt at each step of her commute, today vs. with the fixes.",
    numbers: [{ value: "4", label: "pain points on one commute" }, { value: "7 min", label: "late to class" }, { value: "1 tap", label: "to pay, with the fix" }]
  },
  act: {
    hook: "Four moments that make riders late, ranked, with a test for each.",
    top3: ["Alert riders before their stop", "Save the pass so paying is one tap", "Show arrival time on every route"]
  },
  findings: [
    { stage: 3, title: "Nothing warns her before her stop",
      what: "She reads on the bus, looks up at 9:07 and has missed her stop. The app knew where she was the whole time.",
      fix: { small: "A \"get off next\" notification one stop early.", medium: "A live trip card on the lock screen with stops left.", bold: "Pace tracking: warn her at 8:40 if she won't make 9:00, with a faster option." },
      test: "Start a trip, lock the phone → an alert arrives one stop before the destination.", golden: "G4" },
    { stage: 2, title: "Paying takes a full card form",
      what: "Every ride asks for card details. The bus pulls away while she types.",
      fix: { small: "Save the card after the first ride.", medium: "A saved pass that pays in one tap.", bold: "Pay on the walk, before the bus arrives." },
      test: "Second ride → pay in one tap without typing.", golden: "G3" },
    { stage: 0, title: "Routes don't show arrival time",
      what: "Every route says when it leaves, not when it arrives, so she opens each one to compare.",
      fix: { small: "Arrival time on every route.", medium: "An \"Arrive by\" filter.", bold: "Routes that make her late drop out." },
      test: "Search a destination → every route shows its arrival time.", golden: "G1" },
    { stage: 1, title: "Timetable, not live",
      what: "The stop shows scheduled times only, and a promo covers the list.",
      fix: { small: "Live position on the stop list.", medium: "A \"Leave by\" time with the walk included.", bold: "" },
      test: "Open a stop → it shows live arrival and a leave-by time.", golden: "G2" }
  ],
  goldens: [
    { id: "G1", test: "Search a destination", expected: "Every route shows arrival time", result: "fail" },
    { id: "G2", test: "Open a stop", expected: "Live arrival, not timetable", result: "fail" },
    { id: "G3", test: "Pay on a second ride", expected: "One tap, no typing", result: "fail" },
    { id: "G4", test: "Ride with the phone locked", expected: "Alert one stop early", result: "fail" },
    { id: "G5", test: "Search with no network", expected: "Shows the last saved routes", result: "pass" }
  ],
  strengths: ["Covers every bus and train in one search", "Clear walking directions between stops"],

  // ---------- Stages: 2 to 7 work; 4–5 is the sweet spot ----------
  stages: [
    {
      title: "Plan the route", tab: "Plan", goal: "Wants the fastest way to class", clock: "8:20",
      opportunity: "Show arrival time on every route",
      intel: { metric: "Trips planned → started", now: "41%", target: "68%", reach: 0.9, evidence: ["9 of 12 riders tap into each route to compare", "3.2 route opens per trip (analytics)"] },
      before: {
        doing: ["Leaves home at 8:20 and opens TransitNow", "Types \"Library Hall\""],
        thinking: "Which of these actually gets me there by 9?",
        feeling: { label: "Overwhelmed", score: -1, emoji: "😩", face: "overwhelmed" },
        askFeeling: true,                      // shows "What is Maya feeling?" before the reveal
        pain: ["Routes look alike, no arrival time", "Each route only says when it leaves", "She taps into every route to compare"],
        start: "welcome",
        screens: {
          welcome: [{ type: "welcome", emoji: "🚌", title: "TransitNow", text: "Every bus and train in your city.", cta: "Plan a trip", go: "search" }],
          search: [
            { type: "bar" },
            { type: "search", placeholder: "Where to?", pin: "top" },
            { type: "list", label: "Routes", items: [
              { title: "Bus 44", sub: "Leaves 8:31 · 2 changes", emoji: "🚌", bg: "#dfe3e8", go: "route" },
              { title: "Bus 49 + Link", sub: "Leaves 8:26", emoji: "🚇", bg: "#dfe3e8", go: "route" },
              { title: "Bus 70", sub: "Leaves 8:38", emoji: "🚌", bg: "#dfe3e8", go: "route" },
              { title: "Walk + Bus 65", sub: "Leaves 8:22", emoji: "🚶", bg: "#dfe3e8", go: "route" }] },
            { type: "tabs", items: [{ label: "Trip", icon: "⌂", on: true }, { label: "Lines", icon: "≡" }, { label: "Tickets", icon: "▦" }] }
          ],
          route: [
            { type: "bar", back: true, title: "Route details" },
            { type: "heading", text: "Bus 49 + Link" },
            { type: "text", text: "Board at Pine St & 3rd. Change at Westlake to the Link light rail toward Northgate. Alight at University Station, then walk." },
            { type: "small", text: "Arrival time: see the timetable" }
          ]
        },
        // What the touch dot does on each click (step name → steps). Steps: README.md → "Autoplay".
        play: {
          doing: [["wait", 400], ["tap", "Plan a trip"], ["wait", 300]],
          doing2: [["tap", "#search"], ["type", "Library Hall"]],
          thinking: [["tap", "Bus 44"], ["wait", 700], ["tap", "Back"], ["tap", "Bus 49"], ["wait", 700], ["tap", "Back"], ["tap", "Bus 70"], ["wait", 600], ["tap", "Back"]]
        }
      },
      after: {
        doing: "Opens Hop and types \"Library Hall\"",
        thinking: "Bus 44, there by 8:52. That one.",
        feeling: { label: "Confident", score: 2, emoji: "😊", face: "happy" },
        fix: ["Arrival time on every route", "An \"Arrive by 9:00\" filter, one tap away", "Routes that make her late drop out"],
        start: "search",
        screens: {
          search: [
            { type: "bar" },
            { type: "search", value: "Library Hall", pin: "top" },
            { type: "chips", pin: "top", items: [{ label: "Arrive by 9:00", filter: "ontime", fix: true }, { label: "Fewest changes", filter: "easy" }] },
            { type: "list", select: true, items: [
              { title: "Bus 44", sub: "Leave 8:24 · 1 change", emoji: "🚌", bg: "#dbe7fb", right: "8:52", rightFix: true, tags: ["ontime", "easy"], toast: "Bus 44 picked ✓" },
              { title: "Bus 49 + Link", sub: "Leave 8:26 · 2 changes", emoji: "🚇", bg: "#dbe7fb", right: "8:57", tags: ["ontime"] },
              { title: "Bus 70", sub: "Leave 8:38 · direct", emoji: "🚌", bg: "#dbe7fb", right: "9:09", tags: ["easy"] },
              { title: "Walk + Bus 65", sub: "Leave 8:22", emoji: "🚶", bg: "#dbe7fb", right: "9:14", tags: [] }] },
            { type: "tabs", items: [{ label: "Trip", icon: "⌂", on: true }, { label: "Lines", icon: "≡" }, { label: "Pass", icon: "▦" }] }
          ]
        },
        play: { fix: [["wait", 700], ["tap", "Arrive by 9:00"], ["wait", 800], ["tap", "Bus 44"]] }
      }
    },
    {
      title: "Check the stop", tab: "Check", goal: "Wants to know when to leave", clock: "8:22",
      opportunity: "A live \"leave by\" time",
      intel: { metric: "Riders who miss their bus", now: "22%", target: "8%", reach: 0.7, evidence: ["\"Bus didn't come\" is the top support complaint", "6 of 12 riders don't trust timetable times"] },
      before: {
        doing: ["Taps Bus 44", "Scrolls to find when it comes"],
        thinking: "Is 8:31 live, or just the timetable?",
        feeling: { label: "Anxious", score: -1, emoji: "😰", face: "anxious" },
        pain: ["Timetable only, no live position", "No \"leave by\" time", "A promo pops up over the stops"],
        start: "detail",
        screens: {
          detail: [
            { type: "bar", title: "Bus 44" },
            { type: "photo", emoji: "🗺️", bg: "#e4e7e6", height: 170 },
            { type: "heading", text: "Bus 44 · toward Ballard" },
            { type: "text", text: "Scheduled departures. Times may vary with traffic." },
            { type: "list", label: "Stops", items: [
              { title: "Pine St & 3rd", right: "8:31" }, { title: "Westlake", right: "8:36" }, { title: "Eastlake", right: "8:44" },
              { title: "University Station", right: "8:50" }, { title: "15th Ave NE", right: "8:53" }] },
            { type: "popup", id: "promo", emoji: "🎟️", title: "Get 20% off monthly passes!", text: "Offer ends Sunday.", cta: { label: "See offers" }, close: "Not now ✕" }
          ]
        },
        play: { thinking: [["wait", 300], ["scroll", 260], ["open", "promo"], ["wait", 1200], ["tap", "Not now"], ["scroll", "end"]] }
      },
      after: {
        doing: "Taps Bus 44: a live \"Leave by 8:24\" sits at the top",
        thinking: "Leave in two minutes. On it.",
        feeling: { label: "Relieved", score: 2, emoji: "😌", face: "relieved" },
        fix: ["Live bus position, not the timetable", "\"Leave by 8:24\" at the top, walk included", "A countdown she can glance at"],
        start: "detail",
        screens: {
          detail: [
            { type: "bar", title: "Bus 44" },
            { type: "stat", text: "Leave by 8:24 · bus is 4 stops away", fix: true },
            { type: "timer", id: "leave", label: "Leave in", seconds: 120, run: true },
            { type: "progress", label: "Bus 44 is on its way", value: 0.6 },
            { type: "list", label: "Live stops", items: [
              { title: "Pine St & 3rd", sub: "Your stop · 4 min walk", right: "8:31", rightFix: true }, { title: "University Station", sub: "Get off here", right: "8:50" }] },
            { type: "button", label: "Start trip", pin: true, toast: "Trip started: we'll guide you" }
          ]
        },
        play: { fix: [["wait", 1200], ["tap", "Start trip"]] }
      }
    },
    {
      title: "Pay the fare", tab: "Pay", goal: "Wants to pay before boarding", clock: "8:31",
      opportunity: "One-tap saved pass",
      intel: { metric: "Ticket checkout completion", now: "35%", target: "80%", reach: 0.6, evidence: ["65% drop-off on the card form (analytics)", "Median form time: 74 s"] },
      before: {
        doing: ["Reaches the stop as the bus pulls in", "Tries to buy a ticket in the app"],
        thinking: "Card details? Now? The bus is right here!",
        feeling: { label: "Frustrated", score: -2, emoji: "😤", face: "frustrated" },
        askFeeling: true,
        pain: ["A full card form every time", "No saved card or pass", "The bus leaves while she types"],
        start: "pay",
        screens: {
          pay: [
            { type: "bar", title: "Buy a ticket" },
            { type: "heading", text: "Adult single · $2.75" },
            { type: "input", label: "Card number", placeholder: "1234 5678 9012 3456" },
            { type: "input", label: "Expiry", placeholder: "MM/YY" },
            { type: "input", label: "Billing ZIP", placeholder: "98105" },
            { type: "button", label: "Pay $2.75", pin: true, open: "left" },
            { type: "away", id: "left", emoji: "🚌💨", text: "Bus 44 left. The next one is in 15 minutes." }
          ]
        },
        play: { thinking: [["tap", "Card number"], ["type", "4242 4242"], ["wait", 300], ["tap", "Expiry"], ["type", "08/2"], ["wait", 400], ["tap", "Pay"]] }
      },
      after: {
        doing: "Taps \"Pay with student pass\" while walking to the stop",
        thinking: "One tap. Already paid.",
        feeling: { label: "Sorted", score: 2, emoji: "😎", face: "cool" },
        fix: ["Her student pass is saved: one tap to pay", "Pays on the walk, before the bus arrives"],
        start: "pay",
        screens: {
          pay: [
            { type: "bar", title: "Pay" },
            { type: "banner", tone: "ok", text: "Student pass", sub: "Saved · covers all buses and Link", fix: true },
            { type: "button", label: "Pay with student pass", go: "paid", fix: true },
            { type: "small", text: "Or pay by card" }
          ],
          paid: [{ type: "done", emoji: "✅", title: "Paid", text: "Show this as you board" }]
        },
        play: { fix: [["wait", 900], ["tap", "Pay with student pass"]] }
      }
    },
    {
      title: "Ride and arrive", tab: "Arrive", goal: "Wants to be in class by 9:00", clock: "9:07",
      opportunity: "Alert her before her stop",
      intel: { metric: "Missed-stop reports", now: "18%", target: "5%", reach: 0.4, evidence: ["4 of 12 riders missed a stop last month"] },
      before: {
        doing: ["Boards the next bus, 15 minutes later", "Reads, then looks up: where are they?"],
        startFace: "anxious",
        thinking: "Was that my stop? It's 9:07…",
        feeling: { label: "Defeated", score: -2, emoji: "😵", face: "defeated" },
        alarm: false,                     // true: beeps for 5 s from the Thinking click (M mutes)
        pain: ["No \"get off next\" alert", "Nothing warned her she'd be late", "She finds out at the classroom door"],
        start: "lock",
        screens: { lock: [{ type: "lock", time: "9:07", date: "Tuesday, November 10", empty: "No notifications", tone: "alarm" }] }
      },
      after: {
        doing: "Reads on Bus 44, then her phone buzzes a stop early",
        thinking: "Off at the right stop, with eight minutes to spare.",
        feeling: { label: "Happy", score: 2, emoji: "🥳", face: "celebrate" },
        propOnFeel: "flag",               // the persona's prop changes on the last click
        yay: true,                        // fanfare on the feeling click
        fix: ["A \"get off next\" alert on the lock screen", "Tracks her pace: on time for 9:00"],
        start: "lock",
        screens: {
          lock: [{ type: "lock", tone: "warm", time: "8:49", date: "Tuesday, November 10",
            notif: { app: "Hop · now", title: "🔔 Your stop is next", text: "Get off at University Station. You'll be in class by 8:52.", go: "arrived", fix: true } }],
          arrived: [{ type: "done", emoji: "🎓", title: "You made it", text: "8:52 ✓ Class at 9:00" }]
        },
        play: { feel: [["wait", 600], ["tap", "#notif"]] }
      }
    }
  ]
};
