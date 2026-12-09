# Integrations

The kit is static files plus one data file, so any tool that can write `journey.js` or drop images into `img/` can feed it. These are the ones worth wiring up, in order.

| Tool | What it does for the journey | How |
|---|---|---|
| **Mobbin** (MCP) | Real screens for the After: how the best apps solve this stage | Search screens and flows per stage. Save one After reference per stage to a collection named after the journey. Cite the app in `after.fix`. |
| **A browser agent** (Playwright, Claude in Chrome, cloud browsers) | Runs the trace and takes the screenshots | See [capture.md](capture.md). |
| **Figma** (MCP) | Pull a designed After frame as the `shots.after` image, or push the Before/After pairs into a Figma file for review | Export the frame as PNG into `img/`. |
| **PostHog** or any analytics (MCP) | Real numbers and replays as evidence on a finding | Put the number in `glance.numbers` or `findings[].what`, with where it came from. |
| **Linear / Jira** | Turn the Act view into work | Act's "Copy as issues" gives Markdown, one issue per finding with a "Done when" test. An agent can create the issues directly. |
| **Meeting notes** (Granola and others) | Real quotes for `thinking` | Quote only what was said, with permission. |
| **Miro** | Put the journey on a board for a workshop | Export stages, pains and fixes as sticky notes. |

## Adding one

An integration is just a step in the skill that reads from a tool and writes to `journey.js` or `img/`. Add it to `skills/journey-kit/SKILL.md` under "Optional sources", and keep it optional: the kit must work with no tools connected.
