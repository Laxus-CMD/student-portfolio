/* ==========================================================================
   Experience, as chapters. Each large card holds one headline and one picture,
   and pins while the next slides over it. Entries without a picture follow,
   set in type. Everything comes from EXPERIENCE in script.js.
   ========================================================================== */
(() => {
  "use strict";

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /** The project's technologies that have a logo. */
  function techRow(project) {
    const tech = window.LxsTech;
    const tags = tech ? (project?.tags ?? []).filter(tech.has) : [];
    return tags.length ? `<ul class="chapter__tech" role="list" aria-label="Built with">${tags.map((t) => `<li>${tech.tag(t)}</li>`).join("")}</ul>` : "";
  }

  function chapter(e, i, projects) {
    const kind = !e.image ? "type" : e.photo ? "photo" : "shot";
    return `<li class="chapter chapter--${kind}${e.figure ? " chapter--figure" : ""}" style="--n:${i}" data-reveal>
      <div class="chapter__copy">
        <p class="chapter__date">${e.current ? '<span class="live-dot" aria-hidden="true"></span>' : ""}${esc(e.date)}</p>
        <h3 class="chapter__headline">${e.figure ? `<span class="chapter__figure">${esc(e.figure)}</span> ` : ""}${esc(e.headline)}</h3>
        <div class="chapter__story">
          ${e.note ? `<p class="chapter__note">${esc(e.note)}</p>` : ""}
          <p class="chapter__role">${esc(e.role)}</p>
          <p class="chapter__org">${esc(e.org)}</p>
          ${techRow(projects.find((p) => p.id === e.project))}
        </div>
        ${e.project ? `<button class="launch-action launch-action--inline" type="button" data-open="${esc(e.project)}" aria-label="Read case study: ${esc(e.role)}">
          <span class="launch-bracket" aria-hidden="true">[</span><span class="launch-label">Read case study</span><span class="launch-bracket" aria-hidden="true">]</span>
        </button>` : ""}
      </div>
      ${e.image ? `<div class="chapter__art"><img src="${esc(e.image)}" alt="${esc(e.alt)}" loading="lazy" style="object-position:${esc(e.position || "left top")}"></div>` : ""}
    </li>`;
  }

  function mount(root, entries, { projects = [], onOpen } = {}) {
    if (!root) return;
    // Two lists, so the pinned cards let go before the ones set in type arrive.
    const list = (items) => (items.length ? `<ol class="journey__list">${items.map((e, i) => chapter(e, i, projects)).join("")}</ol>` : "");
    root.innerHTML = list(entries.filter((e) => e.image)) + list(entries.filter((e) => !e.image));
    root.addEventListener("click", (e) => {
      const open = e.target.closest("[data-open]");
      if (open) onOpen?.(open.dataset.open);
    });
  }

  window.LxsJourney = { mount };
})();
