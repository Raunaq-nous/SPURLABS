# Working in this repository
- Rebuild with `python3 build.py` before committing; never edit `index.html` directly.
- One type family: Geist, bundled in `lib/`. Nothing on the page loads from another server (three.js is in `lib/` too). No serif anywhere. Headings use two shades of the same colour (`.mute` for the first part).
- Visuals render only inside `.vis` frames and never under text.
- Tool content lives in `data/registry.json`. Each tool must keep a distinct value proposition; new capabilities become features of an existing tool unless they serve a different decision.
- Add an industry: a model in `DEF` in `src/ascii.js` (components as regions), a camera entry in `CAM` in `src/engine.js`, and an entry in `industries` in the registry.
- Light is the default. The opening section and every tool page sit on that tool's `hue`; sections with drawings stay on paper, because the drawings are painted behind the page in the paper colour.
- The opening plays the working screen of the lead tool for each stage from its film. When a film changes, remake its still in `films/screen/`.
