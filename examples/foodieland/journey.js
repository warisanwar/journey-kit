// Foodieland: "What's for dinner?" The journey Journey Kit grew out of.
// A scenario, not a recorded study: one person, home at 9:00, wants dinner by 9:30.
// Foodie Recipes (Before) and Foodieland (After) are made-up apps. Full field reference: docs/journey-js.md.
window.JOURNEY = {
  title: "What's for dinner?",
  lede: "Cyril's journey from the fridge to the table",
  bubble: "What's for dinner?",
  facts: [
    { label: "Goal", value: "Dinner on the table in 30 minutes" },
    { label: "Context", value: "Home at 9:00 pm, tired, phone in one hand" },
    { label: "Journey", value: "Search → Check fit → Choose → Cook → Serve" }
  ],
  persona: {
    name: "Cyril",
    look: { skin: "#e0b48f", hair: "#3a2a1f", hairStyle: "short", beard: false, glasses: false, outfit: "tee", top: "#2f6b4f", afterItem: "apron" }
  },
  scene: "kitchen",
  device: "phone",
  beforeApp: "Foodie Recipes",
  brand: "Foodieland",
  brandLine: "to the rescue! 🦸",
  theme: { accent: "#e8590c", accentSoft: "#fde8dc", look: "notebook" },
  pattern: { eyebrow: "Five pain points. One friction that keeps repeating:", title: "Repeated friction",
    points: ["No visibility of time", "Key info buried", "No sense of progress"] },
  help: "Cyril needs help, and his dinner needs saving.",
  helpFace: "defeated",
  finale: "Same Cyril, same 30 minutes, a very different dinner.",
  lesson: { headline: "Map the journey. Fix where it breaks.", subline: "Fixing five pain points didn't just change five screens. It changed his whole evening." },

  // ---------- Glance and Act ----------
  trace: { task: "Get a dinner on the table in 30 minutes after work", method: "A scenario built from research on 49 real recipe, meal-kit and grocery app screens. No recorded sessions; scores are the designer's" },
  glance: {
    hook: "The recipe said 20 minutes. Dinner was 6 minutes late and burnt.",
    sub: "How Cyril felt at each step, in today's recipe app vs. with the fixes. Tap any dot.",
    numbers: [{ value: "49", label: "real app screens checked for patterns" }, { value: "6 min", label: "behind, and nothing warned him" }, { value: "0", label: "apps that warn you you're running late" }]
  },
  act: {
    hook: "Five moments where dinner slips, ranked, with a test for each.",
    top3: ["Warn him when he's falling behind, and offer a way to catch up", "Put time and ingredients above the story", "One step at a time, with timers that keep running"]
  },
  findings: [
    { stage: 4, title: "Nothing warns him he's behind",
      what: "He comes back from the sink at 9:36. The chicken has been on the heat with no timer, and the smoke alarm is the first warning he gets.",
      fix: { small: "A timer alert on the lock screen when a step is done.", medium: "Track his pace: \"6 min behind, take the chicken off now\".", bold: "Offer time-savers when he's late: a shortcut step, or swap the side." },
      test: "Start cook mode, leave the app for 6 minutes → a lock-screen alert names the step that's done.", golden: "G5" },
    { stage: 1, title: "Ingredients buried under a story",
      what: "The ingredient list sits below six paragraphs of backstory and two pop-ups. There's no cooking time at the top.",
      fix: { small: "Time and ingredients at the top.", medium: "\"Ready by 9:30 pm\" in clock time, not just \"20 min\".", bold: "The story folds away until he asks for it." },
      test: "Open any recipe → time and ingredients are on the first screen with no scrolling.", golden: "G2" },
    { stage: 3, title: "Can't tell what to do next",
      what: "Steps are long paragraphs with no times. Nothing says to wash the spinach while the chicken cooks.",
      fix: { small: "One step at a time: \"Step 3 of 5\".", medium: "Named timers that keep running between steps.", bold: "Reorder prep so the waiting steps happen in parallel." },
      test: "In cook mode → each step shows its time, and a running timer stays visible on the next step.", golden: "G4" },
    { stage: 0, title: "Results look alike, no time shown",
      what: "Every result card looks the same. He opens four recipes just to see how long each takes.",
      fix: { small: "Time and difficulty on every card.", medium: "An \"Under 30 min\" filter, one tap away.", bold: "Slow recipes drop out of the list after 8 pm." },
      test: "Search \"quick dinner\" → every card shows its time, and nothing over 30 minutes is on top.", golden: "G1" },
    { stage: 2, title: "No idea what's in the kitchen",
      what: "Saved recipes can't say what he already has, so he walks to the pantry to check by hand.",
      fix: { small: "\"You have 5/5\" on each saved recipe.", medium: "Sort saved recipes by what he can make now.", bold: "" },
      test: "Open saved recipes → each one shows how many ingredients he already has.", golden: "G3" }
  ],
  goldens: [
    { id: "G1", test: "Search \"quick dinner\"", expected: "Time on every result card", result: "fail" },
    { id: "G2", test: "Open a recipe", expected: "Time and ingredients on the first screen", result: "fail" },
    { id: "G3", test: "Open saved recipes", expected: "Shows what he can make with what he has", result: "fail" },
    { id: "G4", test: "Cook a 5-step recipe", expected: "One step at a time, with timers", result: "fail" },
    { id: "G5", test: "Leave the app mid-cook", expected: "An alert when a step is done", result: "fail" },
    { id: "G6", test: "Save a recipe", expected: "Saved with one tap", result: "pass" }
  ],
  strengths: ["Thousands of recipes, so there's always a match", "Saving a recipe takes one tap", "Photos make it easy to recognise a dish"],

  stages: [
    // ---------------- 1 SEARCH ----------------
    {
      title: "Search recipes", tab: "Search", goal: "Wants something quick", clock: "9:02",
      opportunity: "Show time and skill on results",
      shots: { before: "img/01-before.png", after: "img/01-after.png" },
      before: {
        doing: ["Gets home at 9:00, tired, and opens Foodie Recipes", "Searches \"quick dinner\" and scrolls the results"],
        thinking: "Which of these is actually fast?",
        feeling: { label: "Overwhelmed", score: -1, emoji: "😩", face: "overwhelmed" },
        askFeeling: true,
        pain: ["Results look alike, no time shown", "No cooking time on the cards", "He opens each recipe to see how long it takes"],
        start: "welcome",
        screens: {
          welcome: [{ type: "welcome", emoji: "🍳", title: "Foodie Recipes", text: "Thousands of recipes. Find tonight's dinner.", cta: "Get Started", go: "search" }],
          search: [
            { type: "bar" },
            { type: "search", placeholder: "Search recipes", pin: "top" },
            { type: "chips", pin: "top", items: [{ label: "Filters ▾" }] },
            { type: "cards", items: [
              { title: "Beef Lasagna", emoji: "🧀", bg: "#ead2b8", go: "lasagna" },
              { title: "15-Min Tomato Pasta", emoji: "🍝", bg: "#f2c6a8", go: "lasagna" },
              { title: "Lemon Chicken Spinacha", emoji: "🍋", bg: "#f6e3a1", go: "lasagna" },
              { title: "Chicken Stir-Fry", emoji: "🥢", bg: "#f3d1c2", go: "lasagna" }] }
          ],
          lasagna: [
            { type: "bar", back: true, title: "Beef Lasagna" },
            { type: "photo", emoji: "🧀", bg: "#ead2b8", height: 160 },
            { type: "text", text: "My grandmother's lasagna has been in our family for generations…" },
            { type: "small", text: "Prep and cook time: scroll down" }
          ]
        },
        play: {
          doing: [["wait", 400], ["tap", "Get Started"]],
          doing2: [["tap", "#search"], ["type", "quick dinner"], ["wait", 400], ["tap", "Beef Lasagna"], ["wait", 800], ["tap", "Back"]]
        }
      },
      after: {
        doing: "Gets home at 9:00 and searches \"quick dinner\" in Foodieland",
        thinking: "Oh, 20 min, easy. That one.",
        feeling: { label: "Confident", score: 2, emoji: "😊", face: "happy" },
        fix: ["Cooking time and difficulty on every card", "An \"Under 30 min\" filter, one tap away", "Slow recipes drop out of the list"],
        start: "search",
        screens: {
          search: [
            { type: "bar" },
            { type: "search", value: "quick dinner", pin: "top" },
            { type: "chips", pin: "top", items: [{ label: "Under 30 min", filter: "quick", fix: true }, { label: "Easy", filter: "easy" }] },
            { type: "cards", items: [
              { title: "15-Min Tomato Pasta", sub: "⏱ 15 min · Easy", emoji: "🍝", bg: "#f2c6a8", tags: ["quick", "easy"] },
              { title: "Lemon Chicken Spinacha", sub: "⏱ 20 min · Easy", emoji: "🍋", bg: "#f6e3a1", tags: ["quick", "easy"], badge: "Ready 9:30", toast: "Lemon Chicken picked ✓" },
              { title: "Veggie Fried Rice", sub: "⏱ 20 min · Easy", emoji: "🍚", bg: "#d9e7c4", tags: ["quick", "easy"] },
              { title: "Beef Lasagna", sub: "⏱ 1 h 20 min · Medium", emoji: "🧀", bg: "#ead2b8", tags: [] }] }
          ]
        },
        play: { fix: [["wait", 700], ["tap", "Under 30 min"], ["wait", 800], ["tap", "Lemon Chicken"]] }
      }
    },
    // ---------------- 2 CHECK FIT ----------------
    {
      title: "Check fit", tab: "Check fit", goal: "Wants to see the ingredients", clock: "9:05",
      opportunity: "Put ingredients and time first",
      shots: { before: "img/02-before.png", after: "img/02-after.png" },
      before: {
        doing: ["Taps a recipe that looks quick", "Scrolls down to find the time and ingredients"],
        thinking: "Where is the ingredient list?",
        feeling: { label: "Frustrated", score: -2, emoji: "😤", face: "frustrated" },
        pain: ["Ingredients buried under a long story", "Pop-ups get in the way", "No cooking time at the top"],
        start: "detail",
        screens: {
          detail: [
            { type: "bar", back: true, title: "Chicken Stir-Fry" },
            { type: "photo", emoji: "🥢", bg: "#f3d1c2", height: 150 },
            { type: "story", paras: [
              "There's something about the first warm evening of spring that always takes me straight back to my grandmother's kitchen.",
              "She never measured anything. A handful of this, a splash of that. It took me years to get it right.",
              "This version has been through a lot of testing. I've tried it with breasts, with thighs, in the oven, on the grill.",
              "Before we get into it, a quick word about garlic. Fresh garlic really matters here.",
              "Okay, okay, I hear you. Let's get cooking! But first, sign up for my newsletter below…"] },
            { type: "heading", text: "Ingredients" },
            { type: "checklist", items: [{ label: "Chicken thighs", value: "4" }, { label: "Bell pepper", value: "1" }, { label: "Broccoli", value: "1 head" }, { label: "Soy sauce", value: "3 tbsp" }] },
            { type: "popup", id: "news", emoji: "📬", title: "Get a new recipe every day!", text: "Join 2 million home cooks.", cta: { label: "Subscribe" }, close: "No thanks ✕" }
          ]
        },
        play: { doing2: [["wait", 300], ["scroll", 300], ["open", "news"], ["wait", 1100], ["tap", "No thanks"], ["scroll", "end"]] }
      },
      after: {
        doing: "Taps the chicken: time and ingredients are right at the top",
        thinking: "Ready by 9:30, and the ingredients are right there.",
        feeling: { label: "Relieved", score: 2, emoji: "😌", face: "relieved" },
        fix: ["Time and ingredients right at the top", "Shows when dinner will be ready: 9:30 pm", "The story is folded away until he wants it"],
        start: "detail",
        screens: {
          detail: [
            { type: "bar", back: true, title: "Lemon Chicken Spinacha" },
            { type: "stat", text: "Prep 5 · Total 20 · Ready by 9:30 pm", fix: true },
            { type: "heading", text: "Ingredients" },
            { type: "checklist", items: [{ label: "Chicken thighs", value: "4" }, { label: "Butter", value: "2 tbsp" }, { label: "Lemon", value: "1" }, { label: "Garlic", value: "3 cloves" }, { label: "Spinach", value: "2 handfuls" }] },
            { type: "story", collapsed: true, teaser: "A bright weeknight chicken, all in one pan.", open: "Read the story ▾", close: "Hide the story ▴", paras: ["The story lives here, folded away until you want it."] },
            { type: "button", label: "Start cooking", pin: true, toast: "Next: Cook →" }
          ]
        }
      }
    },
    // ---------------- 3 CHOOSE ----------------
    {
      title: "Choose a recipe", tab: "Choose", goal: "Wants to know what he can make", clock: "9:07",
      opportunity: "Saved recipes that know his pantry",
      shots: { before: "img/03-before.png", after: "img/03-after.png" },
      before: {
        doing: ["Opens his saved recipes", "Tries to pick one he can make tonight"],
        thinking: "Do I even have these ingredients?",
        feeling: { label: "Confused", score: 0, emoji: "😕", face: "confused" },
        askFeeling: true,
        pain: ["No idea what's already in the kitchen", "He has to check the pantry by hand"],
        start: "saved",
        screens: {
          saved: [
            { type: "bar", title: "Saved recipes" },
            { type: "list", items: [
              { title: "Lemon Chicken Spinacha", sub: "Saved Mon", emoji: "🍋", bg: "#f6e3a1", button: "Add to list", buttonOn: "Added ✓" },
              { title: "15-Min Tomato Pasta", sub: "Saved last week", emoji: "🍝", bg: "#f2c6a8", button: "Add to list", buttonOn: "Added ✓" },
              { title: "Veggie Fried Rice", sub: "Saved last week", emoji: "🍚", bg: "#d9e7c4", button: "Add to list", buttonOn: "Added ✓" },
              { title: "Chicken Stir-Fry", sub: "Saved in May", emoji: "🥢", bg: "#f3d1c2", button: "Add to list", buttonOn: "Added ✓" }] },
            { type: "ask", id: "ask", text: "🤔 Do I have spinach?", note: "The app can't tell you" }
          ]
        },
        play: { thinking: [["wait", 300], ["open", "ask"], ["wait", 1600], ["close"]] }
      },
      after: {
        doing: "Opens his saved recipes to pick tonight's dinner",
        thinking: "Lemon Chicken Spinacha, 5 of 5. Done.",
        feeling: { label: "Decided", score: 2, emoji: "😎", face: "cool" },
        fix: ["Saved recipes show \"You have 5/5\" on each card", "What he can make right now, at the top", "Knows his pantry, so no trip to check"],
        start: "saved",
        screens: {
          saved: [
            { type: "bar", title: "Saved recipes" },
            { type: "small", text: "Pantry updated Mon · Edit" },
            { type: "list", label: "You can make these now", select: true, items: [
              { title: "Lemon Chicken Spinacha", sub: "⏱ 20 min", emoji: "🍋", bg: "#f6e3a1", badge: "You have 5/5", badgeTone: "ok", fix: true, toast: "Tonight: Lemon Chicken ✓" },
              { title: "15-Min Tomato Pasta", sub: "⏱ 15 min", emoji: "🍝", bg: "#f2c6a8", badge: "You have 5/5", badgeTone: "ok" }] },
            { type: "list", label: "Almost there", items: [
              { title: "Chicken Stir-Fry", sub: "⏱ 25 min", emoji: "🥢", bg: "#f3d1c2", badge: "Missing soy sauce", badgeTone: "warn", muted: true }] }
          ]
        },
        play: { fix: [["wait", 800], ["tap", "Lemon Chicken"]] }
      }
    },
    // ---------------- 4 COOK ----------------
    {
      title: "Cook", tab: "Cook", goal: "Wants to know the next step", clock: "9:17",
      opportunity: "One step at a time, with timers",
      shots: { before: "img/04-before.png", after: "img/04-after.png" },
      before: {
        doing: ["Finally picks the Lemon Chicken Spinacha", "Puts the chicken in the pan", "Checks the recipe for what's next"],
        thinking: "Chicken's in… now what? Should I wash the spinach now?",
        feeling: { label: "Lost", score: -1, emoji: "😰", face: "anxious" },
        pain: ["Can't tell what to do next", "No time on each step", "Nothing says what to do while the chicken cooks"],
        start: "method",
        screens: {
          method: [
            { type: "bar", back: true, title: "Method" },
            { type: "text", text: "1. Season the chicken thighs generously and melt the butter in a large pan over medium-high heat. Add the chicken and cook until golden and cooked through, then set aside and add the garlic." },
            { type: "text", text: "2. Squeeze in the lemon, scraping up the browned bits. Meanwhile, wash and dry the spinach, then wilt it in the pan and return the chicken." },
            { type: "text", text: "3. Serve immediately with the pan juices." }
          ]
        },
        play: { thinking: [["wait", 300], ["scroll", 200], ["wait", 700], ["scroll", "top"]] }
      },
      after: {
        doing: ["Washes the spinach first, as Cook mode tells him", "Puts the chicken in the pan and starts the timer"],
        thinking: "Spinach done. Timer's on the chicken. I know exactly what's next.",
        feeling: { label: "In control", score: 2, emoji: "😊", face: "happy" },
        fix: ["One step at a time: \"Step 3 of 5\"", "Timers that keep running between steps"],
        start: "cook",
        screens: {
          cook: [
            { type: "bar", title: "Cook mode" },
            { type: "stat", text: "Ready by 9:30 pm · on track", tone: "ok" },
            { type: "stepper", start: 3, steps: ["Wash and dry the spinach", "Season the chicken", { text: "Sear the chicken, 5 min a side", note: "Timer below" }, "Add garlic and lemon", "Wilt the spinach and serve"], fix: true },
            { type: "timer", id: "sear", label: "Sear chicken", seconds: 300, run: true, fix: true }
          ]
        }
      }
    },
    // ---------------- 5 SERVE ----------------
    {
      title: "Finish and serve", tab: "Serve", goal: "Wants dinner by 9:30", clock: "9:36",
      opportunity: "Spot when he's late and offer time-savers",
      shots: { before: "img/05-before.png", after: "img/05-after.png" },
      before: {
        doing: ["Comes back from washing the spinach", "Picks up his phone: it's 9:36, six minutes behind", "The chicken is still in the pan"],
        startFace: "anxious",
        alarm: true,
        thinking: "BEEP BEEP. Is that the smoke alarm? Is that my dinner?",
        feeling: { label: "Defeated", score: -2, emoji: "😵", face: "burnt" },
        pain: ["No warning, no catch-up", "No timer told him the chicken was done", "The app has no idea he's 6 minutes behind"],
        start: "lock",
        screens: { lock: [{ type: "lock", time: "9:36", date: "Tuesday", empty: "No notifications", tone: "alarm" }] }
      },
      after: {
        doing: "Sets the table while the chicken sears, then his phone buzzes",
        thinking: "Chicken's off the heat, right on time. 9:30, dinner's served.",
        feeling: { label: "Happy", score: 2, emoji: "🥳", face: "celebrate" },
        yay: true,
        fix: ["A timer alert he can't miss, even on the lock screen", "Tracks his pace: still on track for 9:30"],
        start: "lock",
        screens: {
          lock: [{ type: "lock", tone: "warm", time: "9:26", date: "Tuesday",
            notif: { app: "Foodieland · now", title: "⏰ Chicken's done", text: "Take it off the heat. You're on track for 9:30.", go: "served", fix: true } }],
          served: [{ type: "done", emoji: "🍽️", title: "Dinner's ready", text: "9:30 ✓ Right on time" }]
        },
        play: { feel: [["wait", 600], ["tap", "#notif"]] }
      }
    }
  ]
};
