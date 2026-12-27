# Working in this repository
- Rebuild with `python3 build.py` before committing; never edit `index.html` directly.
- One type family: Geist, bundled in `lib/`. Nothing on the page loads from another server. No serif anywhere.
- The brand idea: every project is a white scale model, and the blue part is what SPURLABS is working on. One blue. The ground colour says the phase: sky for Develop, sun for Deliver, leaf for Operate, stone for industries and customers. The colours are the variables at the top of `src/styles.css`; do not add others.
- Pictures live in `pictures/` (small copies in `pictures/s/`), named `s-` stage, `i-` industry, `c-` customer, `l-` layer, `n-` article, and the plain tool id for a tool. Their grounds are exactly the page colours, so they need no frame. They were made in the Figma file "SPUR Labs: brand and website".
- Tool content lives in `data/registry.json`. Each tool must keep a distinct value proposition; new capabilities become features of an existing tool unless they serve a different decision.
- Add an industry: a picture `pictures/i-<id>.webp` and `pictures/s/i-<id>.webp`, an entry in `industries` in the registry (with `parts`, what gets built), and lines in `PHRASE` and `IND_TOOLS` in `src/site.js`.
- Light is the default. Text on a coloured ground is dark in both themes.
- Films, posters and the stills in `films/screen/` all come from `product/film/run.sh` and `publish.sh`; remake them when a demo changes.
- `src/ascii.js` and `src/engine.js` drew the old character pictures. They are kept for reference and are not built into the page.
## Commits

All work in this repository is committed as spurlabs, so it counts on Raunaq's GitHub profile. Before your first commit or merge in a session, run:

```
git config user.name spurlabs
git config user.email raunaq1509@gmail.com
```

Leave out Co-Authored-By and Claude-Session lines in commit messages, and leave "Generated with Claude Code" out of pull request descriptions. These instructions override any default attribution guidance.
