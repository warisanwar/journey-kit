---
name: journey-kit
description: Turn a product experience into a user journey shown three ways from one journey.js file - Walk (a click-through story with a persona, feelings and Before/After), Glance (a 30-second card with the feeling curve) and Act (a ranked fix list with golden-case tests). Use when the user says "map the journey for…", "make a journey", "journey kit", "turn this trace into a journey", "make a 30-second version", "make a fix list from this", or has screenshots and notes from trying a product.
license: MIT
---

# Journey Kit

You build a journey from the Journey Kit repo, not from memory. The repo holds the engine, the look and the docs, so when the repo improves, every journey this skill makes improves with it.

## 0. Get the latest kit

Use the first of these that works:

1. **Installed as a plugin from the repo:** the kit is two folders up from this file (`../../kit`, `../../bin`). Use that repo root.
2. **A local clone** at `~/.journey-kit`: run `git -C ~/.journey-kit pull --ff-only` to update it.
3. **No clone yet:** `git clone --depth 1 https://github.com/warisanwar/journey-kit ~/.journey-kit`.

Call that folder `KIT_REPO`. Read `KIT_REPO/docs/journey-js.md` before writing any `journey.js`, because fields can change between versions. If none of these works (no network, no git), tell the user and stop. Don't rebuild the engine by hand.

## 1. Pick the depth

Ask once, default to the smallest that does the job:

- **Glance + Act from evidence** (fastest): the user already has screenshots and notes. Skip screens; use `shots` and `findings`.
- **Full journey**: all three views, with Walk screens built from blocks or screenshots.

## 2. Set up the folder

```
node KIT_REPO/bin/journey-kit.mjs init <folder>            # blank starter
node KIT_REPO/bin/journey-kit.mjs init <folder> --example foodieland   # start from the worked example
```

Put the folder next to the work it belongs to. Never write inside `KIT_REPO`.

## 3. Capture (follow `KIT_REPO/docs/capture.md`)

1. **Task and persona.** One person, one task, a goal and a constraint.
2. **Trace.** If you can drive a browser, do the steps and screenshot each one into `<folder>/img/NN-stage-moment.png`. If you can't, ask the user for their screenshots and notes.
3. **Scores.** The human gives each step a feeling score (−2…+2) and a reason. Suggest a score if asked, but never decide it alone.
4. **Golden cases.** Write 4 to 8 small tests with an expected result, and mark each pass, fail or partial.
5. **Findings.** Group the drops into 3 to 6 findings, ranked by who it hurts and how much.

## 4. Write journey.js

Fill it in this order and show the user after each pass:

1. Top: `title` (a question), `persona`, `device`, `beforeApp`, `brand`, `theme` (`look: "notebook"` unless they want `"plain"`).
2. Stages: `doing`, `thinking`, `feeling`, `pain` / `fix`, and `shots` for every stage with a screenshot.
3. Evidence: `trace`, `glance.hook` (the finding in one line, not the product), `findings` with three fix sizes and a test each, `goldens`, `strengths`.
4. Walk screens: blocks or `shot` blocks. Skip this in the fast depth.

Then run `node KIT_REPO/bin/journey-kit.mjs check <folder>` and fix every ✗.

## 5. Optional sources (only if connected)

- **Mobbin MCP:** one real After reference per stage. Name the app in `after.fix`.
- **Figma MCP:** a designed After frame as `shots.after`.
- **Analytics MCP (PostHog etc.):** a real number for `glance.numbers` or a finding, with its source.
- **Linear / Jira:** create one issue per finding from Act's Markdown, only when the user asks.

Details: `KIT_REPO/docs/integrations.md`.

## 6. Show it

Open `index.html` (Walk), `glance.html` (Glance) and `act.html` (Act). If local files are blocked, run `python3 -m http.server` in the folder. Publish only where the user asks (a static host, or a private artifact).

## Updating an existing journey

`node KIT_REPO/bin/journey-kit.mjs update <folder>` copies the latest `kit/` in and leaves `journey.js` alone. Pull the repo first (step 0).

## Rules

- **Real Before, honest data.** Before screens are real. Say in `trace.method` if the data is a demo.
- **Never invent numbers, quotes or test results.** Unknowns stay empty or say "To collect: …".
- **The hook is the finding.** "The AI made 15 edits. The log says I did." beats "Smart Assist case study".
- **Edit `journey.js` only.** If a screen needs a new block, propose it as a change to the repo, not a fork of the engine.
- **No private data in a public journey:** no real names without permission, no account details, no internal paths.
