/* ==========================================================================
   One body. Every component on the page is a link in the same chain: a scroll
   bends them all along one curve and pulls them apart a little, and they swing
   back into line together. At rest nothing is transformed, so text stays sharp.
   Reduced motion turns it off.
   ========================================================================== */
(() => {
  "use strict";

  const LINKS =
    ".launch-title, .launch-signature, .launch-row, .launch-caption, .section-head, .pf-about, .pf-card, .pf-readout li, " +
    ".work-controls, .work-hint, .project, .ring__stage, .ring__floor, .ring__now, .shot, .timeline__item, .proof, .edu-copy, .edu-picks, " +
    ".edu-grad__copy, .edu-grad img, .lx-unveil__text, .lx-latin, .lx-phil__line, .lx-tabs, .lx-council__list, .lx-products, " +
    ".lx-principle, .contact > :not(.contact__grid)";
  const SWAY = 10; // px sideways, in the middle of the curve
  const TURN = 0.4; // degrees, at its ends
  const STRETCH = 26; // px apart, top to bottom
  const STIFF = 120, DAMP = 20; // settles without swinging back and forth

  const main = document.querySelector("main");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let links = [];
  let bend = 0, rate = 0; // the curve, from -1 to 1, and how fast it is changing
  let lastY = scrollY, lastT = 0, frame = 0;
  const dialogs = [...document.querySelectorAll("dialog")];

  /** Page positions, read while nothing is bent. */
  function measure() {
    links = [...main.querySelectorAll(LINKS)].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, y: r.top + scrollY + r.height / 2, h: r.height, bent: false };
    });
  }
  const straighten = () => links.forEach((l) => l.bent && ((l.el.style.transform = ""), (l.bent = false)));

  function tick(now) {
    frame = 0;
    const dt = Math.min(0.032, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    // Read once, before anything is written: each read after a write would lay the page out again.
    const top = scrollY, screen = innerHeight;
    const speed = (top - lastY) / screen / dt; // screens a second
    lastY = top;
    const pull = Math.tanh(speed / 3);
    rate += ((pull - bend) * STIFF - rate * DAMP) * dt;
    bend += rate * dt;
    if (reduce.matches || dialogs.some((d) => d.open) || (Math.abs(bend) < 0.002 && Math.abs(rate) < 0.02 && !speed)) {
      bend = rate = 0;
      return straighten();
    }
    for (const l of links) {
      const y = l.y - top;
      if (y + l.h / 2 < -200 || y - l.h / 2 > screen + 200) {
        if (l.bent) (l.el.style.transform = ""), (l.bent = false);
        continue;
      }
      const at = Math.min(1, Math.max(0, y / screen));
      const x = Math.sin(at * Math.PI) * bend * SWAY;
      const turn = Math.cos(at * Math.PI) * bend * -TURN;
      l.el.style.transform = `translate3d(${x.toFixed(2)}px, ${((at - 0.5) * Math.abs(bend) * STRETCH).toFixed(2)}px, 0) rotate(${turn.toFixed(3)}deg)`;
      l.bent = true;
    }
    frame = requestAnimationFrame(tick);
  }

  addEventListener("scroll", () => {
    if (frame || reduce.matches) return;
    measure(); // everything is straight here, and things may have moved since
    lastT = performance.now() - 16;
    frame = requestAnimationFrame(tick);
  }, { passive: true });
})();
