/* ==========================================================================
   The contact drawer. The site has no server, so it cannot send mail: it hands
   the message to the visitor's own email app, or to the clipboard. The draft
   stays in this tab until the visitor clears it, and nothing here ever claims
   that a message was delivered.
   ========================================================================== */
(() => {
  "use strict";

  const DRAFT_KEY = "lxs.draft";
  const LONG_LINK = 1900; // some email apps drop a longer mailto link
  const drawer = $("#drawer");
  const form = $("#pane-message form");
  const status = $("#form-status");
  const clear = $("[data-clear-draft]", form);
  const fields = ["name", "email", "message"].map((n) => form.elements[n]);
  const say = (text) => (status.textContent = text);

  /* ── The draft ──────────────────────────────────────────────────────── */
  const saveDraft = () => {
    const draft = Object.fromEntries(fields.map((f) => [f.name, f.value]));
    const any = Object.values(draft).some(Boolean);
    clear.hidden = !any;
    try {
      if (any) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      else sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
  };
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}");
    fields.forEach((f) => typeof draft[f.name] === "string" && (f.value = draft[f.name]));
  } catch {}
  saveDraft();

  /* ── Validation, one message per field ──────────────────────────────── */
  function problemWith(f) {
    const value = f.value.trim();
    if (f.name === "name") return value ? "" : "Enter your name.";
    if (f.name === "message") return value ? "" : "Write a message.";
    if (!value) return "Enter your email address, so I can reply.";
    // The browser accepts name@example, which nobody can reply to.
    return f.checkValidity() && /@.+\.[^.]+$/.test(value) ? "" : "Enter a full email address, like name@example.com.";
  }
  function check(f) {
    const problem = problemWith(f);
    const note = document.getElementById(f.getAttribute("aria-describedby"));
    note.textContent = problem;
    note.hidden = !problem;
    if (problem) f.setAttribute("aria-invalid", "true");
    else f.removeAttribute("aria-invalid");
    return !problem;
  }
  form.addEventListener("input", (e) => {
    saveDraft();
    if (e.target.hasAttribute("aria-invalid")) check(e.target); // clears as soon as it is fixed
  });

  /* ── Handing the message over ───────────────────────────────────────── */
  const letter = () => {
    const [name, email, message] = fields.map((f) => f.value.trim());
    return { subject: `Portfolio message from ${name}`, body: `${message}\n\n${name} (${email})` };
  };
  const allFine = () => {
    const wrong = fields.filter((f) => !check(f));
    wrong[0]?.focus();
    return !wrong.length;
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!allFine()) return;
    const { subject, body } = letter();
    const link = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (link.length > LONG_LINK) {
      say(`This message is too long for some email apps to open. Use Copy message and paste it into an email to ${CONTACT_EMAIL}.`);
      return;
    }
    location.href = link;
    say("Your email app should open with this message. It is not sent until you send it there. If nothing opened, use Copy message. Your draft stays here.");
  });

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
    // Older browsers, and pages without clipboard permission.
    const box = document.createElement("textarea");
    box.value = text;
    box.className = "sr-only";
    const back = document.activeElement;
    (back?.closest("dialog") ?? document.body).append(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    box.remove();
    back?.focus();
    return ok;
  }
  $("[data-copy-message]", form).addEventListener("click", async () => {
    if (!allFine()) return;
    const { subject, body } = letter();
    const ok = await copy(`To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`);
    say(ok ? `Copied. Paste it into an email to ${CONTACT_EMAIL}.` : `This browser blocked copying. Select the text above and send it to ${CONTACT_EMAIL}.`);
  });
  clear.addEventListener("click", () => {
    form.reset();
    fields.forEach((f) => {
      f.removeAttribute("aria-invalid");
      document.getElementById(f.getAttribute("aria-describedby")).hidden = true;
    });
    saveDraft();
    say("Draft cleared.");
    fields[0].focus();
  });
  $("[data-copy-email]").addEventListener("click", async () => {
    toast((await copy(CONTACT_EMAIL)) ? "Email address copied" : `Copy did not work. The address is ${CONTACT_EMAIL}`);
  });

  /* ── The drawer and its two tabs ────────────────────────────────────── */
  const tabs = $$('[role="tab"]', drawer);
  function selectTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    moveThumb(tab.closest(".segmented"));
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });
  $$("[data-open-drawer]").forEach((button) =>
    button.addEventListener("click", () => {
      drawer.showModal();
      // On touch, focusing a field would throw the keyboard over the drawer.
      if (finePointer.matches && !form.parentElement.hidden) fields[0].focus();
      else $("#drawer-title").focus();
      requestAnimationFrame(() => moveThumb($(".segmented", drawer)));
    }),
  );
})();
