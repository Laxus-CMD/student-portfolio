# Leo Fuentes · Engineering portfolio

A static portfolio built with HTML, CSS and vanilla JavaScript. Open `index.html` directly or serve the repository root with a static web server.

## Editing the site

- Update identity, education, navigation and contact markup in `index.html`.
- Edit the project, experience, skill and FAQ arrays in `content.js`. Projects appear in array order and share one gallery and detail template.
- Keep project images in `assets/projects/images/`. The EISSSI CRM screenshot shows the local read-only demo with synthetic data.
- The palette, typography, spacing scale, buttons, masthead and dialogs live in `styles.css`. Each section has its own sheet: `intro.css`, `work.css`, `journey.css`, `capabilities.css`, `about.css`, `education.css` and `laxus.css`. The lower sections load theirs just before the section in `index.html`, so keep that order.
- The design follows the LXS design system: black canvas, hairline edges, white as the only accent, Geist / Geist Mono / Doto (fonts in `assets/fonts/`, SIL OFL).
- The introduction sits on the LXS ASCII field: a WebGL2 shader in `field.js` that forms the artwork in `assets/lxs/figure.js` out of characters and ripples under the pointer. Without WebGL2 it falls back to a still dot grid; with reduced motion it draws one still frame.

## Scrolling

The page moves as one body. `flex.js` treats every component in its `LINKS` list as a link in one chain: a scroll bends them along a shared curve, and they swing back into line when it stops. `SWAY`, `TURN` and `STRETCH` set how far.

Each section is a scene at least one screen tall. Its blocks tip into place as they arrive and roll back over the top as they leave; that is a CSS scroll-driven animation in `styles.css`, and browsers without it simply scroll. When a visitor stops between two scenes, `scroll.js` finishes the move in the direction they were going. It never pulls back, any input interrupts it, and it is off with reduced motion.

Text decodes out of ASCII the first time it is seen (`scramble` in `script.js`). Mark an element with `data-scramble`, or add its class to `markScrambles`.

## Selected work

Ring is the default view: the turning gallery in `carousel.js`, built as the section comes near. Overview shows every project at once; phones show the first four with a button for the rest. The site remembers the view only after a visitor picks one. Pengwy the penguin lives in `penguin.js`. Press P while the ring or the footer button has focus to release the penguins.

Opening a project runs through `case.js` and `case.css`. All case studies sit in one row that scrolls sideways, so swipes, arrow keys and buttons move between them. The picture and title travel from the card to the case study and back. With reduced motion it opens and closes at once.

## Contact

The site has no server, so it cannot send mail. The drawer (`contact.js`) hands the message to the visitor's email app or copies it. The draft stays in the browser tab until it is cleared. Keep the wording honest: nothing on the page may say a message was sent.

## Experience and capabilities

Both are drawn from the arrays in `content.js`.

- **Experience** (`journey.js`, `journey.css`): each `EXPERIENCE` entry is a step in the timeline, newest first. Entries with an `image` also show it under the heading. Phones show only the ones marked `photo: true`.
- **Capabilities** (`capabilities.js`, `capabilities.css`): each `SKILLS` entry lists the work that shows it in `proof`, best piece first. Pictures come from the project or LAXUS product.

## Education

The campus opens on the courtyard, and a switch wipes to the other photos behind a band of ASCII (`education.js`, `education.css`). Markup is in `index.html`; photos are in `assets/education/`. Faces of other people are already blurred in those files, so keep the originals out of the repository.

## Technology logos

`tech.js` holds the logos for the tools and languages named on the site, from [Simple Icons](https://simpleicons.org/) (CC0; the marks belong to their owners). A logo appears wherever its name is listed in `tags`, `tools` or `stack`. To add one, put its path and name in `tech.js`; names without a logo show as plain text.

## Deployment

GitHub Pages serves the root of the main branch. [Open the portfolio](https://laxus-cmd.github.io/student-portfolio/).

The last accessibility, code and content audit is in [`docs/audit.md`](docs/audit.md).

## LAXUS section

The LAXUS product line (`#laxus`) is drawn entirely from `laxus-data.js` by `laxus.js`. To add a product, a reserved slot, an agent or a new agent generation, add an entry to `window.LAXUS` in `laxus-data.js`; the Products, Council and Ecosystem tabs and the counts update on their own. Products use either a screenshot (`media: { type: "image", src }`) or the CMD terminal (`media: { type: "terminal" }`). Set `wip: true` on a product that is still being built.
