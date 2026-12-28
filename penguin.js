/* ==========================================================================
   Pengwy, the ASCII penguin who lives on the ice under the ring.

   Pengwy waddles about and blinks. Spin the ring hard and Pengwy belly-slides with
   it, off one edge and back in from the other, like the ring itself. When a
   project settles under the scan line Pengwy reads its name out. Click Pengwy for
   a word. The footer button, or P while the ring has focus, starts a parade.
   ========================================================================== */
(() => {
  "use strict";

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // Facing right. Each frame is the same size, so swapping frames never shifts.
  const FRAMES = {
    stand: ["   ___   ", "  (o >)  ", " /(   )\\ ", "  (___)  ", "  _/ \\_  "],
    walkA: ["   ___   ", "  (o >)  ", " /(   )\\ ", "  (___)  ", "  /   >  "],
    walkB: ["   ___   ", "  (o >)  ", " /(   )\\ ", "  (___)  ", "  <   \\  "],
    blink: ["   ___   ", "  (- >)  ", " /(   )\\ ", "  (___)  ", "  _/ \\_  "],
    wave: ["   ___   ", "  (^ >)  ", " \\(   )/ ", "  (___)  ", "  _/ \\_  "],
    slide: ["         ", "         ", "    ___  ", " __(o >) ", "(______) "],
  };
  const SWAP = { "(": ")", ")": "(", "<": ">", ">": "<", "/": "\\", "\\": "/" };
  const mirror = (lines) => lines.map((l) => [...l].reverse().map((c) => SWAP[c] ?? c).join(""));
  const frame = (name, left) => (left ? mirror(FRAMES[name]) : FRAMES[name]).join("\n");

  const QUIPS = [
    "hi. i'm pengwy, the intern.",
    "i can't fly. this ring can spin forever though.",
    "everything left of the line is ascii. i checked.",
    "zero frameworks were harmed making this site.",
    "try flicking the ring. really hard.",
    "i run on vanilla js and fish.",
    "psst. press P.",
  ];

  /** Types text into a bubble, a character at a time, then hides it. */
  function speaker(bubble) {
    let timer = 0;
    let hide = 0;
    return (text, hold = 2600) => {
      clearInterval(timer);
      clearTimeout(hide);
      bubble.hidden = false;
      bubble.classList.add("is-on");
      if (reduce.matches) {
        bubble.textContent = text;
      } else {
        let i = 0;
        bubble.textContent = "";
        timer = setInterval(() => {
          bubble.textContent = text.slice(0, ++i) + (i < text.length ? "▌" : "");
          if (i >= text.length) clearInterval(timer);
        }, 28);
      }
      hide = setTimeout(() => bubble.classList.remove("is-on"), hold + text.length * 28);
    };
  }

  function mount(floor, { onSpeak } = {}) {
    const pip = floor.querySelector(".pip");
    const art = pip.querySelector(".pip__art");
    const trail = pip.querySelector(".pip__trail");
    const say = speaker(pip.querySelector(".pip__bubble"));
    const ice = floor.querySelector(".ice");
    if (ice) {
      const run = document.createElement("span"); // the part that drifts
      run.textContent = "~ - = ~ . - ~ = - . ~ ".repeat(40);
      ice.replaceChildren(run);
    }

    let x = 0.3; // across the floor, 0 to 1
    let left = false;
    let mode = "stand"; // stand | walk | slide | wave
    let goal = 0.6;
    let restUntil = 0;
    let spin = 0;
    let slideUntil = 0;
    let quip = 0;
    let lastT = performance.now();
    let stepClock = 0;
    let blinkAt = performance.now() + 2500;
    let waveUntil = 0;

    const draw = (name) => {
      const text = frame(name, left);
      if (art.textContent !== text) art.textContent = text;
    };

    // Measured when it changes, not on every frame.
    let width = floor.clientWidth || 1;
    new ResizeObserver(([e]) => (width = e.contentRect.width || 1)).observe(floor);
    let raf = 0;
    let visible = false;
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };
    // Pengwy only moves while someone can see it.
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    }).observe(floor);

    const loop = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const still = reduce.matches;

      if (!still && Math.abs(spin) > 2.4) {
        // The ring is flying: slide with the cards, wrapping round the edges.
        mode = "slide";
        slideUntil = now + 600;
        left = spin > 0;
        x += (left ? -1 : 1) * Math.min(1.6, Math.abs(spin) / 9) * dt;
        if (x < -0.06) x = 1.06;
        if (x > 1.06) x = -0.06;
      } else if (now < slideUntil) {
        mode = "slide";
      } else if (now < waveUntil) {
        mode = "wave";
      } else if (!still && now > restUntil) {
        mode = "walk";
        const dir = Math.sign(goal - x);
        left = dir < 0;
        x += dir * (46 / width) * dt;
        stepClock += dt;
        if (Math.abs(goal - x) < 0.01) {
          mode = "stand";
          restUntil = now + 1200 + Math.random() * 3200;
          goal = 0.12 + Math.random() * 0.76;
        }
      } else {
        mode = "stand";
      }

      let name = mode;
      if (mode === "walk") name = Math.floor(stepClock * 5) % 2 ? "walkA" : "walkB";
      if (mode === "stand" && now > blinkAt) {
        name = "blink";
        if (now > blinkAt + 140) blinkAt = now + 2200 + Math.random() * 3400;
      }
      draw(name);
      pip.style.setProperty("--x", `${(x * 100).toFixed(2)}%`);
      pip.dataset.mode = mode;
      const trace = mode === "slide" ? (left ? "  ~~~" : "~~~  ") : "";
      if (trail.textContent !== trace) trail.textContent = trace;
      trail.dataset.side = left ? "right" : "left";
      wake();
    };
    draw("stand");

    pip.querySelector(".pip__body").addEventListener("click", () => {
      waveUntil = performance.now() + 1400;
      pip.classList.remove("is-hopping");
      void pip.offsetWidth;
      pip.classList.add("is-hopping");
      const line = QUIPS[quip++ % QUIPS.length];
      say(line);
      onSpeak?.(line);
    });

    let settleTimer = 0;
    return {
      /** How fast the ring turns, in cards a second. */
      spin(v) {
        spin = v;
      },
      /** A new project under the scan line. Pengwy reads it once the ring has settled. */
      announce(project) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          if (Math.abs(spin) < 0.3) say(`> now viewing: ${project.title.toLowerCase()}`, 1800);
        }, 650);
      },
      say,
    };
  }

  /** A line of penguins waddles across the bottom of the screen. The leader carries the flag. */
  function parade() {
    if (document.querySelector(".parade")) return;
    const box = document.createElement("div");
    box.className = "parade";
    box.setAttribute("aria-hidden", "true");
    const count = 7;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("pre");
      p.className = "parade__pip";
      p.style.setProperty("--d", `${i * 0.42}s`);
      p.style.setProperty("--n", count - 1 - i);
      p.dataset.lead = i === 0 ? "1" : "";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    const pips = [...box.children];
    let t = 0;
    const step = () => {
      t++;
      pips.forEach((p, i) => {
        const f = FRAMES[(t + i) % 2 ? "walkA" : "walkB"].join("\n");
        p.textContent = (i === 0 ? flag.join("\n") + "\n" : "\n\n\n") + f;
      });
    };
    const flag = ["  [make it happen]", "   |", "   |"];
    step();
    // With reduced motion they stand in line instead of walking past.
    const walk = reduce.matches ? 0 : setInterval(step, 180);
    const life = reduce.matches ? 2500 : 9000;
    setTimeout(() => {
      clearInterval(walk);
      box.remove();
    }, life);
  }

  // P works while the ring, Pengwy or the footer button has focus. A page-wide letter
  // key would fire by accident for people who use voice control.
  addEventListener("keydown", (e) => {
    if ((e.key !== "p" && e.key !== "P") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.("#ring, [data-parade]")) parade();
  });

  window.LxsPengwy = { mount, parade };
})();
