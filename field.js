/* ==========================================================================
   The launch field. Ported from the LXS design system's launch screen
   (launch/source/field.ts and launch-layout.ts).

   One WebGL2 fragment shader on one canvas. The canvas is a grid of
   character cells. Each cell's character and brightness come from slow noise,
   the artwork's luminance, quiet zones behind the text and the pointer's
   ripples. Under the pointer the characters change.

   Everything in the launch section sits on the same character grid: the
   field publishes the cell size (--cw, --ch) and where the content starts
   (--col, --row) as CSS variables on the section.
   ========================================================================== */
(() => {
  "use strict";

  const GLYPHS = " .,:-~=+*xo#%@";
  const GLYPH_FONT = "'Geist Mono Variable', Consolas, monospace";
  const MAX_QUIET = 3;
  const MAX_RIPPLES = 6;
  const MAX_FIELD_PIXELS = 5_200_000;
  const FIGURE_SCALE = 1.15;
  const MARK_ASPECT = 662 / 194;
  const RIPPLE_LIFE = 1500;
  const RIPPLE_REACH = 210;
  const INTRO_MS = 1100;
  const ART_FADE_MS = 1400;

  const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));

  /* Layout ---------------------------------------------------------------- */

  /** Distance between dots. Finer in a small window so the figure keeps its detail. */
  function dotPitch(w, h) {
    const p = Math.min(w, h) / 124;
    return Math.round(Math.min(11, Math.max(6, p)) * 2) / 2;
  }
  /** One character cell: a monospace box, taller than wide. */
  function cellSize(w, h) {
    const cw = Math.round(dotPitch(w, h) * 1.2);
    return { w: cw, h: Math.round(cw * 1.75) };
  }
  function fieldScale(w, h, dpr) {
    const fit = Math.sqrt(MAX_FIELD_PIXELS / Math.max(1, w * h));
    return Math.max(0.5, Math.min(dpr, 2, fit));
  }
  /** A cell rounded to whole canvas pixels, so every character lands on the pixel grid. */
  function snapCell(cell, scale) {
    return { w: Math.max(4, Math.round(cell.w * scale)) / scale, h: Math.max(6, Math.round(cell.h * scale)) / scale };
  }

  /** Where the mark, signature, action and caption sit, counted in cells. */
  function launchGrid(view, cell) {
    const { w: cw, h: ch } = cell;
    const narrow = view.w < 720;
    const markRows = Math.max(3, Math.round(clamp(narrow ? 44 : 60, Math.min(view.w * (narrow ? 0.15 : 0.086), view.h * 0.18), 200) / ch));
    const markW = markRows * ch * MARK_ASPECT;
    const textScale = cw <= 7 ? 1.5 : 1;
    const line = Math.ceil(textScale);
    const rows = Math.floor(view.h / ch);
    const block = markRows + 1 + line * (narrow ? 2 : 1) + 3 + line;
    const col = Math.round(clamp(narrow ? 20 : 40, view.w * 0.086, 300) / cw);
    // Phones: the text sits in the upper part and the figure rises below it.
    const row = narrow
      ? Math.max(Math.ceil(96 / ch), Math.round(rows * 0.2))
      : Math.max(Math.ceil(88 / ch), Math.round((rows - block) / 2) - 1);
    const edge = clamp(24, view.w * 0.026, 44);
    const captionRows = line + 2;
    return {
      cw, ch, col, row, markRows, markW, textScale, line,
      captionCol: Math.round(edge / cw),
      captionRow: rows - captionRows - Math.max(1, Math.round(edge / ch)),
    };
  }

  /**
   * The box the artwork fills. Wide screens put its focus right of the text.
   * Phones lift the text and set the figure's focus low and to the right.
   */
  function placeFigure(view, text, art) {
    if (view.w < 720 || view.h > view.w * 1.1) {
      const h = Math.max(360, Math.min(view.h * 0.7, view.w * 1.25));
      const w = (h * art.width) / art.height;
      const fx = view.w * 0.6;
      const fy = Math.min(view.h - 120, Math.max(view.h * 0.66, (text ? text.y + text.h : 0) + h * 0.2));
      return { x: fx - art.focusX * w, y: fy - art.focusY * h, w, h };
    }
    const h = view.h * FIGURE_SCALE;
    const w = (h * art.width) / art.height;
    const reach = art.focusRadius * w;
    let fx = view.w * 0.68;
    if (text) fx = Math.max(fx, text.x + text.w + reach * 1.25);
    fx = Math.min(fx, view.w - reach * 0.9);
    return { x: fx - art.focusX * w, y: view.h * 0.5 - art.focusY * h, w, h };
  }

  /** Boxes where the dots stand down: behind the title and action, and behind the caption. */
  function quietZones(view, text, caption, pitch) {
    const zones = [];
    if (text) {
      const pad = pitch * 2;
      zones.push({
        rect: { x: text.x - pad, y: text.y - pad, w: text.w + pad * 2, h: text.h + pad * 2 },
        feather: Math.max(pitch * 22, view.w * 0.1),
        floor: 0.4,
      });
    }
    if (caption) zones.push({ rect: caption, feather: pitch * 10, floor: 0.35 });
    return zones;
  }

  /* Ripples --------------------------------------------------------------- */

  function rippleAt(r, now) {
    const a = (now - r.born) / RIPPLE_LIFE;
    if (a < 0 || a >= 1) return { radius: 0, amp: 0 };
    const out = 1 - (1 - a) ** 3;
    const rise = Math.min(1, a / 0.08);
    return { radius: RIPPLE_REACH * out, amp: r.strength * rise * (1 - a) ** 2 };
  }
  const liveRipples = (list, now) => list.filter((r) => now - r.born < RIPPLE_LIFE);
  /** A moving pointer drops a ripple at most every 110 ms and 26 px. A press always lands. */
  function pushRipple(list, x, y, now, contact) {
    const live = liveRipples(list, now);
    const last = live.at(-1);
    if (last && !contact) {
      if (Math.hypot(x - last.x, y - last.y) < 26 || now - last.born < 110) return live;
    }
    live.push({ x, y, born: now, strength: contact ? 1 : 0.62 });
    return live.slice(-MAX_RIPPLES);
  }
  const glowEnergy = (prev, dt, moved) => Math.min(1, prev * Math.exp(-Math.max(0, dt) / 520) + moved / 260);

  /* The shader -------------------------------------------------------------- */

  const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uScale;
uniform vec2 uCell;
uniform sampler2D uGlyphs;
uniform float uGlyphCount;
uniform float uTime;
uniform sampler2D uTex;
uniform vec4 uFig;
uniform float uArt;
uniform float uLod;
uniform vec4 uQuiet[${MAX_QUIET}];
uniform vec2 uQuietFx[${MAX_QUIET}];
uniform vec4 uRipple[${MAX_RIPPLES}];
uniform vec3 uPointer;
uniform float uIntro;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float sdBox(vec2 p, vec4 r) {
  vec2 d = abs(p - (r.xy + r.zw * 0.5)) - r.zw * 0.5;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
void main() {
  vec2 view = uRes / uScale;
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  vec2 cell = floor(p / uCell);
  vec2 c = (cell + 0.5) * uCell;
  float grain = hash(cell + 17.0);

  // The field breathes: two slow layers of noise and a small pulse per dot.
  float n = vnoise(c / 260.0 + vec2(uTime * 0.045, -uTime * 0.028)) * 0.62
          + vnoise(c / 90.0 - vec2(uTime * 0.06, uTime * 0.037)) * 0.38;
  float pulse = 0.5 + 0.5 * sin(uTime * 0.8 + grain * 6.2832);
  float base = 0.045 + 0.1 * n * n + 0.022 * pulse;

  // The artwork. Its faint parts break into scattered dots, so its edges dissolve.
  float lum = 0.0;
  vec2 uv = (c - uFig.xy) / uFig.zw;
  if (uArt > 0.0 && uv.x > 0.0 && uv.y > 0.0 && uv.x < 1.0 && uv.y < 1.0) {
    lum = textureLod(uTex, uv, uLod).r;
    lum = pow(max(0.0, lum - 0.015), 0.56);
  }
  float cut = grain * 0.2;
  float body = lum * smoothstep(cut - 0.03, cut + 0.09, lum) * uArt;

  // Ripples stir the characters and reveal the artwork; a glow follows the pointer.
  float ring = 0.0;
  float reveal = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipple[i];
    if (r.w <= 0.0) continue;
    float d = distance(c, r.xy);
    float k = (d - r.z) / 30.0;
    ring += r.w * exp(-k * k);
    reveal += r.w * smoothstep(r.z + 26.0, r.z - 70.0, d);
  }
  float pd = distance(c, uPointer.xy);
  float glow = uPointer.z * exp(-(pd * pd) / (2.0 * 105.0 * 105.0));
  reveal = clamp(reveal * 0.85 + glow, 0.0, 1.0);
  ring = min(ring, 1.2);

  float rest = body * (1.0 - 0.3 * body) * 0.52 * (0.86 + 0.28 * n);
  float size = base * (1.0 + ring * 0.9 + glow * 0.5) + ring * 0.05 + rest + reveal * pow(body, 1.3) * 0.42;
  float tone = body * (0.5 + 0.5 * reveal) + ring * 0.12 + glow * 0.1;
  float k = 1.0;

  for (int i = 0; i < ${MAX_QUIET}; i++) {
    vec4 q = uQuiet[i];
    if (q.z <= 0.0) continue;
    float f = uQuietFx[i].x;
    float round = min(f * 0.6, min(q.z, q.w) * 0.5);
    float t = smoothstep(-0.25 * f, f, sdBox(c, vec4(q.xy + round, q.zw - round * 2.0)) - round);
    k *= mix(uQuietFx[i].y, 1.0, t);
  }

  // A soft fall-off to the edges, and a longer one at the bottom into the page.
  vec2 e = min(c, view - c) / (uCell.x * 9.0);
  k *= 0.5 + 0.5 * smoothstep(0.0, 1.0, min(e.x, e.y));
  k *= smoothstep(0.0, 0.22, 1.0 - c.y / view.y);

  // Arriving: dots form out of the black, a few at a time.
  k *= smoothstep(0.0, 1.0, uIntro * 1.5 - grain * 0.5);

  float strength = clamp(size * k, 0.0, 1.0);
  float stir = clamp(ring * 0.9 + glow * 1.1, 0.0, 1.0) * k * k;
  float pick = clamp(pow(strength, 0.85) * 1.12, 0.0, 0.999);
  float flip = hash(cell + floor(uTime * 11.0 + grain * 7.0) * 3.7);
  if (flip < stir * 0.75) {
    float other = hash(cell * 1.7 + floor(uTime * 11.0 + grain * 7.0));
    pick = clamp(mix(pick, 0.25 + other * 0.75, 0.8), 0.0, 0.999);
  }
  float index = floor(pick * uGlyphCount);
  vec2 g = fract(p / uCell);
  float ink = index < 1.0 ? 0.0 : texture(uGlyphs, vec2((index + g.x) / uGlyphCount, g.y)).r;
  float bright = mix(0.22, 0.92, clamp(tone + strength * 0.35, 0.0, 1.0)) * mix(0.5, 1.0, k);
  outColor = vec4(vec3(0.82, 0.835, 0.87) * bright * ink, 1.0);
}`;

  function createRenderer(canvas) {
    let gl = null;
    try {
      gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    } catch { return null; }
    if (!gl) return null;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Launch field shader failed:", gl.getProgramInfoLog(program), gl.getShaderInfoLog(fs));
      return null;
    }
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    const u = (n) => gl.getUniformLocation(program, n);
    const loc = {
      res: u("uRes"), scale: u("uScale"), cell: u("uCell"), glyphs: u("uGlyphs"), glyphCount: u("uGlyphCount"),
      time: u("uTime"), tex: u("uTex"), fig: u("uFig"), art: u("uArt"), lod: u("uLod"), quiet: u("uQuiet"),
      quietFx: u("uQuietFx"), ripple: u("uRipple"), pointer: u("uPointer"), intro: u("uIntro"),
    };

    // A black 1×1 texture stands in until the artwork arrives.
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    gl.uniform1i(loc.tex, 0);

    // The characters, drawn once per cell size into a strip the shader reads.
    const glyphTexture = gl.createTexture();
    const strip = document.createElement("canvas");
    let stripKey = "";
    let scale = 1, pitch = 8, figW = 0, texW = 0, lastCell = { w: 8, h: 14 };
    const drawGlyphs = (cellW, cellH) => {
      const gw = Math.max(4, Math.round(cellW * scale));
      const gh = Math.max(6, Math.round(cellH * scale));
      const key = `${gw}x${gh}`;
      if (key === stripKey) return;
      stripKey = key;
      strip.width = gw * GLYPHS.length;
      strip.height = gh;
      const ctx = strip.getContext("2d");
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, strip.width, strip.height);
      ctx.fillStyle = "#fff";
      ctx.font = `600 ${Math.round(gh * 0.86)}px ${GLYPH_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < GLYPHS.length; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(i * gw, 0, gw, gh);
        ctx.clip();
        ctx.fillText(GLYPHS[i], i * gw + gw / 2, gh / 2 + gh * 0.04);
        ctx.restore();
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, glyphTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, strip);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE0);
    };
    gl.uniform1i(loc.glyphs, 1);
    gl.uniform1f(loc.glyphCount, GLYPHS.length);
    const quietBuf = new Float32Array(MAX_QUIET * 4);
    const quietFxBuf = new Float32Array(MAX_QUIET * 2);
    const rippleBuf = new Float32Array(MAX_RIPPLES * 4);
    const setLod = () => {
      const texels = figW > 0 && texW > 0 ? (pitch * texW) / figW : 1;
      gl.uniform1f(loc.lod, Math.max(0, Math.log2(Math.max(1, texels)) - 0.5));
    };

    return {
      get scale() { return scale; },
      resize(cssW, cssH, dpr) {
        scale = fieldScale(cssW, cssH, dpr);
        const w = Math.max(1, Math.round(cssW * scale));
        const h = Math.max(1, Math.round(cssH * scale));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.uniform2f(loc.res, w, h);
        gl.uniform1f(loc.scale, scale);
      },
      layout(cell, figure, quiet) {
        pitch = cell.w;
        lastCell = cell;
        gl.uniform2f(loc.cell, cell.w, cell.h);
        drawGlyphs(cell.w, cell.h);
        figW = figure ? figure.w : 0;
        if (figure) gl.uniform4f(loc.fig, figure.x, figure.y, figure.w, figure.h);
        else gl.uniform4f(loc.fig, 0, 0, 1, 1);
        quietBuf.fill(0);
        quietFxBuf.fill(0);
        quiet.slice(0, MAX_QUIET).forEach((q, i) => {
          quietBuf.set([q.rect.x, q.rect.y, q.rect.w, q.rect.h], i * 4);
          quietFxBuf.set([Math.max(1, q.feather), q.floor], i * 2);
        });
        gl.uniform4fv(loc.quiet, quietBuf);
        gl.uniform2fv(loc.quietFx, quietFxBuf);
        setLod();
      },
      setArt(image, width) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        texW = width;
        setLod();
      },
      refreshGlyphs() { stripKey = ""; drawGlyphs(lastCell.w, lastCell.h); },
      draw(f) {
        rippleBuf.fill(0);
        f.ripples.slice(0, MAX_RIPPLES).forEach((r, i) => rippleBuf.set(r, i * 4));
        gl.uniform4fv(loc.ripple, rippleBuf);
        gl.uniform3f(loc.pointer, f.pointer[0], f.pointer[1], f.pointer[2]);
        gl.uniform1f(loc.time, f.time);
        gl.uniform1f(loc.intro, f.intro);
        gl.uniform1f(loc.art, f.art);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  /* The launch section -------------------------------------------------------- */

  /**
   * Starts the field in a launch section. The section holds a canvas
   * (.launch-field), the content (.launch-content) and the caption
   * (.launch-caption). Without WebGL2 the section keeps its CSS dot grid.
   */
  function mount(section) {
    const canvas = section.querySelector(".launch-field");
    const content = section.querySelector(".launch-content");
    const caption = section.querySelector(".launch-caption");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let still = reduce.matches;

    const view = () => ({ w: section.clientWidth, h: section.clientHeight });
    const publishGrid = () => {
      const v = view();
      const scale = fieldScale(v.w, v.h, devicePixelRatio || 1);
      const g = launchGrid(v, snapCell(cellSize(v.w, v.h), scale));
      const vars = {
        "--cw": `${g.cw}px`, "--ch": `${g.ch}px`, "--col": g.col, "--row": g.row, "--mark-rows": g.markRows,
        "--mark-w": `${g.markW}px`, "--ts": g.textScale, "--line": g.line, "--cap-col": g.captionCol, "--cap-row": g.captionRow,
      };
      for (const [k, v2] of Object.entries(vars)) section.style.setProperty(k, String(v2));
      return g;
    };
    publishGrid();

    const field = canvas ? createRenderer(canvas) : null;
    if (!field) {
      section.dataset.rendering = "fallback";
      new ResizeObserver(publishGrid).observe(section);
      return;
    }

    const art = window.LXS_FIGURE || null;
    let clock = 0, lastTick = 0, lastDraw = 0, raf = 0, visible = true;
    const startedAt = performance.now();
    let artAt = 0;
    let ripples = [];
    let pointer = [-9999, -9999, 0];
    let lastMove = 0;
    let lastPos = null;

    const rel = (el) => {
      if (!el) return null;
      const s = section.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    };

    const relayout = () => {
      const v = view();
      const g = publishGrid();
      field.resize(v.w, v.h, devicePixelRatio || 1);
      const cell = { w: g.cw, h: g.ch };
      const text = rel(content);
      const cap = caption && caption.offsetParent ? rel(caption) : null;
      const figure = art ? placeFigure(v, text, art) : null;
      field.layout(cell, figure, quietZones(v, text, cap, cell.w));
      draw(performance.now(), true);
    };

    const frame = (now) => {
      const dt = lastTick ? Math.min(100, now - lastTick) : 0;
      lastTick = now;
      clock += dt / 1000;
      ripples = liveRipples(ripples, now);
      pointer = [pointer[0], pointer[1], glowEnergy(pointer[2], dt, 0)];
      return {
        time: clock,
        intro: still ? 1 : Math.min(1, (now - startedAt) / INTRO_MS),
        art: artAt ? (still ? 1 : Math.min(1, (now - artAt) / ART_FADE_MS)) : 0,
        ripples: ripples.map((r) => { const { radius, amp } = rippleAt(r, now); return [r.x, r.y, radius, amp]; }),
        pointer,
      };
    };
    function draw(now, force) {
      const active = ripples.length > 0 || pointer[2] > 0.02 || now - startedAt < INTRO_MS || (artAt && now - artAt < ART_FADE_MS);
      // Smooth while something moves, a calm 30 fps at rest.
      if (!force && now - lastDraw < 1000 / (active ? 60 : 30) - 2) return;
      lastDraw = now;
      field.draw(frame(now));
    }
    const loop = (now) => {
      raf = 0;
      // Covered by the profile sliding over it: nothing to see, so nothing to draw.
      if (still || !visible || document.hidden || section.dataset.covered === "1") return;
      draw(now, false);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && !still && visible && !document.hidden && section.dataset.covered !== "1") {
        lastTick = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const local = (e) => {
      const r = section.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    section.addEventListener("pointermove", (e) => {
      if (still) return;
      const p = local(e);
      const now = performance.now();
      const moved = lastPos ? Math.hypot(p[0] - lastPos[0], p[1] - lastPos[1]) : 0;
      lastPos = p;
      pointer = [p[0], p[1], glowEnergy(pointer[2], now - lastMove, moved)];
      lastMove = now;
      if (e.pointerType === "mouse") ripples = pushRipple(ripples, p[0], p[1], now, false);
      start();
    }, { passive: true });
    section.addEventListener("pointerdown", (e) => {
      if (still) return;
      const p = local(e);
      ripples = pushRipple(ripples, p[0], p[1], performance.now(), true);
      start();
    }, { passive: true });
    section.addEventListener("pointerleave", () => { lastPos = null; });

    if (art) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        try {
          field.setArt(img, img.naturalWidth);
          artAt = performance.now();
        } catch (err) {
          console.warn("Launch artwork could not be read:", err);
        }
        draw(performance.now(), true);
        start();
      };
      img.src = art.src;
    }
    // The glyphs are drawn in Geist Mono: draw them again once it is here.
    if (document.fonts) document.fonts.load(`600 16px 'Geist Mono Variable'`).then(() => { field.refreshGlyphs(); draw(performance.now(), true); });

    new ResizeObserver(relayout).observe(section);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); }).observe(section);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", () => {
      still = reduce.matches;
      section.dataset.rendering = still ? "still" : "running";
      if (still) draw(performance.now(), true); else start();
    });

    section.dataset.rendering = still ? "still" : "running";
    relayout();
    start();
    return { wake: start };
  }

  window.LxsField = { mount };
})();
