/* ==========================================================================
   Scene to scene. Someone who stops with a seam between two sections on the
   screen is carried the rest of the way, in the direction they were going.
   It only acts on a seam: inside a tall section the page scrolls as usual.
   It never pulls back, any new input takes over, and reduced motion turns it off.
   ========================================================================== */
(() => {
  "use strict";

  const COMMIT = 0.35; // how much of the screen the next scene must fill first
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = [...document.querySelectorAll("main > section")];
  const KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", " "]);

  let armed = false; // the visitor moved the page, not a link or this script
  let touching = false;
  let from = scrollY;
  let direction = 0;
  let carrying = false; // this script is moving the page

  /* A wheel notch does not end a smooth scroll in every browser, and is lost while one
     runs. So new input ends the carry here: the page stops, and `way` is where it goes next.
     More of the same way lets it run on. */
  const letGo = (way = 0) => {
    if (!carrying || way === direction) return;
    carrying = false;
    const y = scrollY;
    // Firefox ignores a move to where the page already is, and glides on. So there and back.
    scrollTo({ top: y - 1, behavior: "instant" });
    scrollTo({ top: y, behavior: "instant" });
    from = y; // so stopping does not count as moving on
    if (way) direction = way;
  };
  const arm = (way) => {
    letGo(way);
    armed = true;
  };
  addEventListener("wheel", (e) => !e.ctrlKey && arm(Math.sign(e.deltaY)), { passive: true });
  addEventListener("touchstart", () => {
    letGo();
    touching = true;
  }, { passive: true });
  addEventListener("touchmove", () => arm(), { passive: true });
  for (const type of ["touchend", "touchcancel"])
    addEventListener(type, (e) => {
      touching = e.touches.length > 0;
      if (armed) wait();
    }, { passive: true });
  addEventListener("keydown", (e) => {
    if (KEYS.has(e.key) && !e.target.closest("input, textarea, [role=tab], .ring__stage, dialog"))
      arm(e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey) ? -1 : 1);
  });
  // A link, the scrollbar or a drag: the visitor chose the place.
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    letGo();
    armed = false;
  }, { passive: true });
  addEventListener("click", () => (armed = false), true);

  function settle() {
    carrying = false; // it has arrived, or the page has rested
    if (!armed || touching || reduce.matches || innerHeight < 480 || document.querySelector("dialog[open]")) return;
    armed = false;
    const screen = innerHeight;
    // The seam is the top edge of a scene that is partly on the screen.
    const seam = scenes.map((s) => s.getBoundingClientRect().top).find((top) => top > 1 && top < screen - 1);
    if (seam === undefined) return;
    const down = direction > 0;
    const crossed = (down ? screen - seam : seam) / screen;
    if (crossed < COMMIT) return;
    carrying = true;
    scrollBy({ top: down ? seam : seam - screen, behavior: "smooth" });
  }

  let timer = 0;
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(settle, 140);
  };
  addEventListener("scroll", () => {
    if (scrollY !== from) direction = Math.sign(scrollY - from);
    from = scrollY;
    if (armed || carrying) wait();
  }, { passive: true });
})();
