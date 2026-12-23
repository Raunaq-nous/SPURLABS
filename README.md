# SPURLABS website

The SPURLABS website: an enterprise AI platform for capital projects. Every project is shown as a white scale model, with the part that matters in blue.

## Run and build
- Open `index.html`, or `python3 -m http.server 8000`.
- Edit `src/` and `data/registry.json`, then `python3 build.py` to regenerate `index.html`.
- GitHub Pages: Settings → Pages → deploy from `main`, root.

## Structure
- `data/registry.json`: the tools (value proposition, description, features, lifecycle roles, customers, connections), stages, value layers, customers and industries. Single source for the site.
- `pictures/`: one picture for every stage, industry, customer, layer and tool.
- `src/ascii.js`, `src/engine.js`: the earlier character drawings, kept but no longer built.
- `src/site.js`: hero dropdowns, sections, tool pages (`#tool/<id>`), logo study (`#logo`), routing.
- `src/styles.css`, `src/index.template.html`: Geist only.
- `product/`: the working demo of every tool, and in `product/film/` the scripts that film them.

Nothing loads from another server. Font: Geist (SIL Open Font License).
