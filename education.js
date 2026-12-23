/* ==========================================================================
   Education: the campus. It opens on the courtyard; the switch wipes to another
   photograph behind a band of the same picture drawn in ASCII. The wipe only
   moves layers (two sliding windows whose contents slide back by the same
   amount), so the browser runs it off the main thread and nothing is repainted.
   With reduced motion the picture changes at once.
   ========================================================================== */
(() => {
  "use strict";

  const scene = document.querySelector(".edu-scene");
  if (!scene) return;
  const BAND = 20; // the width of the ASCII band, in % of the screen
  const WIPE = { duration: 1100, easing: "cubic-bezier(0.45, 0, 0.15, 1)", fill: "both" };
  const frames = [...scene.querySelectorAll(".edu-frame")].map((el) => ({
    el,
    photo: el.querySelector(".edu-frame__photo"),
    ascii: el.querySelector(".edu-frame__ascii"),
  }));
  const group = scene.querySelector(".segmented");
  const picks = [...group.querySelectorAll("button")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /** Slides a window in from the left while its picture stays still on screen. */
  const slide = (img, from, to) => {
    const x = (v) => ({ transform: `translate3d(${v}%, 0, 0)` });
    const pane = img.parentElement; // the picture's own full-size layer
    return [pane.parentElement.animate([x(from), x(to)], WIPE), pane.animate([x(-from), x(-to)], WIPE)];
  };

  let current = picks.findIndex((b) => b.getAttribute("aria-pressed") === "true");
  let running = [];
  let next = null; // picked while a wipe was still running
  const stack = () => frames.forEach((f, i) => f.el.classList.toggle("is-on", i === current));

  const wipeTo = async (n) => {
    const { el, photo, ascii } = frames[n];
    await photo.decode().catch(() => {}); // so the first frame does not wait for the picture
    el.classList.add("is-arriving");
    // The ASCII runs ahead, and the photograph follows over it.
    running = [...slide(ascii, -100, BAND), ...slide(photo, -100 - BAND, 0)];
    if (next !== null) hurry();
    await Promise.all(running.map((a) => a.finished)).catch(() => {});
    current = n;
    stack();
    el.classList.remove("is-arriving");
    running.forEach((a) => a.cancel());
    running = [];
  };
  const hurry = () => running.forEach((a) => a.updatePlaybackRate(3));

  let busy = false;
  const show = async (n) => {
    picks.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    window.moveThumb?.(group);
    if (reduce.matches && !busy) {
      current = n;
      return stack();
    }
    next = n;
    if (busy) return hurry(); // finish this wipe quickly, then do the new one
    busy = true;
    while (next !== null && next !== current) {
      const to = next;
      next = null;
      await wipeTo(to);
    }
    next = null;
    busy = false;
  };
  picks.forEach((b, i) => b.addEventListener("click", () => show(i)));

  /** Draws the ASCII copies, one after the other, once the section is close. */
  const drawAscii = async () => {
    for (const { photo, ascii } of frames) {
      await photo.decode().catch(() => {});
      // The whole picture on a grid of its own shape, so it lines up with the photograph.
      const tall = photo.naturalHeight > photo.naturalWidth;
      const grid = { W: (tall ? 125 : 150) * 12, H: (tall ? 100 : 67) * 20, cw: 12, ch: 20, lift: true };
      const url = await window.LxsRing?.asciiImage(photo.getAttribute("src"), "center", grid);
      if (!url) return; // from file:// there is no ASCII, and the photographs wipe alone
      ascii.src = url;
      await ascii.decode().catch(() => {});
      ascii.hidden = false;
    }
  };
  new IntersectionObserver(
    ([entry], io) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      for (const { photo } of frames) photo.loading = "eager";
      if (!reduce.matches) drawAscii();
    },
    { rootMargin: "100% 0px" },
  ).observe(scene);
})();
