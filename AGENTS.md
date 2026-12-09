# Notes for coding agents

This repo is Journey Kit: one `journey.js` drawn three ways (Walk, Glance, Act). The full how-to is the skill at [skills/journey-kit/SKILL.md](skills/journey-kit/SKILL.md). Follow it.

- Make new journeys with `node bin/journey-kit.mjs init <folder>`, outside this repo.
- Edit `journey.js` only. Field reference: [docs/journey-js.md](docs/journey-js.md).
- Check with `node bin/journey-kit.mjs check <folder>` before showing anything.
- Changing the engine (`kit/`)? Keep it dependency-free, test `examples/foodieland` in all three views at 1200px and 390px wide, and update `docs/journey-js.md` and `CHANGELOG.md`.
