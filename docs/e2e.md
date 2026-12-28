# End-to-end tests

The suite opens the real page in Microsoft Edge (Chromium), Firefox and WebKit, the engine behind Safari, and uses it as a visitor would. The site itself still has no dependencies and no build step. The tests need Node.js.

## Running it

```sh
npm ci
npx playwright install firefox webkit   # once; Edge has to be installed already
npm test                                # everything, about 15 minutes
npm run test:edge                       # one browser
npx playwright test --project=firefox-390
npx playwright test --project=edge-1440 -g "contact"
```

The tests start their own static server (`tests/server.js`) on `127.0.0.1:8212`. Set `PORT` to use another port. A failed test leaves a screenshot and a trace in `test-results/`, which git ignores. There are no retries, so a test that passes only sometimes counts as a failure.

## What is covered

Projects are named after the browser and the window width. 1440 runs the desktop behaviour, 390 the phone behaviour, and 320, 768 and 980 run the layout tests only.

| File | Covers |
| --- | --- |
| `navigation.spec.js` | Clean load, missing files, menu bar, phone menu, Enter on the launch screen, skip link, links straight to a section, back and forward |
| `scroll.spec.js` | Small scrolls stay, clear crossings are carried on both ways, tall sections scroll freely, new input takes over, nothing stays bent at rest, blocks on the screen are in place at rest |
| `work.spec.js` | The ring (default view, buttons, keys, drag, click, swipe, looping, pausing), the overview, the remembered view, Pengwy and the parade |
| `cases.spec.js` | Case studies opened from four places, next and previous, Escape, close, swipe, returned focus, content and links |
| `contact.spec.js` | Drawer, validation, draft, email link, copying in three clipboard conditions, FAQ |
| `sections.spec.js` | Campus photos, LAXUS tabs by click and key, products, council, capabilities, headings, clocks |
| `conditions.spec.js` | Reduced motion, no JavaScript, blocked storage, no WebGL2, 200% and 400% zoom, short window |
| `layout.spec.js` | Nothing sticks out or overlaps, in every section, view, panel, dialog and case study |

Every test also fails if the page throws, logs an error or misses a file.

The scroll tests do not depend on the exact share of the screen at which `scroll.js` carries on: about a tenth must stay put, and half must be carried.

No test sends mail or touches the real clipboard. The one line in `contact.js` that opens the email app is swapped, in the test only, for one that writes the link down.

## Results

The final code was run in full three times, on Windows 11 with Playwright 1.66 and three workers. Each cell is passed / failed / skipped for one run.

| Window | Edge | Firefox | WebKit |
| --- | --- | --- | --- |
| 320 x 640 | 12 / 0 / 3 | 12 / 0 / 3 | 11 / 0 / 4 |
| 390 x 844 | 88 / 0 / 6 | 85 / 0 / 6 | 84 / 0 / 7 |
| 768 x 1024 | 14 / 0 / 1 | 14 / 0 / 1 | 13 / 0 / 2 |
| 980 x 800 | 14 / 0 / 1 | 14 / 0 / 1 | 13 / 0 / 2 |
| 1440 x 900 | 112 / 0 / 3 | 112 / 0 / 3 | 111 / 0 / 4 |
| **All** | **240 / 0 / 14** | **237 / 0 / 14** | **232 / 0 / 19** |

Edge and Firefox gave these counts in all three runs. WebKit gave them in the first and third. In the second, one test failed at 768: "the caption keeps its height" read 732px once instead of 731px. It then passed 24 times in a row and the cause is unknown. The test was left as strict as it was.

Every skipped test is marked `test.fixme` and belongs to an open bug or the waiting ring test below.

## Bugs fixed

1. **The page ignored input while it was being carried to the next section.** Scroll halfway into the next section, let go, then turn the wheel back or press the mouse while the page moves. Chromium dropped the wheel turn and finished the move. Firefox glided on after a mouse press. `scroll.js` relied on the browser to end its smooth scroll. It now ends the scroll itself, stops where the page is and follows the new direction. A turn the same way lets it run on. Tests: "the wheel turned the other way takes over from the carry", "a press of the mouse stops the carry where it is".
2. **On phones, links to the sections below the work landed 20px off.** Open the menu on a 390px screen and choose Experience. The ring is built on the way there, and filling its empty caption pushed everything below it down. `script.js` now fills the caption when the page starts. Tests: "building the ring does not move what is below it", "a link from elsewhere straight to experience lands there".
3. **In Firefox, going back from the first case study to the last left it 45px off centre.** Firefox snaps the row to where the sliding page is drawn, and stays there after the slide. `case.js` now holds the snapping until the slide has ended. Test: "next and previous move by button and arrow key, around both ends".
4. **Switching quickly between Ring and Overview logged errors.** A second press cuts the first view transition short, and `script.js` left that promise unhandled. Test: "switching views quickly ends on the last choice".
5. **The contact form accepted `name@example` as a full address.** The browser's own check allows it, and `contact.js` relied on that check. It now asks for a dot in the domain. Test: "ana@example is not a full email address".
6. **With slow fonts, a link straight to a section landed 9 to 91px off on phones.** Open `/#contact` on a first visit while the fonts are held back. The browser scrolls to the section, then the real fonts arrive and the text above wraps anew. The suite first showed this as one failure in three full runs. `script.js` now goes to the section again once the page rests, unless the visitor has already done something. Tests: "when the fonts are slow".

Each of these tests was also run against the old code, in Edge and Firefox, and failed in at least one of them.

## Open bugs

These need files outside this change. Each has a test marked `test.fixme` that describes the right behaviour. Remove the mark with the fix.

1. **In WebKit the page is wider than the window.** `scrollWidth` is about 800 to 1000px too large at 1440, because WebKit counts the tilted sections below. A sideways wheel did not move the page, but a script or a focus change can. Fix, tried in WebKit: `main { overflow-x: clip; }` in `styles.css`.
2. **On small phones the campus is already tilting away when a link lands on it.** At 320 x 640 it rests at 97% opacity. `view()` counts from the scroll padding, so scenes start to leave 76px early. Fix, tried in Edge: use `view(0px)` wherever `styles.css` has `animation-timeline: view()`.
3. **On phones the page below the ring jumps 20 to 39px as the ring turns.** The count and the year take two lines for some projects and one for others. Fix, tried in Edge from 320 to 768px, in `work.css` after the rules for `.ring__row`:

   ```css
   @media (max-width: 860px) {
     .ring__row:has(.ring__count) { flex-flow: column; align-items: center; }
     .ring__now .project__meta { flex-wrap: nowrap; gap: 12px; white-space: nowrap; }
   }
   @media (max-width: 360px) {
     .ring__now .project__meta { font-size: 11.5px; }
     .ring__name { min-height: 124px; }
   }
   ```

4. **Picking council agents quickly logs errors.** The same cause as fixed bug 4, in `select` in `laxus.js`. Fix, tried in Edge: keep the transition in a variable and add `ready.catch(() => {})` before using `finished`.
5. **With reduced motion, the penguin with the flag stands past the right edge of a phone.** Fix, tried in Edge at 320 and 390px, in `work.css`:

   ```css
   @media (max-width: 700px) and (prefers-reduced-motion: reduce) {
     .parade__pip { translate: calc(16px + (var(--n) - 4) * 80px) 0; }
     .parade__pip:nth-child(n + 4) { display: none; }
   }
   ```

6. **The project name or its button is below the fold when a link lands on the work.** This happens at 320 x 640, 390 x 844 and 980 x 800. The section is taller than the screen there. A fix changes the size of the ring or its heading in `work.css`, so it is a design decision.
7. **At 768 x 1024 the first lines under the LAXUS heading are on the screen but only 35% opaque.** They start 78% of the way down, and a block finishes arriving when its top is 38% down. A shorter arrival range in `styles.css` would help.
8. **Without JavaScript the work section is empty.** Its headings and controls show, but no projects. Fix: a `<noscript>` line in `#work` in `index.html`, with the ring and its controls hidden.

One more test waits for a change rather than a fix: "the card in the middle, under the arrow, is the largest" holds once `carousel.js` curves the ring away from the reader.

## Known gaps

- WebKit on Windows is not Safari. It has no graphics card here and draws slowly, so it says little about smoothness. Nothing was tested on a real iPhone or Mac.
- Firefox has no phone emulation. Its phone sizes are narrow touch windows.
- Real finger swipes are tested in Edge only.
- In the tests of input during a carry, the page sends that input to itself, because the carry is too short to answer from outside. A real wheel turn was checked by hand-written script in Edge.
- Zoom is tested as the smaller window it gives the page, not with the browser's own zoom.
- Going back while a case study is open is not tested. A case study has no address of its own.
- Whether the motion feels right, colour contrast and what a screen reader says still need a person.
