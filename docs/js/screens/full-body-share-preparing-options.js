/* Full Body results — Share always on (2026-12-07, the user's pick "Open preview, show 'Preparing'").
   Share used to wait ~1 s, faded with a spinner, while the workout video was still being saved (a 0.5 s filming tail,
   then the phone writing the file). Now Share is enabled at once and opens the clip Preview straight away; the Preview
   says the video is being prepared until the file lands, then plays it. Numbers from the reported screenshot
   (Quad · Hard, 185/185). */
window.FullBodySharePreparingOptions = (function () {
  const I = (n, s) => window.Icons.svg(n, s);
  const statusbar = `<div class="statusbar"><span>11:59</span><span>5G&nbsp;&nbsp;·&nbsp;&nbsp;48%</span></div>`;

  // ---- the results screen (light) ----
  const results = (shareWaiting) => `<div class="screen-box"><div class="screen">${statusbar}<div class="fsp-res">
      <div class="fsp-res-body">
        <div class="fsp-line">${I("fb-max", 16)} Quad · Hard</div>
        <div class="fsp-hero"><div class="fsp-badge">${I("check", 14)} Completed</div>
          <div class="fsp-stars">${I("star", 20)} 5 Stars</div><div class="fsp-band">Outstanding</div></div>
        <div class="fsp-tiles">${[["185", "/185", "reps"], ["4", "/4", "done"], ["37", "", "kcal"], ["4:24", "/5:15", "time"]]
          .map(([v, u, l]) => `<div class="fsp-tile"><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join("")}</div>
        <p class="fsp-note">${shareWaiting
          ? "Share is faded with a spinner until the video file is written (~1 s; longer after a long routine)."
          : "Share is enabled the moment results show. Tapping it opens the Preview at once."}</p>
      </div>
      <div class="fsp-bar"><span class="fsp-home">${I("home", 22)}</span>
        <span class="fsp-ghost">${I("activity", 18)} Retry</span>
        <span class="fsp-share ${shareWaiting ? "waiting" : ""}">${shareWaiting ? '<span class="fsp-spin sm light"></span>' : I("share", 18)} Share</span></div>
    </div></div></div>`;

  // ---- the dark clip Preview ----
  // `ready`: Post ▾, Edit video and Save copy work only once the video is there (they are dimmed until then).
  const preview = (clip, ready = false) => `<div class="screen-box"><div class="screen fsp-dark">${statusbar}<div class="fsp">
      <div class="fsp-top"><span class="fsp-back">${I("back", 20)}</span><b>Preview</b>
        <span class="fsp-post ${ready ? "" : "fsp-off"}"><span>Post</span><i></i>${I("chevron", 14)}</span></div>
      <div class="fsp-clip">${clip}</div>
      <div class="fsp-foot ${ready ? "" : "fsp-off"}"><span class="fsp-btn">${I("edit", 16)} Edit video</span>
        <span class="fsp-btn">${I("download", 16)} Save copy</span></div>
    </div></div></div>`;

  const today = () => preview(`<span class="fsp-spin light"></span>`);

  // 1 · a spinner and two lines, centred: says what is happening and that it is short.
  const o1 = () => preview(`<div class="fsp-o1"><span class="fsp-spin" style="display:inline-block"></span>
      <h3>Preparing your video…</h3><p>This takes a second or two.</p></div>`);

  // 2 · the same pill as "Applying edits…" over a soft shimmer: the app's existing way to say a video is on its way.
  const o2 = () => preview(`<div class="fsp-shimmer"></div>
      <span class="fsp-pill"><span class="fsp-spin sm"></span>Preparing video…</span>`);

  // 3 · a card with the workout it is for, and a moving bar: something to look at while it lands.
  const o3 = () => preview(`<div class="fsp-card"><span class="ic">${I("fb-max", 28)}</span>
      <h3>Quad · Hard</h3><div class="meta">185 reps · 4:24</div>
      <div class="fsp-track"></div><div class="wait">Preparing your video…</div></div>`);

  // The video couldn't be saved (rare): said once, with a way back. Same for every option.
  const failed = () => preview(`<div class="fsp-fail"><span class="ic">${I("alert", 26)}</span>
      <h3>Couldn't save the video</h3><p>Your workout and reps are saved. Only the video is missing.</p>
      <span class="go">${I("back", 16)} Back to results</span></div>`);

  const GROUPS = [
    { title: "Results — Share is always on", desc: "No more faded Share. Home and Retry are unchanged.", cols: [
      { tag: "Today", title: "Share waits", desc: "Faded with a spinner until the video file is written.", render: () => results(true) },
      { tag: "New", title: "Share enabled at once", desc: "Tap it any time: the Preview opens straight away.", render: () => results(false) },
    ] },
    { title: "Preview while the video is being saved — pick one", desc: "Shows for about a second (longer after a long routine), then the video plays by itself. Post ▾, Edit video and Save copy are dimmed until then.", cols: [
      { tag: "Today", title: "Bare spinner", desc: "What the Preview shows now if opened early: a white spinner on black, nothing said.", render: today },
      { tag: "1 ★", title: "Spinner + words", desc: "“Preparing your video…” and “This takes a second or two.” Clearest; plain.", render: o1 },
      { tag: "2", title: "Pill, like “Applying edits”", desc: "The pill the app already shows while an edit renders, over a soft shimmer. Most consistent with the app.", render: o2 },
      { tag: "3", title: "Workout card", desc: "The routine, reps and time with a moving bar. Most to look at; a new element.", render: o3 },
    ] },
    { title: "If the video couldn't be saved", desc: "Rare (the phone couldn't write the file). Same for every option: the run is saved, only the video is missing.", cols: [
      { tag: "All", title: "Couldn't save the video", desc: "Says it once, with “Back to results”. Post ▾, Edit video and Save copy stay dimmed.", render: failed },
    ] },
  ];

  const SPEC = `<div class="fsp-spec"><h2>Build spec (after a pick) — iOS and Android</h2><ul>
    <li><b>Share:</b> shown as today (only when reps were counted) and enabled the moment results show — no spinner, no fade.</li>
    <li><b>Tap Share:</b> opens the Preview at once. While the video is being saved it shows the picked state; the moment the file lands the video plays by itself, with its music and overlay as today.</li>
    <li><b>Until the video is there:</b> Post ▾, Edit video and Save copy are dimmed and do nothing. Back works as today (the discard question).</li>
    <li><b>Video couldn't be saved:</b> the “Couldn't save the video” state with “Back to results”. On results, Share then stays enabled and opens this state again.</li>
    <li><b>Nothing else changes:</b> the 0.5 s filming tail, how the file is written, the run's save and its reps.</li>
  </ul></div>`;

  function start(mountEl) {
    mountEl.innerHTML = `<div class="pv-canvas">
      <div class="pv-head"><h1>Full Body — Share always on, Preview while the video is saved</h1><p>Not in the prototype · your pick “Open preview, show ‘Preparing’” · 🌙 top right for dark</p></div>
      ${GROUPS.map((g) => `<div class="fsp-group"><h2>${g.title}</h2><p>${g.desc}</p>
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
