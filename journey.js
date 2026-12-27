/* ==========================================================================
   Experience, as a timeline: newest first, one marker per entry. A clock marks
   the current role and a check a finished one. The pictures beside it come from
   the same entries. Everything comes from EXPERIENCE in content.js.
   ========================================================================== */
(() => {
  "use strict";

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const icon = (shape) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
  const DONE = icon('<path d="m5 12.5 4.5 4.5L19 7.5" />');
  const NOW = icon('<circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />');

  const item = (e) => `<li class="timeline__item${e.current ? " is-current" : ""}" data-reveal>
      <span class="timeline__mark">${e.current ? NOW : DONE}<span class="sr-only">${e.current ? "Current" : "Finished"}</span></span>
      <div class="timeline__body">
        <p class="timeline__date">${esc(e.date)}</p>
        <h3 class="timeline__role">${esc(e.role)}</h3>
        <p class="timeline__org">${esc(e.org)}</p>
        ${e.note ? `<p class="timeline__note">${esc(e.note)}</p>` : ""}
        ${e.project ? `<button class="timeline__more text-link" type="button" data-open="${esc(e.project)}" aria-label="Read case study: ${esc(e.role)}">Read case study</button>` : ""}
      </div>
    </li>`;

  const shot = (e) => `<figure class="shot${e.wide ? " shot--wide" : ""}${e.photo ? " shot--photo" : ""}" data-reveal>
      <img src="${esc(e.image)}" alt="${esc(e.alt)}" loading="lazy" style="object-position:${esc(e.position || "left top")}">
      <figcaption>${esc(e.caption)}</figcaption>
    </figure>`;

  function mount(root, entries, { shots, onOpen } = {}) {
    if (!root) return;
    root.innerHTML = `<ol class="timeline" role="list">${entries.map(item).join("")}</ol>`;
    if (shots) shots.innerHTML = entries.filter((e) => e.image).map(shot).join("");
    root.addEventListener("click", (e) => {
      const open = e.target.closest("[data-open]");
      if (open) onOpen?.(open.dataset.open);
    });
  }

  window.LxsJourney = { mount };
})();
