# Capturing a journey

The views are only as good as what you capture. This is the method, for a person or an agent.

## What to capture

| Thing | How | Where it goes |
|---|---|---|
| **The task** | One sentence a real person would try, with a goal and a constraint. "Replace 5 placeholder rows before Friday", not "test the AI". | `trace.task` |
| **Trace steps** | Do the task for real. After each step, write: what you did, what the product did, the time. | Your notes, then `stages[].before.doing` |
| **Screenshots** | One per step that matters. Name them `NN-stage-moment.jpg` (`05-nextday-log.jpg`). Crop to the part that tells the story. | `img/`, then `stages[].shots.before` or a `shot` block |
| **Feeling score** | Right after each step, score −2 to +2 and write one line why. Score in the moment, not afterwards. | `stages[].before.feeling` |
| **Golden cases** | Small tests with a clear expected result: "Select row 4, say 'this one' → it changes row 4 only." Write them before you start, then mark pass, fail or partial. | `goldens` |
| **Findings** | Group the drops into a few findings. Rank by who it hurts and how much, not by how easy it is to fix. | `findings` |
| **Fixes** | Three sizes for each: small (a sprint), medium, bold. Pull real references for the After (see integrations). | `findings[].fix`, `stages[].after` |
| **Strengths** | What already works. It makes the rest believable. | `strengths` |

## Rules

- **Real Before, honest data.** The Before is a real screen you used. If the data is made up, say so in `trace.method`.
- **One person, one task.** A journey with one persona beats a survey of everyone.
- **4 to 6 stages.** A stage is something the person does, not a screen.
- **Never invent numbers.** If you don't have a metric, leave it out or write "To collect: …".
- **Close the loop.** After a fix ships, re-run the golden cases and score the steps again. Put the new scores in `after.feeling` and change the legend from "With the fix" to "Shipped".

## Capturing with a browser agent

Any agent that can drive a browser (Playwright, Claude in Chrome, a cloud browser) can do the mechanical part:

1. Open the product, signed in as the persona's role.
2. For each step in the task: act, wait for the page to settle, screenshot to `img/NN-stage-moment.png`, and log the step.
3. Stop after each stage and ask the human for the feeling score and the one-line reason. The agent captures; the person judges.
4. Run each golden case and record the result.

Never use someone else's account, and use made-up data in a trial workspace.
