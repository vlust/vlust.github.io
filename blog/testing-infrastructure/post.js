/* The page: one block per section, in reading order. Every figure follows the
   same run, FILL-0412: a tank filled to 8 bar, held, and vented again. */
(() => {
  const { $, $$, esc, calm, pad2, code, group, onSeen, whileSeen, chat, bowtie, coil, ticks } = window.Look;

  /* ── The run ────────────────────────────────────────────────────────
     Sixty seconds on STAND-1. The same model draws the plots of section 02;
     lake.py writes the same shape of run into the lake of section 07. */
  const RUN = {
    T: 60,
    steps: [
      { name: "power_on", a: 0, b: 5, does: "PS-1 on, wait for FC-1" },
      { name: "fill", a: 5, b: 25, does: "FV-201 open until PT-100 > 8 bar" },
      { name: "hold", a: 25, b: 45, does: "all closed for 20 s, drop < 0.3 bar" },
      { name: "vent", a: 45, b: 55, does: "VV-202 open until PT-100 < 0.2 bar" },
      { name: "power_off", a: 55, b: 60, does: "PS-1 off" },
    ],
    fv: [5, 23], vv: [45, 52], ps: [0.4, 57],
  };
  const held = t => 8.02 - 0.19 * (1 - Math.exp(-(t - 23) / 9));
  const pressure = t => {
    if (t < 5) return 0;
    if (t < 23) return (8.02 * (1 - Math.exp(-(t - 5) / 6))) / (1 - Math.exp(-3));
    if (t < 45) return held(t);
    return held(45) * Math.exp(-(Math.min(t, 52) - 45) / 1.9);
  };
  /* Firmware 1.4.0: a coil pulls in at 0.62 A and is held at 0.22 A. */
  const current = t => {
    if (t < RUN.ps[0] || t > RUN.ps[1]) return 0;
    const since = t >= RUN.fv[0] && t < RUN.fv[1] ? t - RUN.fv[0] : t >= RUN.vv[0] && t < RUN.vv[1] ? t - RUN.vv[0] : -1;
    return (since < 0 ? 0.03 : since < 0.2 ? 0.62 : 0.22) + 0.006 * Math.sin(t * 41) + 0.004 * Math.sin(t * 173);
  };
  const within = (t, [a, b]) => t >= a && t < b;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ── Hero: the bench ────────────────────────────────────────────── */
  {
    const D = i => (calm ? "" : ` style="--d:${(i * 0.14).toFixed(2)}s"`);
    const line = (cls, d, i) => `<path class="${cls} d" pathLength="1" d="${d}"${D(i)}/>`;
    const tag = (x, y, t, cls = "", anchor = "middle") => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
    const box = (x, y, w, h, a, b, i, cls = "box") =>
      `<g class="f"${D(i)}><rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>${ticks(x, y, w, h)}<text class="t-b" x="${x + 12}" y="${y + 22}">${a}</text><text class="t-s" x="${x + 12}" y="${y + 37}">${b}</text></g>`;
    $("#hero-draw").innerHTML = `<svg class="${calm ? "" : "draw"}" viewBox="0 0 1000 326" role="img" aria-label="The bench: a gas line with a fill valve, a tank and a vent valve. The device under test FC-1 drives the valves, powered by the supply PS-1. A sequence commands it, and a recorder takes the tank pressure, the supply current and the steps of the sequence.">
${line("s", "M244 160H286", 1)}${line("s", "M314 160H495", 3)}${line("s", "M545 160H726", 5)}${line("s", "M754 160H812", 7)}
<g class="f"${D(0)}><path class="sf" d="M220 184V154Q220 142 232 142Q244 142 244 154V184Z"/><path class="s" d="M232 142V135M226 135H238"/>${tag(232, 204, "GN2")}</g>
<g class="f"${D(2)}>${bowtie(300, 160)}${coil(300, 160, "", true)}${tag(300, 188, "FV-201", "t-b")}</g>
<g class="f"${D(4)}><rect class="sf" x="495" y="112" width="50" height="96" rx="25"/>${tag(520, 164, "TK-100")}</g>
<g class="f"${D(6)}>${bowtie(740, 160)}${coil(740, 160, "", true)}${tag(740, 188, "VV-202", "t-b")}</g>
<g class="f"${D(8)}><path class="s" d="M832 148L812 160L832 172"/>${tag(824, 190, "VENT")}</g>
${box(40, 20, 150, 50, "PS-1", "24 V supply", 9)}
${box(400, 20, 240, 50, "FC-1", "device under test · firmware 1.4.0", 9)}
${line("s", "M190 45H400", 10)}<g class="f"${D(10)}>${tag(295, 38, "24 V", "t-s")}</g>
${line("or", "M440 70V98H300V126", 11)}${line("or", "M600 70V98H740V126", 11)}
<g class="f"${D(12)}><rect class="box" x="790" y="20" width="170" height="50" style="stroke:var(--orange)"/><text class="t-b" x="802" y="42">SEQUENCE</text><text class="t-s" x="802" y="57">tests/fill_test.py</text></g>
${line("or", "M790 45H640", 13)}<g class="f"${D(13)}>${tag(715, 38, "commands", "t-s t-or")}</g>
<g class="f"${D(14)}><path class="s" d="M520 208V222"/><rect class="sf" x="512" y="222" width="16" height="16"/>${tag(536, 234, "PT-100", "", "start")}</g>
<g class="f"${D(15)}><rect class="box" x="400" y="264" width="240" height="50" style="stroke:var(--blue)"/><text class="t-b" x="412" y="286">RECORDER</text><text class="t-s" x="412" y="301">100 Hz · into the lake</text></g>
${line("bl", "M520 238V264", 16)}${line("bl", "M115 70V289H400", 16)}<g class="f"${D(16)}>${tag(258, 281, "voltage, current, power", "t-s t-bl")}</g>
${line("or cmd", "M875 70V289H640", 17)}<g class="f"${D(17)}>${tag(757, 281, "steps and states", "t-s t-or")}</g>
</svg>`;
    const chain = $("#hero-steps");
    chain.innerHTML = RUN.steps.map(s => `<li><span>${s.name}</span></li>`).join("");
    /* The steps light once, in order, so the row reads as a sequence. */
    onSeen($("#fig-hero"), () => {
      if (calm) return;
      $$("li", chain).forEach((li, i) => {
        setTimeout(() => li.classList.add("on"), 2600 + i * 500);
        setTimeout(() => li.classList.remove("on"), 3050 + i * 500);
      });
    }, 0.3);
  }

  /* ── 01 Two tools ───────────────────────────────────────────────── */
  {
    const at = (x, name, what) => `<rect class="sf" x="${x - 6}" y="84" width="12" height="12"/><text class="who" x="${x}" y="122" text-anchor="middle">${name}</text><text class="t-s" x="${x}" y="139" text-anchor="middle">${what}</text>`;
    $("#line-draw").innerHTML = `<svg viewBox="0 0 1000 156" role="img" aria-label="A line from control to data. Synnax sits towards control. Nominal and Sift sit towards data. A test needs the whole line.">
<path class="span" d="M80 46V36H920V46"/><text class="t-s" x="500" y="26" text-anchor="middle">WHAT ONE TEST NEEDS</text>
<path class="axis" d="M80 90H920"/>
<rect class="dot-or" x="74" y="84" width="12" height="12"/><text class="t-b t-or" x="80" y="70">CONTROL</text><text class="t-s" x="142" y="70">run the test</text>
<rect class="dot-bl" x="914" y="84" width="12" height="12"/><text class="t-b t-bl" x="920" y="70" text-anchor="end">DATA</text><text class="t-s" x="882" y="70" text-anchor="end">store it, ask it</text>
${at(290, "Synnax", "control and telemetry")}${at(610, "Nominal", "test data, reaching for the bench")}${at(800, "Sift", "telemetry and review")}
</svg>`;
  }

  /* ── 02 One view ────────────────────────────────────────────────────
     Two sources, two screens. Live, the bench feeds both and the cursor is
     now. In history the lake feeds both and the cursor is the reader's. */
  {
    const fig = $("#fig-view"), T = RUN.T;
    $("#view-flow").innerHTML = `<svg viewBox="0 0 1000 176" role="img" aria-label="Two sources, the test bench and the data lake. Each one feeds both the sequence screen and the data screen.">
<path class="rec" d="M370 36H630"/><text class="t-s" x="500" y="28" text-anchor="middle">recorded while it happens</text>
<g class="from-live">
  <path class="pipe" d="M230 58V140"/><path class="pipe" d="M270 58V86H710V140"/>
  <path class="head" d="M224 140h12l-6 9z"/><path class="head" d="M704 140h12l-6 9z"/>
  <rect class="src" x="130" y="14" width="240" height="44"/><text class="src-t t-b" x="146" y="33">TEST BENCH</text><text class="t-s" x="146" y="48">live · the stream, as it happens</text>
</g>
<g class="from-hist">
  <path class="pipe" d="M770 58V140"/><path class="pipe" d="M730 58V112H290V140"/>
  <path class="head" d="M764 140h12l-6 9z"/><path class="head" d="M284 140h12l-6 9z"/>
  <rect class="src" x="630" y="14" width="240" height="44"/><text class="src-t t-b" x="646" y="33">DATA LAKE</text><text class="t-s" x="646" y="48">historical · every run, minutes later</text>
</g>
<text class="t-s" x="260" y="168" text-anchor="middle">SEQUENCE SCREEN</text><text class="t-s" x="740" y="168" text-anchor="middle">DATA SCREEN</text>
</svg>`;

    $("#seq-list").innerHTML = RUN.steps.map((s, i) =>
      `<li data-k="${i}"><b>${pad2(i + 1)}</b><span class="nm">${s.name}</span><span class="does">${esc(s.does)}</span><i></i></li>`).join("");
    $("#seq-outs").innerHTML = ["FV-201", "VV-202", "PS-1"].map(n => `<div><dt>${n}</dt><dd></dd></div>`).join("");
    const rows = $$("#seq-list li"), outs = $$("#seq-outs dd");

    /* The data screen: steps, two plots, two state rows, one cursor. */
    const W = 560, x0 = 50, x1 = 548;
    const X = t => x0 + (t / T) * (x1 - x0), Y1 = p => 136 - p * 9.6, Y2 = i => 222 - i * 66;
    let dP = "", dI = "";
    for (let k = 0; k <= T * 10; k++) {
      const t = k / 10, c = k ? "L" : "M";
      dP += `${c}${X(t).toFixed(1)} ${Y1(pressure(t)).toFixed(1)}`;
      dI += `${c}${X(t).toFixed(1)} ${Y2(current(t)).toFixed(1)}`;
    }
    const bands = RUN.steps.map((s, i) => {
      const w = X(s.b) - X(s.a), name = w > s.name.length * 6 + 8 ? s.name : pad2(i + 1);
      return `<rect class="band" x="${X(s.a)}" y="8" width="${w}" height="18"/><text class="band-t" x="${X(s.a) + w / 2}" y="20.5" text-anchor="middle">${name}</text>`;
    }).join("");
    const states = (y, [a, b]) => [[0, a, "closed"], [a, b, "open"], [b, T, "closed"]].map(([p, q, st]) => {
      const w = X(q) - X(p);
      return `<rect class="st-${st}" x="${X(p)}" y="${y}" width="${w}" height="16"/>` + (w > 44 ? `<text class="st-t" x="${X(p) + w / 2}" y="${y + 11.5}" text-anchor="middle">${st}</text>` : "");
    }).join("");
    const gridl = (y, label) => `<path class="gridl" d="M${x0} ${y}H${x1}"/><text class="t-s" x="${x0 - 6}" y="${y + 3}" text-anchor="end">${label}</text>`;
    $("#view-plot").innerHTML = `<svg viewBox="0 0 ${W} 306" role="img" tabindex="0" aria-label="The data screen: the steps of the sequence, the tank pressure, the supply current and the state of the two valves over the sixty seconds of the run, with a cursor.">
<defs><clipPath id="view-clip"><rect id="view-clip-r" x="${x0}" y="0" width="${x1 - x0}" height="306"/></clipPath></defs>
${gridl(Y1(0), 0)}${gridl(Y1(5), 5)}${gridl(Y1(10), 10)}${gridl(Y2(0), 0)}${gridl(Y2(0.5), 0.5)}${gridl(Y2(1), 1)}
<text class="t-s" x="${x0 - 6}" y="20.5" text-anchor="end">step</text><text class="t-s" x="${x0 - 6}" y="251.5" text-anchor="end">FV-201</text><text class="t-s" x="${x0 - 6}" y="273.5" text-anchor="end">VV-202</text>
<g clip-path="url(#view-clip)">${bands}<path class="curve" d="${dP}"/><path class="curve" d="${dI}"/>${states(240, RUN.fv)}${states(262, RUN.vv)}</g>
<text class="t-s" x="${x0 + 8}" y="52">tank pressure · bar</text><text class="t-s" x="${x0 + 8}" y="168">PS-1 current · A</text>
<path class="axis" d="M${x0} 284H${x1}"/>${[0, 10, 20, 30, 40, 50, 60].map(t => `<text class="t-s" x="${X(t)}" y="298" text-anchor="middle">${t}${t === 60 ? " s" : ""}</text>`).join("")}
<rect class="stat" x="462" y="40" width="86" height="48"/><text class="t-s" x="470" y="54">PT-100 · bar</text><text class="stat-v" id="view-stat" x="470" y="80"></text>
<path class="cursor" id="view-cursor" d="M0 8V284"/>
<g id="view-flag"><rect class="flag" x="-24" y="287" width="48" height="15"/><text class="flag-t" id="view-flag-t" x="0" y="298" text-anchor="middle"></text></g>
</svg>`;
    const svg = $("#view-plot svg"), clip = $("#view-clip-r"), cursor = $("#view-cursor"), flag = $("#view-flag"), flagT = $("#view-flag-t"), stat = $("#view-stat");

    let mode = "live", tLive = 0, tHist = 14, lastK = -2, lastMode = "";
    function show(t) {
      const x = X(t), k = t >= T ? RUN.steps.length : RUN.steps.findIndex(s => t >= s.a && t < s.b);
      clip.setAttribute("width", mode === "live" ? Math.max(0, x - x0) : x1 - x0);
      cursor.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
      flag.setAttribute("transform", `translate(${clamp(x, 26, W - 26).toFixed(1)} 0)`);
      flagT.textContent = `${t.toFixed(1)} s`;
      stat.textContent = pressure(t).toFixed(2);
      if (k !== lastK || mode !== lastMode) {
        rows.forEach((li, i) => {
          li.className = i < k ? "done" : i === k ? "now" : "";
          if (i !== k) li.lastElementChild.style.width = "0";
        });
        lastK = k; lastMode = mode;
      }
      if (k < RUN.steps.length) rows[k].lastElementChild.style.width = `${(((t - RUN.steps[k].a) / (RUN.steps[k].b - RUN.steps[k].a)) * 100).toFixed(1)}%`;
      const on = [within(t, RUN.fv), within(t, RUN.vv), within(t, RUN.ps)], word = [["closed", "open"], ["closed", "open"], ["off", "on"]];
      outs.forEach((dd, i) => { dd.textContent = word[i][+on[i]]; dd.classList.toggle("on", on[i]); });
      $("#view-clock").textContent = `t = ${t.toFixed(1)} s`;
    }

    /* Live: the run is replayed at three times its speed, then starts again. */
    const SPEED = 3, REST = 1.6;
    let raf = 0, t0 = null, seen = false;
    function frame(now) {
      raf = 0;
      if (mode !== "live" || !seen) return;
      if (t0 === null) t0 = now - (tLive / SPEED) * 1000;
      let t = ((now - t0) / 1000) * SPEED;
      if (t > T + REST * SPEED) { t0 = now; t = 0; }
      tLive = Math.min(t, T);
      show(tLive);
      raf = requestAnimationFrame(frame);
    }
    const run = () => { if (!raf && mode === "live" && seen && !calm) { t0 = null; raf = requestAnimationFrame(frame); } };
    whileSeen(fig, is => { seen = is; run(); });

    /* History: the cursor follows the pointer, the keys and the step list. */
    let glide = 0;
    const toT = e => { const r = svg.getBoundingClientRect(); return clamp((((e.clientX - r.left) / r.width) * W - x0) / (x1 - x0), 0, 1) * T; };
    const seek = t => { clearInterval(glide); tHist = clamp(t, 0, T); show(tHist); };
    const point = e => { if (mode === "hist") seek(toT(e)); };
    svg.addEventListener("pointermove", point);
    svg.addEventListener("pointerdown", point);
    svg.addEventListener("keydown", e => {
      if (mode !== "hist" || !/^Arrow(Left|Right)$/.test(e.key)) return;
      e.preventDefault();
      seek(tHist + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 5 : 0.5));
    });
    $("#seq-list").addEventListener("click", e => {
      const li = e.target.closest("li");
      if (li && mode === "hist") seek(RUN.steps[+li.dataset.k].a + 0.5);
    });

    function setMode(m) {
      mode = m;
      fig.dataset.mode = m;
      clearInterval(glide);
      $("#view-hint").textContent = m === "live" ? "live · replayed at 3×" : "move the cursor";
      if (m === "live") { tLive = 0; if (calm) show(14); else run(); return; }
      /* The cursor comes to rest in the fill, so the first thing shown is an answer. */
      const from = calm ? 14 : tLive, to = 14, start = performance.now();
      show(from);
      if (calm) return;
      glide = setInterval(() => {
        const p = Math.min(1, (performance.now() - start) / 900), e = 1 - (1 - p) ** 3;
        tHist = from + (to - from) * e;
        show(tHist);
        if (p === 1) clearInterval(glide);
      }, 16);
    }
    group($("#view-mode"), d => setMode(d.mode));
    /* A reader who asked for no motion gets history: nothing moves unless they move it. */
    if (calm) { $$("#view-mode button").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === "hist")); setMode("hist"); }
    else { $("#view-hint").textContent = "live · replayed at 3×"; show(0); }
  }

  /* ── 03 Code first ──────────────────────────────────────────────── */
  {
    const runs = [
      { id: "FILL-0398", at: "2026-11-04 10:12", commit: "5d20b1c", to: "6.0", hold: 10, expect: false, marks: {}, since: "the first automated run" },
      { id: "FILL-0404", at: "2026-11-20 17:00", commit: "9be02d7", to: "8.0", hold: 10, expect: false, marks: { to: "chg" }, since: "fill to 8 bar, not 6" },
      { id: "FILL-0412", at: "2026-11-29 09:00", commit: "a41c9e2", to: "8.0", hold: 20, expect: true, marks: { hold: "chg", expect: "add" }, since: "hold for 20 s, not 10, and a pass criterion" },
    ];
    const sequence = r => [
      "def fill_test():",
      '    with step("power_on"):',
      "        [[o:ps1.write(ON)]]",
      "        wait(5)",
      '    with step("fill"):',
      "        [[o:fv201.write(OPEN)]]",
      [`        wait_until(lambda: [[b:pt100.read()]] > ${r.to}, timeout=60)`, { cls: r.marks.to || "" }],
      "        [[o:fv201.write(CLOSED)]]",
      "        wait(2)",
      '    with step("hold"):',
      "        p0 = [[b:pt100.read()]]",
      [`        wait(${r.hold})`, { cls: r.marks.hold || "" }],
      ...(r.expect ? [['        expect(p0 - [[b:pt100.read()]] < 0.3, "tank holds pressure")', { cls: r.marks.expect || "" }]] : []),
      '    with step("vent"):',
      "        [[o:vv202.write(OPEN)]]",
      "        wait_until(lambda: [[b:pt100.read()]] < 0.2, timeout=30)",
      "        [[o:vv202.write(CLOSED)]]",
      '    with step("power_off"):',
      "        [[o:ps1.write(OFF)]]",
    ];
    function showRun(i) {
      const r = runs[i];
      $("#trace-name").innerHTML = `tests/fill_test.py<span>as it was at ${r.commit}</span>`;
      code($("#trace-code"), sequence(r), 8);
      $("#trace-card").innerHTML = `<p class="step-n">Run record</p><p class="big">${r.id}</p>
        <p class="spec"><span>passed</span><span>STAND-1</span></p>
        <dl><dt>Started</dt><dd>${r.at}</dd>
        <dt>Sequence</dt><dd>tests/fill_test.py</dd>
        <dt>Commit</dt><dd><span class="plate">${r.commit}</span></dd>
        <dt>Changed</dt><dd><small>${r.since}</small></dd></dl>
        <p class="why">The sequencer writes this record when the run starts. Nobody types it, so nobody forgets it.</p>`;
      $("#trace-cmd").innerHTML = `<span class="prompt">$</span> git show ${r.commit}:tests/fill_test.py`;
    }
    group($("#trace-tabs"), d => showRun(+d.run));
    showRun(2);

    const levels = [
      { name: "tests/fill_test.py", note: "two calls", counts: ["19", "0", "1", "a new file"], lines: [
        'fv201 = signal("FV-201")',
        'pt100 = signal("PT-100")',
        ["", { cls: "gap" }],
        "def fill_test():",
        ["", { cls: "gap" }],
        '    with step("fill"):',
        "        [[o:fv201.write(OPEN)]]",
        "        wait_until(lambda: [[b:pt100.read()]] > 8.0, timeout=60)",
        "        [[o:fv201.write(CLOSED)]]",
        "        wait(2)",
        '    with step("hold"):',
        "        p0 = [[b:pt100.read()]]",
        "        wait(20)",
        '        expect(p0 - [[b:pt100.read()]] < 0.3, "tank holds pressure")',
        ["", { cls: "gap" }],
        "# Two calls are enough to start: write and read.",
      ] },
      { name: "tests/fill_test.py", note: "and the module it uses", counts: ["5", "3", "1", "a new file"], lines: [
        "from steps import powered, fill, hold, vent",
        "",
        "def fill_test(tank):",
        "    with powered(tank.supply):",
        "        [[h:fill(tank, to=bar(8))]]",
        "        [[h:hold(tank, s(20), max_drop=bar(0.3))]]",
        "        [[h:vent(tank)]]",
        "",
        "# steps.py: written once, with its timeout and its checks inside.",
        "# Every tank test uses it.",
        "def fill(tank, to):",
        '    with step("fill"):',
        "        [[o:tank.fill.write(OPEN)]]",
        "        wait_until(lambda: [[b:tank.pt.read()]] > to, timeout=s(60))",
        "        [[o:tank.fill.write(CLOSED)]]",
        "        wait(s(2))",
      ] },
      { name: "benches.py", note: "the one place that knows what differs", counts: ["5", "3", "3", "1 line"], lines: [
        "BENCHES = {",
        '    "STAND-1": Tank(fill="FV-201", vent="VV-202", pt="PT-100", supply="PS-1", limit=bar(8)),',
        '    "STAND-2": Tank(fill="FV-211", vent="VV-212", pt="PT-110", supply="PS-2", limit=bar(8)),',
        '    [[h:"STAND-3": Tank(fill="FV-221", vent="VV-222", pt="PT-120", supply="PS-3", limit=bar(25)),]]',
        "}",
        "",
        "# tests/fill_test.py: the same five lines, and they run on all three.",
        "def fill_test(tank):",
        "    with powered(tank.supply):",
        "        fill(tank, to=tank.limit)",
        "        hold(tank, s(20), max_drop=bar(0.3))",
        "        vent(tank)",
      ] },
    ];
    const what = ["Lines in the test", "Steps it shares", "Benches it runs on", "A new bench costs"];
    function showLevel(i) {
      const L = levels[i];
      $("#level-name").innerHTML = `${L.name}<span>${L.note}</span>`;
      code($("#level-code"), L.lines);
      $("#level-counts").innerHTML = what.map((w, k) => `<div><dt>${w}</dt><dd>${L.counts[k]}</dd></div>`).join("");
    }
    group($("#level"), d => showLevel(+d.level));
    showLevel(0);
  }

  /* ── 04 Sequences ───────────────────────────────────────────────── */
  {
    /* The same five steps at three stages. A step waits for the operator
       until it is trusted; then the sequence does it. `auto` says which
       steps the sequence does at each stage. */
    const steps = [
      { name: "power_on", ask: "Switch on PS-1.", s: [41, 5], does: ["[[o:ps1.write(ON)]]", "wait(5)"] },
      { name: "fill", ask: "Open FV-201. Close it at 8 bar.", s: [34, 20],
        does: ["[[o:fv201.write(OPEN)]]", "wait_until(lambda: [[b:pt100.read()]] > 8.0, timeout=60)", "[[o:fv201.write(CLOSED)]]", "wait(2)"] },
      { name: "hold", ask: "Wait 20 s. Drop under 0.3 bar?", s: [36, 20],
        does: ["p0 = [[b:pt100.read()]]", "wait(20)", 'expect(p0 - [[b:pt100.read()]] < 0.3, "tank holds pressure")'] },
      { name: "vent", ask: "Open VV-202 until the tank is empty.", s: [31, 10],
        does: ["[[o:vv202.write(OPEN)]]", "wait_until(lambda: [[b:pt100.read()]] < 0.2, timeout=30)", "[[o:vv202.write(CLOSED)]]"] },
      { name: "power_off", ask: "Switch off PS-1.", s: [12, 5], does: ["[[o:ps1.write(OFF)]]"] },
    ];
    const stages = [
      { auto: [0, 0, 0, 0, 0], note: "every step waits for the operator" },
      { auto: [0, 1, 0, 0, 0], note: "the fill is trusted, so the sequence does it" },
      { auto: [1, 1, 1, 1, 1], note: "as it ran for FILL-0412" },
    ];
    const clock = s => `09:${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
    function show(i) {
      const now = stages[i].auto, before = i ? stages[i - 1].auto : now;
      $("#manual-name").innerHTML = `tests/fill_test.py<span>${stages[i].note}</span>`;
      code($("#manual-code"), ["def fill_test():", ...steps.flatMap((st, k) => [
        `    with step("${st.name}"):`,
        ...(now[k] ? st.does.map(l => [`        ${l}`, { cls: before[k] ? "" : "add" }]) : [`        wait_for_ack("${st.ask}")`]),
      ])], 8);
      let t = 0;
      $("#manual-record").innerHTML = `<tr><th>Step</th><th>Done by</th><th>Start</th><th>End</th></tr>` + steps.map((st, k) => {
        const a = t; t += st.s[now[k]];
        return `<tr class="${now[k] !== before[k] ? "flip" : ""}"><td><b>${st.name}</b></td><td>${now[k] ? '<span class="by other">sequence</span>' : '<span class="by">operator, acknowledged</span>'}</td><td>${clock(a)}</td><td>${clock(t)}</td></tr>`;
      }).join("");
      const n = now.reduce((x, y) => x + y, 0);
      $("#manual-counts").innerHTML = `<div><dt>Steps in the run record</dt><dd>5 of 5</dd></div><div><dt>Acknowledged by the operator</dt><dd>${5 - n}</dd></div><div><dt>Done by the sequence</dt><dd>${n}</dd></div>`;
    }
    group($("#manual-stage"), d => show(+d.stage));
    show(0);
  }

  /* ── 05 The whole stack ─────────────────────────────────────────── */
  {
    const doc = [
      ["PT-100", "K3 · EL3054 · ch 1", "4–20 mA", "0–16 bar"],
      ["PS-1", "10.0.4.21 · SCPI", "V, I, P", "100 Hz"],
      ["FV-201", "FC-1 · out 1", "24 V coil", "hold 0.22 A"],
      ["VV-202", "FC-1 · out 2", "24 V coil", "hold 0.22 A"],
    ];
    const extra = ["TT-101", "K5 · EL3202 · ch 1", "Pt100", "−50–150 °C"];
    const toml = [
      "# Generated from hardware/stand-1.csv. Do not edit.",
      "[ethercat.K3]    # EL3054",
      '1 = { signal = "PT-100", unit = "bar", range = [0, 16] }',
      "",
      "[scpi.PS-1]      # 10.0.4.21",
      'signals = ["PS-1.V", "PS-1.I", "PS-1.P"]',
      "rate_hz = 100",
      "",
      "[dut.FC-1]",
      'out1 = { signal = "FV-201", hold_a = 0.22 }',
      'out2 = { signal = "VV-202", hold_a = 0.22 }',
    ];
    const tomlMore = [
      "",
      ["[ethercat.K5]    # EL3202", { cls: "add" }],
      ['1 = { signal = "TT-101", unit = "degC", sensor = "Pt100" }', { cls: "add" }],
    ];
    function showDrv(more) {
      const row = (r, cls = "") => `<tr class="${cls}">${r.map(c => `<td>${c}</td>`).join("")}</tr>`;
      $("#drv-doc").innerHTML = `<tr><th>Tag</th><th>Connected to</th><th>Signal</th><th>Detail</th></tr>` + doc.map(r => row(r)).join("") + (more ? row(extra, "new flip") : "");
      code($("#drv-code"), more ? [...toml, ...tomlMore] : toml);
      $("#drv-note").textContent = more ? "1 device, 1 signal added" : "";
      $("#drv-cmd").innerHTML = `<span class="prompt">$</span> python tools/gen_drivers.py hardware/stand-1.csv<br><span class="out">wrote drivers/stand-1.toml: ${more ? "4 devices, 7 signals" : "3 devices, 6 signals"}</span>`;
    }
    group($("#drv"), d => showDrv(+d.drv));
    showDrv(0);

    /* A layer: its name, what it is, its version when owned, and what is
       known about it when it was bought (null: nothing a run could record). */
    const layers = [
      ["Device under test", "FC-1 SN 007, rev C", "firmware 1.4.0", "firmware 1.4.0"],
      ["Sequence", "tests/fill_test.py", "a41c9e2", null, "a file on the bench computer"],
      ["Sequencer", "the runtime that steps through it", "0.9.2 · 3f8e1aa", "2024 R2"],
      ["Drivers", "drivers/stand-1.toml", "7c1d0f3", null, "set in dialogs, per channel"],
      ["Recorder", "100 Hz, into Parquet files", "0.7.0 · b12c0d4", null, "another vendor's"],
      ["Bench computer", "bench-pc.nix: kernel, EtherCAT master, clock", "51c77e0", null, "an image from two years ago"],
      ["Bench hardware", "hardware/stand-1.csv", "7c1d0f3", null, "a spreadsheet"],
      ["Lake", "the tables and their columns", "d09a6b2", null, "the data team's"],
    ];
    function showStack(own) {
      $("#stack-table").innerHTML = `<tr><th>Layer</th><th>What it is</th><th>In the run record</th></tr>` + layers.map(([n, w, v, b, how]) => {
        const known = own || b;
        return `<tr><td>${n}</td><td>${w}</td><td><span class="ver ${known ? "known" : "unknown"}">${known ? (own ? v : b) : "not recorded"}</span>${known ? "" : ` <span class="how">· ${how}</span>`}</td></tr>`;
      }).join("");
      const seenN = own ? layers.length : layers.filter(l => l[3]).length;
      $("#stack-counts").innerHTML = `<div><dt>Layers in the run record</dt><dd>${seenN} of ${layers.length}</dd></div>
        <div><dt>Layers you can diff</dt><dd>${own ? layers.length : 0} of ${layers.length}</dd></div>
        <div><dt>Deployed from</dt><dd>${own ? "one repository" : "many hands"}</dd></div>`;
    }
    group($("#own"), d => showStack(+d.own));
    showStack(1);
  }

  /* ── 06 Metadata ────────────────────────────────────────────────── */
  {
    const layers = [
      { say: "A number.", ask: null, lines: ["value       8.02"] },
      { unit: "bar", say: "The pressure at PT-100, a 0 to 16 bar transmitter that was calibrated in September.", ask: "Is the sensor inside its range?",
        lines: ["signal      PT-100", "unit        bar", "sensor      0–16 bar, 4–20 mA, SN 4471", "calibrated  2026-09-14"] },
      { unit: "bar", say: "23.0 s into FILL-0412, in the step fill, at the moment FV-201 closes.", ask: "Did the fill stop where the sequence said it would?",
        lines: ["run         FILL-0412", "time        2026-11-29 09:00:23.0", "step        fill", "sequence    tests/fill_test.py at a41c9e2"] },
      { unit: "bar", say: "Measured on FC-1 SN 007 running firmware 1.4.0, on STAND-1 exactly as it was built that day.", ask: "Does firmware 1.4.0 fill differently from 1.3.2?",
        lines: ["article     FC-1 SN 007, rev C", "firmware    1.4.0", "bench       STAND-1 at 7c1d0f3", "stack       sequencer 0.9.2, recorder 0.7.0, bench-pc 51c77e0"] },
    ];
    function showMeta(n) {
      const L = layers[n];
      $("#meta-card").innerHTML = `<p class="step-n">Sample 2,300 of PT-100</p><p class="big">8.02${L.unit ? `<span class="unit">${L.unit}</span>` : ""}</p>
        <p class="say">${L.say}</p>
        <p class="ask ${L.ask ? "" : "none"}"><b>What you can ask</b><span>${L.ask || "Nothing."}</span></p>`;
      const lines = [];
      layers.slice(0, n + 1).forEach((l, k) => {
        if (k) lines.push("");
        l.lines.forEach(t => lines.push(k === n && n ? [t, { cls: "add" }] : t));
      });
      code($("#meta-code"), lines);
    }
    let touched = false;
    group($("#meta"), d => { touched = true; showMeta(+d.meta); });
    showMeta(0);
    /* The layers are added once when the figure comes into view. */
    onSeen($("#fig-meta"), () => {
      if (calm) return;
      [1, 2, 3].forEach((n, k) => setTimeout(() => {
        if (touched) return;
        $$("#meta button").forEach((b, i) => b.setAttribute("aria-pressed", i === n));
        showMeta(n);
      }, 1500 + k * 1700));
    }, 0.6);
  }

  /* ── 07 The lake ────────────────────────────────────────────────────
     An illustrative model: a database node carries 8 TB and computes
     whether asked or not. A lake stores in one place, and each engineer
     who asks brings a DuckDB. */
  {
    const NODE_TB = 8;
    function draw() {
      const tb = +$("#k-data").value, users = +$("#k-users").value, nodes = Math.ceil(tb / NODE_TB);
      $("#o-data").value = `${tb} TB`;
      $("#o-users").value = users;
      $("#scale-db").innerHTML = `<p class="legend">${nodes} ${nodes === 1 ? "node" : "nodes"} · disk and compute in one box</p>` + '<span class="node"><i></i><i></i></span>'.repeat(nodes);
      $("#scale-db-count").innerHTML = `<b>${nodes}</b>${nodes === 1 ? "machine" : "machines"} running all day, whoever is asking`;
      $("#scale-lake").innerHTML = `<p class="legend">object storage · ${tb} TB</p><span class="store"><i style="width:${(tb / 200) * 100}%"></i></span>
        <p class="legend">compute · one DuckDB for each engineer who asks</p>` + '<span class="node cpu"><i></i></span>'.repeat(users);
      $("#scale-lake-count").innerHTML = `<b>1</b>small catalog database<b>${users}</b>${users === 1 ? "laptop" : "laptops"}, while they ask`;
    }
    $("#k-data").addEventListener("input", draw);
    $("#k-users").addEventListener("input", draw);
    draw();
  }

  /* ── 07 The lake: one query ───────────────────────────────────────────────────
     What lake.py printed. The queries here are the ones it runs. */
  {
    const WH = {
      "1.3.2": [["FILL-0401", 0.082], ["FILL-0402", 0.071], ["FILL-0403", 0.082], ["FILL-0404", 0.075], ["FILL-0405", 0.072], ["FILL-0406", 0.071]],
      "1.4.0": [["FILL-0407", 0.027], ["FILL-0408", 0.029], ["FILL-0409", 0.029], ["FILL-0410", 0.028], ["FILL-0411", 0.028], ["FILL-0412", 0.028]],
    };
    const MEAN = { "1.3.2": 0.076, "1.4.0": 0.028 }, FULL = 0.09;
    const head = [
      "WITH ps AS (",
      "    SELECT *, epoch(lead(ts) OVER w - ts) AS dt",
      "    FROM [[b:lake.ps1]]",
      "    WINDOW w AS (PARTITION BY run_id ORDER BY ts)",
    ];
    const one = fw => [
      ...head,
      ")",
      "SELECT r.run_id,",
      "       [[b:sum(ps.power_w * ps.dt) / 3600 AS wh]]",
      "FROM ps",
      "JOIN [[o:lake.steps st]] ON st.run_id = ps.run_id",
      "                  AND ps.ts >= st.t_start AND ps.ts < st.t_end",
      "JOIN [[o:lake.runs r]]   ON r.run_id = ps.run_id",
      "WHERE [[o:st.name = 'fill']]",
      "  AND [[b:ps.current_a > 0.1]]",
      [`  AND [[o:r.dut_firmware = '${fw}']]`, { cls: "hot" }],
      "GROUP BY r.run_id",
      "ORDER BY r.run_id;",
    ];
    const both = [
      ...head,
      "), per_run AS (",
      ["    SELECT r.run_id, [[o:r.dut_firmware]],", { cls: "hot" }],
      "           [[b:sum(ps.power_w * ps.dt) / 3600 AS wh]]",
      "    FROM ps",
      "    JOIN [[o:lake.steps st]] ON st.run_id = ps.run_id",
      "                      AND ps.ts >= st.t_start AND ps.ts < st.t_end",
      "    JOIN [[o:lake.runs r]]   ON r.run_id = ps.run_id",
      "    WHERE [[o:st.name = 'fill']]",
      "      AND [[b:ps.current_a > 0.1]]",
      "    GROUP BY ALL",
      ")",
      ["SELECT [[o:dut_firmware]], count(*) AS runs, [[b:avg(wh) AS wh]]", { cls: "hot" }],
      "FROM per_run",
      ["GROUP BY [[o:dut_firmware]];", { cls: "hot" }],
    ];
    const bar = (label, v) => `<div><span>${label}</span><i style="width:${((v / FULL) * 100).toFixed(1)}%"></i><span>${v.toFixed(3)} Wh</span></div>`;
    function showQuery(fw) {
      const side = $("#query-side");
      if (fw === "both") {
        code($("#query-code"), both);
        side.innerHTML = `<h3>The fill step, by firmware</h3><p class="src">2 rows · mean over 6 runs each</p>
          <div class="bars two">${bar("1.3.2", MEAN["1.3.2"])}${bar("1.4.0", MEAN["1.4.0"])}</div>
          <p class="verdict">From 1.4.0 the firmware holds a coil at a lower current once it has pulled in. The fill step takes <b>${Math.round((1 - MEAN["1.4.0"] / MEAN["1.3.2"]) * 100)} % less energy</b>.</p>`;
        return;
      }
      code($("#query-code"), one(fw));
      side.innerHTML = `<h3>The fill step on firmware ${fw}</h3><p class="src">${WH[fw].length} rows · PS-1, while it draws more than 0.1 A</p>
        <div class="bars">${WH[fw].map(([id, v]) => bar(id, v)).join("")}</div>
        <p class="verdict">${MEAN[fw].toFixed(3)} Wh on average. ${fw === "1.4.0" ? "FILL-0412 is the last row." : "Now ask the same of 1.4.0."}</p>`;
    }
    group($("#fw"), d => showQuery(d.fw));
    showQuery("1.4.0");

    /* The same question, asked of a lake that is a metadata database and files. */
    code($("#lakes-old"), [
      "# 1. Ask the metadata database for the files.",
      '[[o:runs = meta.query("SELECT run_id, path FROM runs"]]',
      "[[o:                  \" WHERE dut_firmware = '1.4.0'\")]]",
      "for run_id, path in runs:",
      "    # 2. Open each one with another library.",
      "    [[b:ps = pq.read_table(path).to_pandas()]]",
      "    # 3. Back to the metadata, for the step.",
      '    [[o:t0, t1 = step_times(run_id, "fill")]]',
      "    # 4. Cut, filter and integrate by hand.",
      '    [[b:ps = ps.query("@t0 <= ts < @t1 and current_a > 0.1")]]',
      "    [[b:dt = ps.ts.diff().dt.total_seconds()]]",
      "    [[b:wh[run_id] = (ps.power_w * dt).sum() / 3600]]",
    ]);
    code($("#lakes-new"), [
      "ATTACH 'ducklake:catalog.ducklake' AS lake;",
      "",
      "-- Then the query above. That is all of it.",
    ]);
  }

  /* ── 08 Agents ──────────────────────────────────────────────────── */
  {
    const run = (id, wh, hw, hot) => `${id}  ${wh}  1.4.0  a41c9e2  ${hot ? `<mark>${hw}</mark>` : hw}`;
    /* The plot the agent makes: the supply current over the fill step, for
       the last good run and the first bad one. Time counts from the start
       of the step; the valve is open for the first 18 s. */
    const X = t => 46 + 538 * t / 20, Y = a => 190 - 162 * a / 0.8;
    const open = RUN.fv[1] - RUN.fv[0];
    const label = (cls, a, id, says) =>
      `<rect class="key ${cls}" x="${X(3)}" y="${Y(a) - 17}" width="8" height="8"/><text x="${X(3) + 14}" y="${Y(a) - 9}"><tspan class="t-b">${id}</tspan> · ${says}</text>`;
    const plot = `<svg viewBox="0 0 600 216" role="img" aria-label="PS-1 current over the fill step. In FILL-0412 it pulls in at 0.62 A and drops to 0.22 A while the valve is open. In FILL-0413 it stays at 0.62 A until the valve closes.">
<text class="t-s" x="46" y="14">PS-1 current · A</text>
${[0.2, 0.4, 0.6, 0.8].map(a => `<path class="gridl" d="M${X(0)} ${Y(a)}H${X(20)}"/>`).join("")}
${[0, 0.2, 0.4, 0.6, 0.8].map(a => `<text class="t-s" x="${X(0) - 8}" y="${Y(a) + 3}" text-anchor="end">${a.toFixed(1)}</text>`).join("")}
<path class="gridl" d="M${X(open)} ${Y(0.8)}V${Y(0)}"/><text class="t-s" x="${X(open) - 6}" y="${Y(0.8) + 10}" text-anchor="end">FV-201 closes</text>
<path class="axis" d="M${X(0)} ${Y(0)}H${X(20)}"/>
${[0, 5, 10, 15, 20].map(t => `<text class="t-s" x="${X(t)}" y="${Y(0) + 15}" text-anchor="middle">${t}${t === 20 ? " s" : ""}</text>`).join("")}
<path class="ln bad" d="M${X(0)} ${Y(0.03)}V${Y(0.62)}H${X(open)}V${Y(0.03)}H${X(20)}"/>
<path class="ln good" d="M${X(0)} ${Y(0.03)}V${Y(0.62)}H${X(0.2)}V${Y(0.22)}H${X(open)}V${Y(0.03)}H${X(20)}"/>
${label("bad", 0.62, "FILL-0413", "0.62 A until the valve closes")}${label("good", 0.22, "FILL-0412", "0.62 A to pull in, then 0.22 A to hold")}
</svg>`;
    const play = chat($("#agent-term"), [
      ["you", "The fill step took almost three times the energy in the last three runs. Why?"],
      ["agent", "I'll look at what the lake knows about those runs."],
      ["tool", "duckdb lake -c \"DESCRIBE runs\"", "run_id · started · bench · <mark>bench_hardware</mark> · sequence_commit · dut_serial · dut_hardware · dut_firmware"],
      ["tool", "duckdb lake -c \"SELECT run_id, wh, dut_firmware, sequence_commit, bench_hardware FROM fill_energy ORDER BY run_id DESC LIMIT 5\"",
        [run("FILL-0415", "0.079", "e7f3a90", 1), run("FILL-0414", "0.081", "e7f3a90", 1), run("FILL-0413", "0.080", "e7f3a90", 1), run("FILL-0412", "0.028", "7c1d0f3"), run("FILL-0411", "0.028", "7c1d0f3")].join("\n")],
      ["agent", "Same firmware, same sequence. What changed is the bench hardware, between FILL-0412 and FILL-0413. I'll plot the supply current of both runs during the fill."],
      ["tool", "python plot.py \"SELECT run_id, t, current_a FROM fill_current WHERE run_id IN ('FILL-0412', 'FILL-0413')\"", "wrote <mark>fill-current.svg</mark>"],
      ["shown", "fill-current.svg", plot],
      ["agent", "In FILL-0413 the coil never drops to its hold current. It stays at 0.62 A for the 18 s the valve is open."],
      ["tool", "git log --oneline 7c1d0f3..e7f3a90 -- hardware/", "<mark>e7f3a90</mark>  FV-201: coil replaced with the one we had in stock"],
      ["tool", "git diff 7c1d0f3 e7f3a90 -- hardware/stand-1.csv", "-FV-201,FC-1 out 1,24 V coil,<mark>hold 0.22 A</mark>\n+FV-201,FC-1 out 1,24 V coil,"],
      ["agent", "Found it. FV-201 got a new coil, and its row lost the hold current. Without one, the firmware drives the coil at full current for as long as it is open."],
      ["agent", "The datasheet of the new coil gives 0.25 A. I put that in the hardware list and regenerated the drivers."],
      ["made", "Pull request opened", "1 line in hardware/stand-1.csv · drivers regenerated · plot attached · checks pass"],
    ]);
    onSeen($("#agent-term"), play, 0.5);
    $("#agent-replay").addEventListener("click", play);
  }
})();
