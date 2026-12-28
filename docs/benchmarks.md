# Benchmarks

Measured in December 2026 on the page as it stood after pull request #10 ("before") and with the changes below ("after"). A third column, "with proposals", adds the edits listed under [Proposed](#proposed-not-applied-here), which had not been made when this was written.

Numbers are medians, with the lowest and highest run in brackets. Where the brackets overlap, treat the two as the same unless the text gives another reason.

## Method

- **Machine:** Intel Core Ultra 9 285K, NVIDIA GeForce RTX 5060 Ti, 64 GB, Windows 11. The display runs at about 180 Hz, so a perfect frame is 5.6 ms, not 16.7 ms.
- **Browser:** Microsoft Edge 152, headless, with the real GPU, driven by Playwright and the DevTools protocol.
- **Views:** desktop 1440 × 900 at 1x; phone 390 × 844 at 3x with touch. The phone is emulated on the same machine.
- **Server:** a plain local HTTP server, with no compression. It has no real network, so load figures use DevTools throttling: desktop 10 Mbit/s and 40 ms; phone 1.6 Mbit/s, 150 ms and a CPU slowed 4 times.
- **Scrolling:** the whole page, one screen at a time at 2,200 px/s (wheel) or by swipe (touch), with a 100 ms pause after each. That includes every start and stop.
- **Idle:** three seconds at rest in each section. "Main thread" is the share of one core the page's main thread was busy.
- **Order:** versions took turns, in alternating order, in a fresh browser context each time. Other work ran on the machine throughout, which is why some ranges are wide. Compare within a table, not between tables.

These runs use the earlier scroll settings in `flex.js` (`SWAY` 64, `TURN` 3.4, `STRETCH` 90, `DAMP` 11) and the earlier ring, seen from the inside. The work done for each bent frame does not depend on those four values, but `DAMP` decides how many frames the page keeps swinging, so totals will differ with other settings. Ring figures need measuring again if its geometry changes.

## Before and after

### Loading (5 runs)

| | Before | After | With proposals |
| --- | --- | --- | --- |
| **Desktop** | | | |
| Transferred before the first scroll | 1,602 kB | 1,604 kB | 1,254 kB |
| Requests before the first scroll | 41 | 51 (10 from cache) | 51 (10 from cache) |
| First contentful paint | 268 ms [248–284] | 264 ms [228–272] | 252 ms [248–268] |
| Largest contentful paint | 1,180 ms [392–1,212] | 1,196 ms [1,160–1,204] | 1,172 ms [464–1,196] |
| Layout shift | 0.001 | 0.001 | 0.001 |
| Total blocking time | 0 ms [0–32] | 0 ms [0–0] | 0 ms [0–0] |
| Load event | 1,578 ms [1,550–1,638] | 1,598 ms [1,530–1,601] | 1,270 ms [1,235–1,312] |
| Main-thread work, load plus 3.5 s | 1,429 ms [1,318–1,590] | 1,058 ms [937–1,253] | 691 ms [659–784] |
| **Phone** | | | |
| Transferred before the first scroll | 858 kB | 860 kB | 714 kB |
| Requests before the first scroll | 34 | 34 | 34 |
| First contentful paint | 1,148 ms [1,100–1,176] | 1,124 ms [1,124–1,200] | 1,164 ms [1,140–1,176] |
| Largest contentful paint | 1,616 ms [1,452–1,864] | 1,564 ms [1,380–1,836] | 1,612 ms [1,432–1,848] |
| Layout shift | 0.000 | 0.000 | 0.000 |
| Total blocking time | 240 ms [215–283] | 207 ms [152–321] | 193 ms [145–208] |
| Long tasks, total | 340 ms [315–433] | 307 ms [252–521] | 293 ms [245–308] |
| Load event | 4,985 ms [4,896–5,025] | 4,925 ms [4,893–4,984] | 4,208 ms [4,176–4,226] |
| Main-thread work, load plus 3.5 s | 6,440 ms [6,100–7,265] | 6,229 ms [5,448–7,256] | 2,700 ms [2,119–2,838] |
| **Both** | | | |
| Transferred after scrolling the whole page | 2,012 kB | 2,013 kB | 1,663 kB |
| Requests after scrolling the whole page | 46 | 69 (the rest from cache) | 69 (the rest from cache) |

The applied changes do not move paint times, bytes or the load event. The scripts grew by about 1.6 kB, 0.7 kB gzipped. The largest element is the launch logo, which fades in by design. GitHub Pages compresses text: page, styles, scripts and logo come to 368 kB raw and about 129 kB with gzip.

### Scrolling the whole page (5 runs)

| | Before | After | With proposals |
| --- | --- | --- | --- |
| **Desktop** | | | |
| Frame, median | 5.6 ms | 5.6 ms | 5.6 ms |
| Frame, p95 | 11.2 ms [11.1–11.2] | 11.2 ms [11.1–11.2] | 11.1 ms [11.1–16.6] |
| Worst frame | 55.6 ms [44.5–99.9] | 44.5 ms [27.8–61.3] | 27.8 ms [27.7–117] |
| Layouts | 1,224 [1,152–1,356] | 754 [676–873] | 802 [615–846] |
| **Desktop, CPU 4x slower** | | | |
| Frame, median | 22.3 ms [16.7–27.8] | 16.7 ms [16.6–22.2] | 16.7 ms [16.6–22.2] |
| Frame, p95 | 66.7 ms [50.2–106] | 50.0 ms [44.4–61.2] | 44.5 ms [38.9–59.7] |
| Worst frame | 167 ms [139–250] | 122 ms [117–128] | 122 ms [117–122] |
| Long tasks, total | 1,272 ms [378–2,725] | 165 ms [0–836] | 103 ms [0–597] |
| **Phone** | | | |
| Frame, median | 5.6 ms | 5.6 ms | 5.6 ms |
| Frame, p95 | 11.2 ms [11.1–11.2] | 11.2 ms [11.1–11.2] | 11.1 ms [11.1–11.2] |
| Worst frame | 88.8 ms [72.2–128] | 38.9 ms [27.9–106] | 33.2 ms [22.3–44.4] |
| Layouts | 1,426 [1,365–1,549] | 526 [493–568] | 448 [436–507] |
| **Phone, CPU 4x slower** | | | |
| Frame, median | 22.2 ms [11.1–22.3] | 16.6 ms [11.0–16.8] | 16.6 ms [11.1–16.7] |
| Frame, p95 | 89.0 ms [39.0–133] | 44.4 ms [27.8–44.5] | 44.4 ms [27.8–44.5] |
| Worst frame | 178 ms [156–200] | 128 ms [111–145] | 133 ms [122–145] |
| Long tasks, total | 807 ms [257–1,393] | 51 ms [0–76] | 67 ms [52–118] |

### At rest (3 runs)

Main thread busy, as a share of one core:

| | Before | After | With proposals |
| --- | --- | --- | --- |
| Desktop, launch | 25.0% [20.4–27.2] | 21.3% [20.5–24.3] | 6.7% [6.1–8.0] |
| Desktop, ring | 46.6% [43.8–48.6] | 48.2% [45.3–51.1] | 45.0% [39.8–50.7] |
| Desktop, experience (nothing moves) | 26.7% [22.7–27.0] | 18.6% [17.7–20.8] | 0.6% [0.6–0.6] |
| Desktop, education | 28.0% [25.2–31.6] | 24.3% [19.6–25.6] | 7.5% [7.3–7.8] |
| Desktop, LAXUS | 43.1% [37.4–47.6] | 35.4% [31.1–39.5] | 28.6% [26.4–30.3] |
| Phone, launch | 20.3% [19.4–21.7] | 20.0% [19.0–20.1] | 5.8% [5.3–5.8] |
| Phone, ring | 38.5% [36.2–43.9] | 40.4% [36.9–49.7] | 36.1% [35.3–38.6] |
| Phone, experience (nothing moves) | 21.5% [20.4–25.0] | 16.8% [15.5–19.5] | 0.4% [0.3–0.7] |
| Phone, education | 21.8% [20.6–22.2] | 16.3% [15.2–20.4] | 0.6% [0.5–0.7] |
| Phone, LAXUS | 25.5% [24.4–30.9] | 21.2% [21.0–28.3] | 8.5% [8.0–9.7] |

The page redraws at the full rate of the screen even where nothing seems to move. The cause is the breathing dot in the masthead; see the first proposal.

### Memory (3 runs)

JavaScript heap after a forced collection. It is small and did not change in any way that matters.

| | Before | After |
| --- | --- | --- |
| Desktop, after loading | 1.62 MB | 1.60 MB |
| Desktop, after visiting five sections | 1.75 MB [1.75–2.36] | 1.77 MB [1.77–2.38] |
| Phone, after loading | 1.45 MB | 1.42 MB |
| Phone, after visiting five sections | 1.78 MB | 1.79 MB |

### Running each script (7 runs, desktop)

`script.js` starts the launch field and forces the page's first layouts, so most of its time is not its own code.

| | Before | After | Before, 4x | After, 4x |
| --- | --- | --- | --- | --- |
| All scripts | 84.9 ms [82.1–172] | 75.6 ms [42.5–87.6] | 311 ms [276–516] | 256 ms [242–494] |
| `script.js` | 45.6 ms [41.4–101] | 36.8 ms [31.6–45.0] | 231 ms [223–254] | 211 ms [194–238] |
| `laxus.js` | 36.3 ms [34.4–69.5] | 36.3 ms [3.0–37.0] | 20.7 ms [13.9–257] | 15.7 ms [13.5–219] |
| `scroll.js` | 3.7 ms [0.2–4.0] | 0.5 ms [0.4–3.9] | 24.7 ms [21.5–28.1] | 24.8 ms [22.9–27.4] |
| `contact.js` | 0.7 ms | 0.6 ms | 2.9 ms | 2.6 ms |
| `education.js` | 0.4 ms | 0.4 ms | 2.4 ms | 2.4 ms |
| `flex.js` | 0.1 ms | 0.1 ms | 1.2 ms | 1.2 ms |

Every other script takes under 0.1 ms, and under 0.5 ms at 4x. The first layout lands on whichever script asks for a size first, so it moves between `laxus.js`, `script.js` and `scroll.js` from run to run.

### Images

| Image | Size in pixels | File | Largest use on the page, desktop (CSS px) |
| --- | --- | --- | --- |
| `college-hub.png` | 1839 × 858 | 137 kB | 618 × 347 |
| `laxus-ai.png` | 1608 × 1005 | 183 kB | 484 × 302 |
| `laxus-lab.png` | 1440 × 900 | 167 kB | 618 × 347 |
| `laxus-studio.png` | 1440 × 900 | 129 kB | 484 × 302 |
| `eisss-crm.jpg` | 1440 × 900 | 151 kB | 618 × 347 |
| `eisss-website.jpg` | 1200 × 360 | 124 kB | 618 × 347 |
| `hinigram.jpg` | 1530 × 846 | 88 kB | 618 × 347 |
| `notion-relaunch.jpg` | 1307 × 727 | 81 kB | 618 × 347 |
| `pcpug-forum.jpg` | 1320 × 771 | 62 kB | 618 × 347 |
| `amarra.jpg` | 825 × 398 | 36 kB | 618 × 347 |
| `campus-courtyard.webp` | 2000 × 1500 | 102 kB | 1430 × 900 |
| `campus-night.webp` | 2000 × 1500 | 96 kB | 1430 × 1080 |
| `campus-dusk.webp` | 1500 × 2000 | 78 kB | 1430 × 900 |
| `graduation.webp` | 2000 × 1122 | 106 kB | 723 × 579 |
| `graduation-caps.webp` | 1130 × 655 | 27 kB | 493 × 286 |

Case studies show the project pictures larger than this table does. On a 2x screen nothing is large enough to be worth shrinking, so the only saving is in how the files are packed.

## What changed, and what each change did

| Change | Measured on its own |
| --- | --- |
| **ASCII pictures** (`carousel.js`). The picture is decoded from a blob, off the main thread. The drawing stays in memory rather than on the GPU, so reading it back does not stall. It is packed as lossless WebP, which Chromium does on another thread. | Main-thread time for ten pictures: 224 ms [208–243] to 79.9 ms [73.4–93.9]; at 4x, 740 ms to 313 ms. In the phone scroll, going back to the old code raises the worst frame from 38.9 to 83.4 ms, and from 131 to 172 ms at 4x. In the picture compared, no pixel differs by more than 1 level in 255. |
| **Ice** (`penguin.js`). The ice under the ring drifts by `text-indent`, which lays it out on every frame. It now rests while it is off the screen. | Phone scroll, old code against new: 1,472 against 520 layouts, 173 against 83 ms of layout. At 4x, 549 against 339 ms. |
| **Scroll loop** (`flex.js`). The scroll position and window height are read once per frame, not once per component, and open dialogs are found without searching the document. | Script time over a desktop scroll: 360 ms [323–377] to 272 ms [215–281]. At 4x, 1,230 to 1,084 ms. No clear change in frame times by itself. |
| **Launch field** (`field.js`). The shader is built without blocking the page. At rest the loop sleeps between its 30 drawings a second. | Script time while loading, desktop: 72.7 ms [69.3–79.6] to 61.0 ms [58.3–64.3]; phone: 308 to 255 ms. The sleep saves nothing visible until the masthead dot stops asking for frames. |
| **LAXUS panel** (`laxus.js`). It is drawn only while in view, and sleeps between drawings. Resizing it used to start a second loop beside the first; it no longer does. | No reliable difference in loading. Kept for the loop fix and because it stops drawing a hidden canvas. |
| **WebP screenshots** (`assets/projects/images/`). Lossless copies of the four PNG files, checked to be identical pixel for pixel. | 617 kB to 267 kB. No effect until `content.js` and `laxus-data.js` point to them. |

## Proposed, not applied here

These touch files outside this round of work. Together they make the "with proposals" column.

1. **`styles.css`, the breathing dot.** `breathe` animates `box-shadow`, which cannot run on the compositor, so a 6 px dot makes the whole page produce frames all the time. A pseudo-element that scales from 1 to 2.667 and fades from 0.55 to 0 draws the same ring. Compared at six points of the cycle at 2x, the two look the same. This is the largest saving found.
2. **`content.js` and `laxus-data.js`, the WebP copies.** Point the seven `.png` paths to `.webp`, then delete the PNG files. This saves 350 kB, and about 700 ms of the phone's load event.
3. **`work.css` and `penguin.js`, the ice.** Move the drift from `text-indent` to a `transform` on an inner element, so it is also cheap while on screen.

## Tried and dropped

- **Measuring less when a scroll starts** (`flex.js`). This was the first suspect. Profiling put it at about 0.5 ms over a whole-page scroll, so it was left alone.
- **Running the bend after the menu update in each frame** (`flex.js`). About 8% fewer layouts, and no frame-time change outside the noise.
- **`defer` on the scripts, and a high-priority preload for the logo** (`index.html`). Neither improved the first or largest paint on desktop. On the phone the largest paint was later with each: 1,856 ms without, 2,100 ms with `defer`, 2,136 ms with the preload.
- **Asking for `document.fonts.ready` later** (`laxus.js`). `laxus.js` dropped from about 43 to 2.4 ms, but the same layout then landed on `script.js`: 87.1 ms in total before, 89.2 ms after. Reverted.
- **Skipping repeated colour changes in the ASCII drawing** (`carousel.js`). 103 to 99.2 ms, with overlapping ranges.
- **Converting the JPEG files.** WebP at quality 90 would save roughly a third on most of them, but it compresses an already compressed picture again. One file, `pcpug-forum.jpg`, came out larger.

## Limits

- One fast machine, one browser. A 4x slower CPU is not a phone, and says nothing about a phone's GPU.
- Safari and Firefox were not tested. Other browsers may pack WebP on the main thread or with small losses; where WebP is not supported, the browser falls back to PNG.
- The number of runs is small, from 3 to 7. Medians hide rare events, and "worst frame" is one frame per run.
- Three page loads crashed the browser tab during testing, all with a throttled network. Two were of the changed page; the version was not recorded for the first. The cause is not known. A repeat of 330 loads of the changed page and 330 of the original gave no crash in either, and neither did more than 6,000 ASCII drawings with the new code. No crash of the original was recorded, so a link to the changes cannot be ruled out.

## After the final merge

Measured again once the calmer scroll, the new ring, the longer text decoding and the requested changes were merged. Method: a scripted scroll of the whole page in 4 seconds at 1440 x 900 with a 4x slower CPU, versions run in alternation, other work running on the machine. This is a different script from the one above, so compare only within this table. Each cell is the median of the runs, with the range.

| Version | Median frame | p95 frame | Worst frame | Runs |
|---|---|---|---|---|
| Before the performance work | 16.5 ms (14–22) | 48.5 ms (48–60) | 168 ms (164–178) | 4 |
| Performance branch alone | 16 ms (14–18) | 46 ms (44–49) | 118 ms (115–123) | 5 |
| Final merge | 21 ms (19–23) | 58 ms (47–59) | 124 ms (121–133) | 5 |

The "before" runs come from an earlier session of the same script. The final merge is about 5 ms slower on the median frame than the performance branch alone. A run without the longer text decoding was close to the performance branch, so most of that is the decoding, which now covers paragraphs and labels as well as headings. It was kept: it is part of the site's character, and it runs once per text.

A crash probe loaded the page and opened the ring 30 times without a crash. Three tab crashes seen earlier in testing remain unexplained.
