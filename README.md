# Journey Kit

**One journey file in. Three ways to show it out.**

Most people won't sit through a whole journey map. Some will. The people who have to fix things want a list. So Journey Kit draws the same `journey.js` three ways:

| View | For | Time | What it is |
|---|---|---|---|
| **Walk** (`index.html`) | A room, a pitch, a curious reader | 3–7 min | A click-through story: a cartoon persona, a live phone or browser, doing / thinking / feeling per stage, a feeling curve, Before → After |
| **Glance** (`glance.html`) | A recruiter, a founder, a feed | 30 sec | One card: the finding as a hook, the curve, the worst moment as Before/After already open |
| **Act** (`act.html`) | The PM, designer or engineer | 2 min | A ranked fix list: what happened, the drop, a fix in three sizes, a test, golden cases. Copies out as issues |

No build step and no dependencies. It's plain HTML, CSS and JavaScript.

### Walk: the full story
![Walk: a cartoon persona, a live phone, thinking, feeling and pain points per stage, and a feeling curve](docs/img/walk.png)

### Glance: the 30-second card
![Glance: the finding as a hook, the feeling curve today vs. with the fix, and the worst moment as Before and After](docs/img/glance.png)

### Act: the fix list
![Act: task and method, the three fixes to make first, and ranked findings with fixes in three sizes and a test each](docs/img/act.png)

*Screenshots are from `examples/foodieland`, a made-up journey.*

**Live demo:** [waris.page/journey-kit/examples/foodieland](https://waris.page/journey-kit/examples/foodieland/) (Walk, Glance and Act).

## Quick start

```bash
git clone https://github.com/warisanwar/journey-kit
cd journey-kit
node bin/journey-kit.mjs init ../my-journey --example foodieland
cd ../my-journey && python3 -m http.server
```

Open `http://localhost:8000` (Walk), `/glance.html` and `/act.html`. Then edit `journey.js`.

Or just open `examples/foodieland/index.html` in this repo to see all three.

## How it fits together

```
journey.js ──► index.html   Walk    (kit/engine.js, blocks.js, persona.js, styles.css)
           ├─► glance.html  Glance  (kit/views.js, views.css)
           └─► act.html     Act     (kit/views.js, views.css)
```

- **[docs/journey-js.md](docs/journey-js.md)**: every field, every screen block, autoplay, keys.
- **[docs/capture.md](docs/capture.md)**: how to capture a journey: trace, screenshots, feeling scores, golden cases.
- **[docs/integrations.md](docs/integrations.md)**: Mobbin, browser agents, Figma, analytics, Linear/Jira.

## Two looks

`theme.look` in `journey.js`:

- **`notebook`** (default): paper, ink outlines, one yellow highlight, a sticky note, a squared grid. Bricolage Grotesque and IBM Plex Mono.
- **`plain`**: white, your `theme.accent`, Inter. For teams that want it to sit inside their own docs.

The Walk view has its own presentation look, built for a projector.

## Use it with a coding agent

The repo ships an agent skill in `skills/journey-kit/`. It always builds from this repo, so updating the repo updates what the skill makes.

**Claude Code** (as a plugin, from this repo):
```bash
claude plugin marketplace add warisanwar/journey-kit
claude plugin install journey-kit@journey-kit
```
Or copy `skills/journey-kit/` to `~/.claude/skills/journey-kit/`.

**Codex**: copy `skills/journey-kit/` to `~/.agents/skills/journey-kit/` (Codex reads the same `SKILL.md` format).

**claude.ai**: zip `skills/journey-kit/` and upload it under Customize → Skills.

**Any other agent**: point it at [AGENTS.md](AGENTS.md).

Then ask: "Make a journey from these screenshots", "Turn this trace into a 30-second version", or "Make a fix list from this journey".

## CLI

```bash
node bin/journey-kit.mjs init <folder> [--example foodieland]   # new journey
node bin/journey-kit.mjs check <folder>                        # check journey.js and images
node bin/journey-kit.mjs update <folder>                       # pull the latest kit into a journey
```

## Show what you made

Made a journey with the kit? Add the `journey-kit` topic to your repo (on GitHub: the ⚙ next to **About**, then **Topics**). The community showcase on [waris.page/journey-kit](https://waris.page/journey-kit) picks up public repos with that topic.

Every view has a small "Made with Journey Kit" link in its footer. Set `credit: false` in `journey.js` to hide it.

## License

MIT. See [LICENSE](LICENSE).
