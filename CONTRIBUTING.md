# Contributing

Thanks for helping. Good contributions:

- **New screen blocks** that other journeys would reuse (add to `kit/blocks.js`, style in `kit/styles.css`, document in `docs/journey-js.md`).
- **Example journeys** with made-up data and no real people's names (`examples/<name>/`).
- **Integrations**: a short section in `docs/integrations.md` and an optional step in the skill.
- Fixes to Glance and Act on small screens.

Before you open a PR:

1. Open `examples/foodieland/index.html`, `glance.html` and `act.html` at desktop and phone widths. No console errors.
2. Run `node bin/journey-kit.mjs check examples/foodieland`.
3. Add a line to `CHANGELOG.md`.

Keep it plain HTML, CSS and JavaScript with no build step and no runtime dependencies.
