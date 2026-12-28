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

  const arm = () => (armed = true);
  addEventListener("wheel", (e) => !e.ctrlKey && arm(), { passive: true });
  addEventListener("touchstart", () => (touching = true), { passive: true });
  addEventListener("touchmove", arm, { passive: true });
  for (const type of ["touchend", "touchcancel"])
    addEventListener(type, (e) => {
      touching = e.touches.length > 0;
      if (armed) wait();
    }, { passive: true });
  addEventListener("keydown", (e) => {
    if (KEYS.has(e.key) && !e.target.closest("input, textarea, [role=tab], .ring__stage, dialog")) arm();
  });
  // A link, the scrollbar or a drag: the visitor chose the place.
  addEventListener("pointerdown", (e) => e.pointerType === "mouse" && (armed = false), { passive: true });
  addEventListener("click", () => (armed = false), true);

  function settle() {
    if (!armed || touching || reduce.matches || innerHeight < 480 || document.querySelector("dialog[open]")) return;
    armed = false;
    const screen = innerHeight;
    // The seam is the top edge of a scene that is partly on the screen.
    const seam = scenes.map((s) => s.getBoundingClientRect().top).find((top) => top > 1 && top < screen - 1);
    if (seam === undefined) return;
    const down = direction > 0;
    const crossed = (down ? screen - seam : seam) / screen;
    if (crossed < COMMIT) return;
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
    if (armed) wait();
  }, { passive: true });
})();
