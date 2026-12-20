# Leo Fuentes · Engineering portfolio

A static portfolio built with HTML, CSS and vanilla JavaScript. Open `index.html` directly or serve the repository root with a static web server.

## Editing the site

- Update identity, education, navigation and contact markup in `index.html`.
- Edit the project, experience, skill and FAQ arrays in `script.js`. Projects appear in array order and share one gallery and detail template.
- Keep project images in `assets/projects/images/`. The EISSS CRM screenshot shows the local read-only demo with synthetic data.
- The palette, typography, spacing scale and responsive layouts live in `styles.css`. It follows the LXS design system: black canvas, hairline edges, white as the only accent, Geist / Geist Mono / Doto (fonts in `assets/fonts/`, SIL OFL).
- The launch screen is the LXS ASCII field: a WebGL2 shader in `field.js` that forms the artwork in `assets/lxs/figure.js` out of characters and ripples under the pointer. Without WebGL2 it falls back to a still dot grid; with reduced motion it draws one still frame.

## Deployment

GitHub Pages serves the root of the main branch. [Open the portfolio](https://laxus-cmd.github.io/student-portfolio/).

## LAXUS section

The LAXUS product line (`#laxus`) is drawn entirely from `laxus-data.js` by `laxus.js`. To add a product, a reserved slot, an agent or a new agent generation, add an entry to `window.LAXUS` in `laxus-data.js`; the showroom, the council, the ecosystem diagram and the counts update on their own. Products use either a screenshot (`media: { type: "image", src }`) or the CMD terminal (`media: { type: "terminal" }`). Set `wip: true` on a product that is still being built.
