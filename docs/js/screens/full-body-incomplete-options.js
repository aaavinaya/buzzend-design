/* Full Body results — design options for a run the user ENDED EARLY (✕), 2026-12-06.
   The ask: a run left mid-way must not show stars ("1 Star · Good start" today); it reads as Incomplete.
   Stars are only for a run that went start to end — every exercise played out, targets met or not.
   Same numbers as the reported screenshot (Trio · Easy, ✕ after 4 jumping jacks). The finished run on the
   left is unchanged and only here for contrast. Everything else on the screen stays as it is today. */
window.FullBodyIncompleteOptions = (function () {
  const I = (n, s) => window.Icons.svg(n, s);
  const statusbar = `<div class="statusbar"><span>6:52</span><span>5G&nbsp;&nbsp;·&nbsp;&nbsp;39%</span></div>`;
  const star = `<span class="fbi-star">${I("star", 20)}</span>`;

  const ENDED = {
    line: "Trio · Easy",
    tiles: [["4", "/20", "reps"], ["0", "/1", "done"], ["1", "", "kcal"], ["0:04", "/2:40", "time"]],
    rows: [{ name: "Jumping Jacks", icon: "jumping", sub: "0:04 · 16 missed", c: "4/20", ok: false }],
    cheer: "Something came up — no worries. The work you did still counts. 👍",
  };
  const FINISHED = {
    line: "Trio · Easy",
    tiles: [["58", "/65", "reps"], ["2", "/3", "done"], ["9", "", "kcal"], ["2:31", "/2:40", "time"]],
    rows: [
      { name: "Jumping Jacks", icon: "jumping", sub: "0:38", c: "20/20", ok: true },
      { name: "High Knees", icon: "walk", sub: "0:50 · 7 missed", c: "18/25", ok: false },
      { name: "Squats", icon: "squat", sub: "0:45", c: "20/20", ok: true },
    ],
    cheer: "You showed up and put in real work. Chip away at those targets next time. 🙌",
  };

  const tiles = (d) => `<div class="fbi-tiles">${d.tiles.map(([v, u, l]) =>
    `<div class="fbi-tile"><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join("")}</div>`;
  const rows = (d) => `<div class="fbi-lbl">Each exercise</div>${d.rows.map((r) => `<div class="fbi-row">
      <span class="fig">${I(r.icon, 24)}</span>
      <div class="tx"><b>${r.name}</b><span>${r.sub}</span></div>
      <span class="c ${r.ok ? "ok" : ""}">${r.c}${r.ok ? " " + I("check", 14) : ""}</span></div>`).join("")}`;
  const routineLine = (d) => `<div class="fbi-line">${I("fb-basics", 16)} ${d.line}</div>`;
  const bar = `<div class="fbi-bar"><span class="fbi-home">${I("home", 22)}</span>
      <span class="fbi-ghost">${I("activity", 18)} Retry</span><span class="fbi-share">${I("share", 18)} Share</span></div>`;
  const phone = (d, hero) => `<div class="screen-box"><div class="screen">${statusbar}<div class="fbi">
      <div class="fbi-scroll">${hero}${tiles(d)}${rows(d)}<div class="fbi-cheer">${d.cheer}</div></div>${bar}</div></div></div>`;

  // Unchanged: a run that went start to end keeps its stars, whatever the reps.
  const finished = () => phone(FINISHED, `${routineLine(FINISHED)}<div class="fbi-hero partial">
      <div class="fbi-badge">${I("flag", 15)} Partially completed</div>
      <div class="fbi-stars">${star} 4 Stars</div><div class="fbi-band">Strong effort</div></div>`);
  // Today, for reference: the ✕ run still gets "1 Star · Good start".
  const today = () => phone(ENDED, `${routineLine(ENDED)}<div class="fbi-hero ended">
      <div class="fbi-badge">${I("alert", 15)} Ended early</div>
      <div class="fbi-stars">${star} 1 Star</div><div class="fbi-band">Good start</div></div>`);

  // 1 · the word takes the stars' place; the badge still says why.
  const o1 = () => phone(ENDED, `${routineLine(ENDED)}<div class="fbi-hero ended">
      <div class="fbi-badge">${I("alert", 15)} Ended early</div>
      <div class="fbi-big">Incomplete</div>
      <div class="fbi-why">Finish the whole workout to earn stars.</div></div>`);
  // 2 · one quiet pill where the gold one was — the status says it all.
  const o2 = () => phone(ENDED, `${routineLine(ENDED)}<div class="fbi-hero ended">
      <div class="fbi-pill">${I("clock", 19)} Incomplete</div>
      <div class="fbi-why">No stars this time — stars come with a full workout.</div></div>`);
  // 3 · no coloured hero at all — the neutral card the 0-rep run already uses.
  const o3 = () => phone(ENDED, `${routineLine(ENDED)}<div class="fbi-card">
      <span class="ic">${I("alert", 26)}</span><h3>Incomplete</h3>
      <p>You ended this workout early. Finish it start to end to earn stars.</p></div>`);

  const GROUPS = [
    { title: "For contrast — not changing", desc: "Left: a run that went start to end keeps its stars even with missed reps. Right: what a ✕ run shows today.", cols: [
      { tag: "Stays", title: "Finished, some reps missed", desc: "Every exercise played out → Partially completed · ★ stars · verdict, exactly as today.", render: finished },
      { tag: "Today", title: "Ended early (✕) — the bug", desc: "Left after 4 jumping jacks, yet it shows ★ 1 Star · Good start.", render: today },
    ] },
    { title: "Ended early (✕) — pick one", desc: "No stars and no verdict anywhere on the screen. Tiles, rows, the closing line, Retry and Share stay as they are (the reps still count).", cols: [
      { tag: "1 ★", title: "Incomplete in the hero", desc: "Same grey hero and “Ended early” badge; “Incomplete” in the stars’ place and one line on how to earn stars. Smallest change, still says why.", render: o1 },
      { tag: "2", title: "Incomplete pill", desc: "The badge goes; a white outline pill replaces the gold one. Shortest — “Ended early” no longer shows on this screen.", render: o2 },
      { tag: "3", title: "Neutral card", desc: "No coloured hero: the plain card the 0-rep result uses, with “Incomplete” and a hint. Calmest, but looks like an error state.", render: o3 },
    ] },
  ];

  const SPEC = `<div class="fbi-spec"><h2>Build spec (after a pick)</h2><ul>
    <li><b>Rule (Domain, both apps):</b> stars and the verdict show only for a run that went start to end — status <code>COMPLETED</code> or <code>PARTIAL</code>. A run left with ✕ (<code>ENDED</code>) earns none.</li>
    <li><b>What counts as start to end:</b> every exercise played out, each ending on its target or when its time ran out. Missing reps is fine. Only a confirmed ✕ ends a run early (there is no skip).</li>
    <li><b>Ended early (✕) results:</b> the picked option — “Incomplete”, no stars, no verdict. Tiles, per-exercise rows, the closing line, Home · Retry · Share unchanged.</li>
    <li><b>0 reps still wins:</b> a ✕ run with no reps keeps the “No reps counted” card (no stars there today either).</li>
    <li><b>Saved runs:</b> the app still saves the run as <code>ENDED</code> and its reps still count (backend unchanged). Any screen that shows a saved run’s stars (run detail, Share your day, feed card) shows none for an <code>ENDED</code> run. Those runs aren’t listed there today; this keeps it so.</li>
    <li><b>Unchanged:</b> unlocking (needs a <code>COMPLETED</code> run already), the completion voice line (already silent after ✕), analytics.</li>
  </ul></div>`;

  function start(mountEl) {
    mountEl.innerHTML = `<div class="pv-canvas">
      <div class="pv-head"><h1>Full Body results — ended early (✕)</h1><p>Not in the prototype · stars only for a workout done start to end · 🌙 top right for dark</p></div>
      ${GROUPS.map((g) => `<div class="fbi-group"><h2>${g.title}</h2><p>${g.desc}</p>
        <div class="pv-scroll"><div class="pv-wrap">
          ${g.cols.map((c) => `<div class="pv-col">
            <div class="pv-lab"><div class="pv-tagrow"><span class="pv-tag">${c.tag}</span><b>${c.title}</b></div><p>${c.desc}</p></div>
            ${c.render()}</div>`).join("")}
        </div></div></div>`).join("")}
      ${SPEC}
    </div>`;
    window.Icons.init(mountEl);
  }
  return { start };
})();
