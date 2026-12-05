/* What every page of the look shares: the chrome (theme, thread, status line,
   sections that arrive), the code renderer, and the small helpers a figure is
   wired with. Everything is on window.Look. The chrome starts by itself and
   only touches the parts a page has. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad2 = n => String(n).padStart(2, "0");
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ── Code ───────────────────────────────────────────────────────────
     A line is a string, or [string, {ref, cls, diag: [severity, text]}].
     Inside a line, [[o:…]] and [[b:…]] colour a span orange or blue, the
     page's two domains. [[x:…]] and [[w:…]] underline it as an error or a
     warning, [[h:…]] plates it, [[d:…]] dims it. Comments (#, //, --) step
     back and the name of a call stands out. Nothing else is coloured. */
  const TOKEN = /(#.*$|\/\/ .*$|-- .*$)|("(?:[^"\\]|\\.)*")|\b([A-Za-z_][A-Za-z0-9_]*)(?=\()/g;
  function tokens(s) {
    let out = "", i = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(s))) {
      out += esc(s.slice(i, m.index)) + `<span class="tk-${m[1] ? "c" : m[2] ? "s" : "f"}">${esc(m[0])}</span>`;
      i = TOKEN.lastIndex;
    }
    return out + esc(s.slice(i));
  }
  function line(src) {
    let out = "", i = 0, m;
    const mark = /\[\[([a-z]):(.*?)\]\]/g;
    while ((m = mark.exec(src))) {
      out += tokens(src.slice(i, m.index)) + `<span class="mk-${m[1]}">${tokens(m[2])}</span>`;
      i = mark.lastIndex;
    }
    return out + tokens(src.slice(i));
  }
  function code(el, lines, start) {
    el.innerHTML = lines.map(l => {
      const [t, o] = Array.isArray(l) ? l : [l, {}];
      const ref = o.ref ? ` data-ref="${o.ref}"` : "";
      const diag = o.diag ? `<span class="diag ${o.diag[0]}">${esc(o.diag[1])}</span>` : "";
      return `<span class="ln ${o.cls || ""}"${ref}>${line(t) || " "}</span>${diag}`;
    }).join("");
    el.style.counterReset = start ? `ln ${start - 1}` : "";
  }

  /* ── Wiring ─────────────────────────────────────────────────────── */
  /* One pressed button in a group (.seg or .tabs); `pick` gets its dataset. */
  function group(el, pick) {
    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b || !el.contains(b)) return;
      $$("button", el).forEach(x => x.setAttribute(x.hasAttribute("aria-selected") ? "aria-selected" : "aria-pressed", x === b));
      pick(b.dataset, b);
    });
  }
  /* Run `fn` the first time `el` is well inside the window. */
  function onSeen(el, fn, threshold = 0.4) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold });
    io.observe(el);
  }
  /* Tell `fn` whenever `el` enters or leaves the window, so a figure that
     moves by itself only does so while someone can see it. */
  function whileSeen(el, fn) {
    new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { threshold: 0.05 }).observe(el);
  }

  /* ── A conversation, played into a .chat ────────────────────────────
     A script is a list of rows:
       ["you" | "agent", text]      said, typed out
       ["tool", command, output]    run; the output is HTML, <mark> plates
       ["shown", name, html]        shown; the HTML is a drawing or a picture
       ["made", text, detail]       what came out of it
     Returns the function that plays it from the start. */
  function chat(el, script) {
    let runId = 0;
    return async function play() {
      const id = ++runId;
      el.innerHTML = "";
      for (const [kind, text, more] of script) {
        if (id !== runId) return;
        const row = document.createElement("div");
        el.append(row);
        if (kind === "tool") {
          row.className = "tool";
          row.innerHTML = `<div class="cmd">${esc(text)}</div><div>${more}</div>`;
          await wait(calm ? 0 : 650);
        } else if (kind === "shown") {
          row.className = "shown";
          row.innerHTML = `<div class="cap">${esc(text)}</div>${more}`;
          await wait(calm ? 0 : 900);
        } else if (kind === "made") {
          row.className = "made";
          row.innerHTML = `${esc(text)}<small>${esc(more)}</small>`;
        } else {
          row.className = `msg ${kind}`;
          const who = `<span class="who">${kind === "you" ? "You" : "Agent"}</span>`;
          for (let i = calm ? text.length : 1; i <= text.length; i++) {
            if (id !== runId) return;
            row.innerHTML = `${who}<span>${esc(text.slice(0, i))}${i < text.length ? '<i class="cur"></i>' : ""}</span>`;
            if (i < text.length) await wait(kind === "you" ? 22 : 9);
          }
          await wait(calm ? 0 : 600);
        }
      }
    };
  }

  /* ── Symbols for drawings ───────────────────────────────────────── */
  const bowtie = (x, y, w = 14, h = 9, cls = "") =>
    `<path class="sf ${cls}" d="M${x - w} ${y - h}L${x + w} ${y + h}V${y - h}L${x - w} ${y + h}Z"/>`;
  /* A coil on a stem; `up` puts it above the point instead of below. */
  const coil = (x, y, cls = "", up = false) => {
    const k = up ? -1 : 1, top = up ? y - 34 : y + 18;
    return `<path class="s" d="M${x} ${y}V${y + 18 * k}"/><rect class="sf ${cls}" x="${x - 12}" y="${top}" width="24" height="16"/><path class="s" d="M${x - 6} ${top + 12}L${x + 6} ${top + 4}"/>`;
  };
  const ticks = (x, y, w, h, n = 9) =>
    `<path class="tick" d="M${x} ${y + n}V${y}H${x + n}M${x + w - n} ${y}H${x + w}V${y + n}M${x + w} ${y + h - n}V${y + h}H${x + w - n}M${x + n} ${y + h}H${x}V${y + h - n}"/>`;

  /* ── Chrome: theme, thread, status line ─────────────────────────────
     The theme is kept under the key the Pathfinder page uses, so a reader
     who chose one there has it here: the pages share an origin. */
  function chrome() {
    const root = document.documentElement, themeBtn = $("#theme");
    if (themeBtn) {
      // The button shows the theme it switches to, a sun or a moon, and says so.
      const showTheme = () => {
        const other = root.dataset.theme === "dark" ? "light" : "dark";
        themeBtn.title = `Switch to ${other} theme`;
        themeBtn.setAttribute("aria-label", themeBtn.title);
      };
      themeBtn.addEventListener("click", () => {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem("pf-theme", root.dataset.theme); } catch (e) { /* private window */ }
        showTheme();
      });
      showTheme();
    }

    const steps = $$("section.step"), nodes = $("#thread-nodes"), navLinks = $$(".top-nav a[href^='#']");
    if (steps.length) {
      if (nodes) nodes.innerHTML = steps.map((s, i) => `<li><a href="#${s.id}">${pad2(i + 1)}</a></li>`).join("");
      const fill = $("#thread-fill"), section = $("#st-section"), count = $("#st-count");
      const idle = section ? section.textContent : "";
      let current = -2;
      const follow = () => {
        const mark = innerHeight * 0.5;
        let at = -1;
        steps.forEach((s, i) => { if (s.getBoundingClientRect().top < mark) at = i; });
        if (at === current) return;
        current = at;
        if (nodes) $$("li", nodes).forEach((li, i) => { li.classList.toggle("on", i === at); li.classList.toggle("done", i <= at); });
        navLinks.forEach((a, i) => a.classList.toggle("on", i === at));
        if (fill) fill.style.height = at < 0 ? "0" : `${(at / Math.max(1, steps.length - 1)) * 100}%`;
        if (section) section.textContent = at < 0 ? idle : `${pad2(at + 1)} · ${steps[at].dataset.name}`;
        if (count) count.textContent = `${pad2(at + 1)} / ${pad2(steps.length)}`;
      };
      addEventListener("scroll", follow, { passive: true });
      addEventListener("resize", follow);
      follow();
    }

    if (!calm && "IntersectionObserver" in window) {
      document.body.classList.add("reveal-on");
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }),
        { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
      $$(".step-head, .step .fig, .after, .loop, .part").forEach(el => io.observe(el));
    }
    $$(".loop li").forEach((li, i) => li.style.setProperty("--i", i % 4));
  }

  window.Look = { $, $$, esc, calm, pad2, wait, code, line, group, onSeen, whileSeen, chat, bowtie, coil, ticks };
  chrome();
})();
