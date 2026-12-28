# Site audit, 28 December 2026

## Scope

The whole page as it renders: launch screen, all numbered sections, the four LAXUS panels, the menu, the contact drawer and the case studies. Covered: accessibility to WCAG 2.2 AA, HTML, CSS, search and sharing, security and privacy, links, copy, and the README files.

The scroll motion was being reworked separately at the same time. Findings about it describe the version before that work and are marked "proposed" here.

## Method

All checks ran in Microsoft Edge (Chromium), driven by a script against a local server.

- **axe-core**, WCAG 2.0 to 2.2 A and AA plus best-practice rules, at 1440 x 900 and 390 x 844. Twelve states on desktop and thirteen on a phone: both work views, each LAXUS panel and product, the menu, the drawer (empty, with errors, FAQ) and a case study.
- **Contrast over pictures.** Text colour was compared with the actual pixels behind each line, at six window sizes and with all three campus photos. The 5% of pixels with the lowest contrast decide the result.
- **Contrast while scrolled.** With motion on, the page was stopped every eighth of a screen and the text in the middle half of the window was measured.
- **Keyboard.** Every Tab stop, with motion on and off: on screen, not covered, visible focus.
- **Layout** at 15 window sizes from 320 to 1920 px wide, including short windows and the sizes that equal 200% and 400% zoom; then with WCAG text spacing applied.
- **Contrast themes** (forced colours), dark and light. **Reduced motion.** **No scroll-driven animations**, by removing support for them from the stylesheet.
- **html-validate** on the source and on the page after its scripts have run. **CSS**: every selector checked against the page in each state, plus a scan for repeated rules, unused keyframes and unused variables. Screenshots before and after the clean-up were compared pixel by pixel.
- **gitleaks** over the full history, a read of every image's metadata, and a request to every external link.

## Findings

Severity: **high** blocks or misleads some visitors, **medium** makes part of the page hard to use, **low** is polish or standards.

| ID | Severity | Finding and evidence | Status |
| --- | --- | --- | --- |
| A-01 | High | Text in the middle of the window fades below readable contrast wherever scrolling stops partway out of a scene. At 1440 x 900, 24 of 84 stops had failing text and the lowest was 1.15:1; on a phone, 22 of 102. | Mostly fixed: blocks fade later and arrive sooner. A separate check for faded text mid-screen found it at 1 of 84 desktop stops and 5 of 102 phone stops |
| A-02 | High | Headings not yet scrolled to were `visibility: hidden` until their text decoded, so screen readers could not find them. | Fixed separately |
| A-03 | Medium | Keyboard focus could land inside a scene that was tilted and faded: 14 of 52 stops were below 85% opacity, not counting two thumbnails that are dim by design. | Fixed: a block that holds the keyboard focus never fades |
| A-04 | Medium | The focus outline on the project ring was a 1 px dashed line at 35% white, hard to see over the cards. | Fixed: 2 px, full white |
| A-05 | Medium | In contrast themes the chosen skill and the chosen product had no usable mark. | Fixed |
| A-06 | Medium | In contrast themes the second line of the About heading covered the bottom of the first. | Fixed |
| A-07 | Medium | In light contrast themes the masthead and footer logos and the technology logos were white on white. | Fixed |
| A-08 | Low | In contrast themes clock colons and live dots vanished, and the LAXUS mark and diagram lines were too faint. | Fixed |
| A-09 | Medium | Grey text in the CMD terminal was 4.17:1. Text of that size needs 4.5:1. | Fixed |
| A-10 | Low | At 320 and 360 px the last line of the terminal was cut off. | Fixed |
| A-11 | Low | In wide, short windows (1366 x 500) the LAXUS title sat on top of the ASCII mark. | Fixed |
| A-12 | Medium | Decorative loops (launch field, breathing dots, blinking colon, scroll line, ice) run for as long as the page is open. Only the ring has a pause button, and WCAG 2.2.2 asks for one on the page. Reduced motion does stop them. | Proposed: owner's decision |
| A-13 | Low | `tabpanel` is set on `article` and `form` elements, where ARIA does not allow it. | Proposed |
| H-01 | Low | Three `img` elements had no `src`, and a `pre` sat inside a `button`. | Fixed |
| H-02 | Low | The ring builds a `figcaption` inside a `div`, 13 times. | Fixed |
| C-01 | Low | Repeated and superseded rules: the view switch, the bracketed action, `.work`, the LAXUS opening and product columns. No abandoned rules were found, and no unused keyframes or variables. | Fixed |
| C-02 | Low | `--split` and `--cut` are written on every ring frame, but no style reads them. | Fixed |
| S-01 | Medium | No canonical address, Open Graph or Twitter tags, or structured data, so a shared link has no picture or summary card. | Fixed: canonical address, sharing tags and a picture. Structured data is not added |
| S-02 | Low | The favicon is a white wordmark, which disappears on a light browser tab. | Proposed |
| P-01 | Low | No content security policy. The page has no route for outside text into its HTML (all content is escaped, and form text never becomes markup), so this is a second line of defence. | Proposed |
| L-01 | High | "Source on GitHub" in the Laxed Space case study returned 404 to visitors. | Fixed: link removed |
| T-01 | Low | Mixed copy: a link named "College Hub" for Laxed Space, `$` and `USD` for one figure, relaunch/re-launch, front-end/frontend, specialised beside organized, TinkerCAD, catalog. | Fixed |
| D-01 | Low | `assets/README.md` and `assets/projects/README.md` describe an earlier site: a wallpaper, a résumé button and settings in `script.js` that no longer exist. | Fixed |
| D-02 | Low | `assets/projects/images/college-hub.jpg` (132 KB) is not used. | Fixed |

## Before and after

| Check | Before | After |
| --- | --- | --- |
| axe: serious results, desktop / phone | 13 / 13 | 0 / 0 |
| axe: elements with a role ARIA does not allow (A-13) | 6 | 6, or 0 with the proposed change |
| HTML errors in the source | 4 | 0 |
| HTML errors after scripts run | 17 | 13, or 0 with the proposed change |
| External links that fail | 1 of 6 | 0 of 5 |
| Repeated rules worth merging | 3 | 0 |
| Text cut off at 320 and 360 px | 1 place | 0 |

## Checked, with nothing to fix

- No sideways scrolling at any of the 15 sizes, and nothing lost with WCAG text spacing.
- Text over the campus photos, the launch field and the LAXUS field meets AA at rest.
- Every target is at least 24 x 24 px. Headings run in order, ids are unique, and every in-page link and ARIA reference resolves.
- With reduced motion the loops stop. Without scroll-driven animations all content is visible.
- No secrets in the history and no camera, location or author data in the images.
- The main README matches the site.

## What these checks cannot show

- axe left about 100 contrast results per state for a person to decide, because canvas and pictures lie behind the text. The pixel check covers those, but it samples fixed moments of a moving background.
- No screen reader, voice control, real phone, Safari or Firefox was used. The contrast themes were Chromium's emulation.
- Whether the motion is comfortable, and whether the ring makes sense to someone hearing it, need people to try them.
- A link that works today can break later.
