/* Today section — Streak + My Activities + My Challenges merged into ONE Home section.
   Six separate designs (A–F), each rendered for six states, next to the current three sections.
   Nothing here touches the Home page until one is picked.

   EVERY design keeps everything the three current sections do (HomeStreakSection, MyActivitySection,
   ChallengesSection in the apps) — see FEATURES below, which the page lists as a checklist:
     Streak      number · Active / Broken / Inactive · tap → the streak page (restore lives there)
     Activities  Share your day (only with something to share) · steps vs goal, tap → your Stats ·
                 edit the step goal (✎) · Full Body runs (name · level · reps · ★ stars, tap → run detail) ·
                 today's single workouts (reps, tap → your Stats) · Start workout / Add activity ·
                 calories · distance · active time · "Enable step tracking" when steps are off · empty note
     Challenges  See all · workout glyph (single, Multi "+N", Full Body) · name · Day X · Elimination badge ·
                 tap → challenge · group chat · running first, then upcoming · more load as you scroll ·
                 "No challenges yet" + Browse challenges
   …plus the new ask: today's status per challenge — a green check when today's target is met, otherwise
   what's left ("18 reps left", "12 min left", "15 sit-ups left", "1 run left"). */
window.TodaySection = (function () {
  const I = (n, s) => window.Icons.svg(n, s);
  const W = (k, s, f) => window.Icons.workout(k, s, f || "real");
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const ACC = ["#3B82F6", "#8B5CF6", "#14BB4C", "#F59E0B"];          // Home's challenge colours, by rail position
  const EXN = { squat: "Squats", pushup: "Push-ups", jumping: "Jumping Jacks", walk: "Walk", situp: "Sit-ups" };
  const EXL = { squat: "squats", pushup: "push-ups", jumping: "jumping jacks", situp: "sit-ups" };

  /* ── challenges: running first (server order), then upcoming.
     Only ELIMINATION challenges have a daily target, so only they get ✓ / "what's left" (todayTarget vs today's
     score). A STANDARD challenge has no daily target: it shows the member's own count for today ("50 reps today"). ── */
  const CH = [
    { id: "c1", n: "Jumping Jack Battle", setup: "single", i: "jumping", elim: true, day: 3, target: 40, unit: "reps", what: "40 jumping jacks" },
    { id: "c2", n: "Squad Squats", setup: "single", i: "squat", day: 9, unit: "reps", what: "Standard · most reps wins" },
    { id: "c3", n: "Morning Walk", setup: "single", i: "walk", day: 12, unit: "steps", what: "Standard · most steps wins" },
    { id: "c4", n: "Total Body Trio", setup: "multi", elim: true, multi: [["squat", 30], ["pushup", 20], ["situp", 20]], day: 6, what: "3 workouts" },
    { id: "c5", n: "Full Body Week", setup: "fullbody", elim: true, day: 4, target: 1, unit: "run", what: "Trio · Medium" },
    { id: "c6", n: "Push-up Power", setup: "single", i: "pushup", upcoming: "Starts tomorrow", soon: "Tomorrow", what: "80 push-ups" },
  ];
  const RUN = { name: "Trio", level: "Medium", reps: 60, stars: 4 };
  const STATES = {
    progress: { label: "In progress", streak: { n: 47, st: "active", today: true },
      steps: { v: 3000, goal: 6000 }, singles: [["squat", 120], ["pushup", 80], ["jumping", 22]], runs: [RUN],
      kcal: 200, dist: "3.8 km", active: "55m",
      done: { c1: 22, c2: 50, c3: 4210, c4: { squat: 30, pushup: 20, situp: 5 }, c5: 1 } },
    done: { label: "All done", streak: { n: 47, st: "active", today: true },
      steps: { v: 6420, goal: 6000 }, singles: [["squat", 120], ["pushup", 85], ["jumping", 40], ["situp", 20]], runs: [RUN],
      kcal: 330, dist: "5.1 km", active: "1h 12m",
      done: { c1: 40, c2: 120, c3: 9800, c4: { squat: 30, pushup: 20, situp: 20 }, c5: 1 } },
    nothing: { label: "Nothing yet today", streak: { n: 47, st: "active", today: false, left: "5h left" },
      steps: { v: 420, goal: 6000 }, singles: [], runs: [], kcal: 18, dist: "0.3 km", active: "4m", done: {} },
    broken: { label: "Streak broken", streak: { n: 0, st: "broken" },
      steps: { v: 1200, goal: 6000 }, singles: [], runs: [], kcal: 48, dist: "0.9 km", active: "14m", done: {},
      out: ["c1"] },                                   // knocked out of the Elimination: "Out" (D31)
    stepsoff: { label: "Step tracking off", streak: { n: 47, st: "active", today: true }, stepsOff: true,
      steps: null, singles: [["squat", 120], ["pushup", 80], ["jumping", 22]], runs: [RUN],
      kcal: 150, dist: "0 km", active: "41m",
      done: { c1: 22, c2: 50, c3: 4210, c4: { squat: 30, pushup: 20, situp: 5 }, c5: 1 } },
    new: { label: "New user", isNew: true, streak: { n: 0, st: "inactive" },
      steps: null, singles: [], runs: [], kcal: 0, dist: "0 km", active: "0m", done: {}, noChallenges: true },
  };
  let cur = "progress";

  function model() {
    const s = STATES[cur];
    const ch = s.noChallenges ? [] : CH.map((c, k) => {
      const o = Object.assign({}, c, { acc: ACC[k % ACC.length] });
      if (c.upcoming) return Object.assign(o, { ok: false, ck: false, up: true, pct: 0 });
      if (c.elim && (s.out || []).includes(c.id)) return Object.assign(o, { out: true, ok: false, ck: false, pct: 0, leftTxt: "You're out" });
      if (!c.elim) {                                   // Standard: no daily target → today's own count;
        const d = s.done[c.id] || 0;                   // ✓ once there's at least 1 rep or step today (review 2, D22)
        return Object.assign(o, { std: true, ok: false, ck: d > 0, pct: 0, d,
          todayTxt: d > 0 ? `${fmt(d)} ${c.unit === "min" ? "min" : c.unit === "steps" ? "steps" : "reps"} today` : "Nothing yet today" });
      }
      if (c.setup === "multi") {
        const d = s.done[c.id] || {};
        const parts = c.multi.map(([k2, t]) => ({ k: k2, t, d: Math.min(d[k2] || 0, t) }));
        const tot = parts.reduce((a, p) => a + p.t, 0), got = parts.reduce((a, p) => a + p.d, 0);
        const open = parts.filter((p) => p.d < p.t);
        return Object.assign(o, { parts, got, ok: !open.length, ck: !open.length, pct: got / tot,
          leftTxt: open.length === 1 ? `${open[0].t - open[0].d} ${EXL[open[0].k]} left` : `${open.length} workouts left` });
      }
      const d = Math.min(s.done[c.id] || 0, c.target), left = c.target - d;
      return Object.assign(o, { d, left, ok: left <= 0, ck: left <= 0, pct: d / c.target,
        leftTxt: c.unit === "min" ? `${left} min left` : c.unit === "run" ? `${left} run left` : `${fmt(left)} ${left === 1 ? "rep" : "reps"} left` });
    });
    const running = ch.filter((c) => !c.up), targeted = running.filter((c) => !c.std);
    const reps = s.singles.reduce((a, w) => a + w[1], 0) + s.runs.reduce((a, r) => a + r.reps, 0);
    const st = s.steps;
    return Object.assign({}, s, { ch, running, counted: running.filter((c) => !c.out), reps,
      stepPct: st ? Math.min(1, st.v / st.goal) : 0, stepsOk: !!st && st.v >= st.goal,
      targeted, standard: running.filter((c) => c.std),
      doneN: targeted.filter((c) => c.ok).length, ckN: running.filter((c) => c.ck).length, pending: targeted.filter((c) => !c.ok), finished: targeted.filter((c) => c.ok),
      upcoming: ch.filter((c) => c.up),
      hasWorkouts: s.singles.length + s.runs.length > 0,
      hasData: !!st || s.singles.length + s.runs.length > 0,
      canShare: (st && st.v > 0) || s.singles.length + s.runs.length > 0 });
  }

  /* ═════════ shared parts — every design builds from these, so no design can drop a feature ═════════ */
  const go = (what) => `TodaySection.act('${what}')`;
  const tint = (c, a) => `color-mix(in srgb, ${c} ${a}%, transparent)`;
  const check = (s) => `<span class="ts-ck" style="width:${s}px;height:${s}px">${I("check", Math.round(s * 0.6))}</span>`;
  // Not started yet (home-today D30): the check's twin in grey, a clock, where the ✓ goes.
  const soon = (s) => `<span class="ts-soon" style="width:${s}px;height:${s}px">${I("clock", Math.round(s * 0.6))}</span>`;
  const elim = (short) => `<span class="ts-elim" title="Elimination">${I("target", 9)}${short ? "" : "ELIMINATION"}</span>`;
  function ring(pct, size, sw, color, track, center, cls) {
    const r = (size - sw) / 2, C = 2 * Math.PI * r, off = C * (1 - Math.max(0, Math.min(1, pct)));
    return `<span class="ts-ring ${cls || ""}" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"/>
      ${pct > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"
        stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` : ""}</svg>
      ${center ? `<span class="ts-rc">${center}</span>` : ""}</span>`;
  }

  // streak: the app's three states, plus "Xh left" when today isn't done yet. The whole thing opens the streak page.
  const STK = { active: ["Active", "check", "ok"], broken: ["Broken", "x", "bad"], inactive: ["Inactive", "", "off"] };
  const stPill = (m) => `<span class="ts-stat ${STK[m.streak.st][2]}"><i></i>${STK[m.streak.st][0]}</span>`
    + (m.streak.st === "active" && !m.streak.today ? `<span class="ts-stat risk">${I("clock", 11)}${m.streak.left} to keep it</span>` : "");
  function emblem(m, size, badgeHtml) {
    const [, badge, cls] = STK[m.streak.st];
    return `<span class="ts-emb ${cls}" style="width:${size}px;height:${size}px">${I("flame", Math.round(size * 0.52))}
      ${badgeHtml || `<span class="ts-badge ${cls}">${badge ? I(badge, 10) : "<i></i>"}</span>`}</span>`;
  }

  /* Review 6 (2026-12-06, home-today D37 — the user picked A "One pill" + "Ends in 5h"): "5h left to keep it" is confusing, and as a second pill it wraps to a third row (the Steps
     tile beside it grows with it). Options for an active streak with nothing logged today — none adds a row:
     swap = ONE pill: amber "Work out today" in place of the green "Active" (the flame's ✓ turns into a clock) ·
     pair = "Active" + a short "🕒 5h" side by side · badge = "Active" stays, the flame's corner shows "5h" in amber ·
     now = the build. The server's `hoursLeft` reads "5h left" (whole hours to the end of the day, hidden under 1h). */
  const STREAK_OPTS = {
    swap: ["One pill", "One status at a time. Until today's workout is in, the green “Active” becomes an amber pill with a clock, and the flame's ✓ becomes a clock. Once you work out it goes back to “Active” and ✓."],
    pair: ["Active + time", "“Active” stays. The time left shrinks to a short amber “🕒 5h” beside it, so both fit on one row."],
    badge: ["Time on the flame", "“Active” stays and nothing is added under it. The ✓ on the flame becomes an amber “5h” until today's workout is in."],
    now: ["Now", "The build: “5h left to keep it” as a second pill, which wraps to a third row."],
  };
  const STREAK_WORDS = {
    today: ["Work out today", () => "Work out today"],
    towork: ["5h to work out", (h) => `${h} to work out`],
    ends: ["Ends in 5h", (h) => `Ends in ${h}`],
  };
  const atRisk = (m) => m.streak.st === "active" && !m.streak.today;
  const hrs = (m) => String(m.streak.left || "").replace(/\s*left$/i, "");
  function streakTile(m, o) {
    const v = (o && o.streak) || "now", risk = atRisk(m);
    const active = `<span class="ts-stat ok"><i></i>Active</span>`;
    let pills = stPill(m), badge = null;
    if (risk && v === "swap") {
      pills = `<span class="ts-stat risk">${I("clock", 11)}${STREAK_WORDS[(o && o.word) || "today"][1](hrs(m))}</span>`;
      badge = `<span class="ts-badge risk">${I("clock", 10)}</span>`;
    } else if (risk && v === "pair") {
      pills = `${active}<span class="ts-stat risk">${I("clock", 11)}${hrs(m)}</span>`;
    } else if (risk && v === "badge") {
      pills = active;
      badge = `<span class="ts-badge risk txt">${hrs(m)}</span>`;
    }
    return `<button class="t4-t t4-streak ${STK[m.streak.st][2]}${!m.steps && !m.stepsOff ? " wide" : ""}" onclick="${go("streak")}"><span class="t4-fl">${emblem(m, 30, badge)}</span><b>${m.streak.n}<small>day streak</small></b><span class="t4-pills${v === "now" ? "" : " one"}">${pills}</span></button>`;
  }
  const streakTitle = (m) => m.streak.st === "active" ? `${m.streak.n}-day streak` : m.streak.st === "broken" ? "Streak broken" : "No streak yet";

  // steps: tap → your Stats (Day); ✎ edits the goal; steps off → Enable step tracking
  const editBtn = (cls) => `<button class="ts-edit ${cls || ""}" onclick="event.stopPropagation();${go("goal")}" aria-label="Edit step goal">${I("edit", 12)}</button>`;
  const stepRing = (m, size, sw) => ring(m.stepPct, size, sw, m.stepsOk ? "var(--ts-ok)" : "var(--primary)", "var(--surface-alt)",
    `<span style="color:${m.stepsOk ? "var(--ts-ok)" : "var(--primary)"};display:grid">${I(m.stepsOk ? "check" : "footprints-line", Math.round(size * 0.4))}</span>`);
  const enableSteps = (cls) => `<button class="ts-enable ${cls || ""}" onclick="event.stopPropagation();${go("steps")}">${I("footprints-line", 14)}Enable step tracking</button>`;

  // today's workouts: one chip per Full Body RUN (opens its detail) and per single workout (opens your Stats)
  const runChip = (r, cls) => `<button class="ts-run ${cls || ""}" onclick="event.stopPropagation();${go("run")}">
      <span class="ts-runic">${I("target", 13)}</span><b>${r.name}</b><span class="ts-lv">· ${r.level}</span><b>${r.reps}</b>
      <span class="ts-stars">${I("star", 10)}${r.stars}</span></button>`;
  const singleChip = (w, cls) => `<button class="ts-wk ${cls || ""}" onclick="event.stopPropagation();${go("stats")}">${W(w[0], 20)}<b>${w[1]}</b></button>`;
  const startChip = (m, cls) => `<button class="ts-startc ${cls || ""}" onclick="event.stopPropagation();${go("start")}">${I("plus", 14)}${m.isNew ? "Add activity" : m.hasWorkouts ? "Start" : "Start a workout"}</button>`;
  const workoutChips = (m, cls) => m.runs.map((r) => runChip(r, cls)).join("") + m.singles.map((w) => singleChip(w, cls)).join("") + startChip(m, cls);
  const emptyNote = (m) => m.isNew ? "Track steps and workouts as you go." : m.stepsOff ? "Step tracking is off, so today's steps can't be counted." : "No workout logged yet today.";

  const mets = (m, withReps) => `${withReps && m.reps ? `<span>${I("zap", 12)}${fmt(m.reps)} reps</span>` : ""}<span>${I("flame", 12)}${m.kcal} kcal</span><span>${I("map-pin", 12)}${m.dist}</span><span>${I("clock", 12)}${m.active}</span>`;
  const shareBtn = (m, cls) => m.canShare ? `<button class="ts-ib ${cls || ""}" onclick="event.stopPropagation();${go("share")}" aria-label="Share your day">${I("share", 15)}</button>` : "";

  // challenges: the glyph (single figure · Multi first figure + "+N" · Full Body target), status, chat, more, empty
  function glyph(c, size) {
    if (c.setup === "multi") return `<span class="ts-gl">${W(c.multi[0][0], size)}<span class="ts-plus" style="background:${c.acc}">+${c.multi.length - 1}</span></span>`;
    if (c.setup === "fullbody") return `<span class="ts-gl" style="color:${c.acc}">${I("fb-basics", Math.round(size * 0.62))}</span>`;
    return W(c.i, size);
  }
  const statusTxt = (c) => c.up ? c.upcoming : c.std ? c.todayTxt : c.ok ? "Done" : c.leftTxt;
  const statusCls = (c) => c.up ? "up" : c.std ? "today" : c.ok ? "ok" : "left";
  const chatBtn = (c, cls) => `<button class="ts-chat ${cls || ""}" style="color:${c.acc}" onclick="event.stopPropagation();${go("chat")}" aria-label="Group chat">${I("comment", 16)}</button>`;
  const dayTxt = (c) => c.up ? "Upcoming" : `Day ${c.day}`;
  const openCh = (c) => `TodaySection.act('open','${c.n}')`;
  const chHead = (m, title) => `<div class="ts-chh"><b>${title || "My Challenges"}</b>
      ${m.targeted.length ? `<span>${m.doneN} of ${m.targeted.length} targets met</span>` : ""}
      ${m.ch.length ? `<button class="ts-see" onclick="${go("seeall")}">See all</button>` : ""}</div>`;
  const moreRow = (n) => n > 0 ? `<button class="ts-more" onclick="${go("seeall")}">${n} more challenge${n > 1 ? "s" : ""}${I("chevron", 14)}</button>` : "";
  const noChallenges = () => `<div class="ts-noch"><span class="ts-noic">${I("trophy", 18)}</span><div><b>No challenges yet</b><span>Join one to compete with friends.</span></div>
      <button onclick="${go("browse")}">Browse</button></div>`;

  /* ═════════ A · Today card — one card in three bands, challenges as rows ═════════ */
  function A(m) {
    const row = (c) => `<div class="t1-row" onclick="${openCh(c)}">
      <span class="t1-art" style="background:${tint(c.acc, 14)}">${glyph(c, 26)}</span>
      <div class="t1-mid"><div class="t1-n"><span>${c.n}</span>${c.elim ? elim(true) : ""}</div>
        <div class="t1-sub">${c.up || c.std ? "" : `<span class="t1-bar"><i style="width:${Math.max(c.ok ? 100 : 3, Math.round(c.pct * 100))}%;background:${c.ok ? "var(--ts-ok)" : c.acc}"></i></span>`}<span class="t1-day">${dayTxt(c)}</span></div></div>
      <div class="t1-r">${c.ok ? check(22) : `<span class="ts-s ${statusCls(c)}">${statusTxt(c)}</span>`}</div>${chatBtn(c)}</div>`;
    const steps = m.steps
      ? `<div class="t1-act"><button class="ts-tap" onclick="${go("stats")}">${stepRing(m, 46, 5)}</button>
          <div class="t1-sv"><div><button class="ts-tap" onclick="${go("stats")}"><b>${fmt(m.steps.v)}</b></button> / ${fmt(m.steps.goal)} steps ${editBtn()}</div><div class="ts-mets">${mets(m)}</div></div></div>`
      : `<div class="t1-act t1-off">${enableSteps()}<div class="ts-mets">${mets(m)}</div></div>`;
    const show = m.ch.slice(0, 3);
    return `<div class="ts-card t1">
      <div class="t1-h" onclick="${go("streak")}" role="button">${emblem(m, 36)}
        <span class="t1-st"><b>${streakTitle(m)}</b>${stPill(m)}</span>${shareBtn(m)}</div>
      ${m.hasData || m.stepsOff ? steps : ""}
      <div class="t1-chips">${workoutChips(m)}</div>
      ${!m.hasWorkouts ? `<div class="ts-note">${emptyNote(m)}</div>` : ""}
      <div class="t1-chs">${chHead(m)}${m.ch.length ? show.map(row).join("") + moreRow(m.ch.length - show.length) : noChallenges()}</div></div>`;
  }

  /* ═════════ B · Rings — two rings tell the day, the streak sits in the middle ═════════ */
  function B(m) {
    const big = 120, runN = m.running.length || 1;
    const core = m.streak.st === "active" ? `${I("flame", 16)}<b>${m.streak.n}</b><small>days</small>`
      : `${I("flame", 16)}<b>0</b><small>${STK[m.streak.st][0]}</small>`;
    const rings = `<button class="t2-rings ts-tap" style="width:${big}px;height:${big}px" onclick="${go("streak")}" aria-label="Streak">
      ${ring(m.stepPct, big, 11, m.stepsOk ? "var(--ts-ok)" : "var(--primary)", "var(--surface-alt)", "", "t2-r1")}
      ${ring(m.targeted.length ? m.doneN / m.targeted.length : 0, big - 30, 11, "var(--ts-ok)", tint("var(--ts-ok)", 16), "", "t2-r2")}
      <span class="t2-core ${STK[m.streak.st][2]}${m.streak.st === "active" && !m.streak.today ? " risk" : ""}">${core}</span></button>`;
    const tile = (c) => `<div class="t2-c" onclick="${openCh(c)}">
      <span class="t2-cr">${ring(c.ok ? 1 : c.pct, 54, 4.5, c.ok ? "var(--ts-ok)" : c.acc, tint(c.acc, 22), glyph(c, 32))}
        ${c.ok ? `<span class="t2-badge">${check(18)}</span>` : c.elim ? `<span class="t2-badge t2-eb">${elim(true)}</span>` : ""}</span>
      <span class="t2-cn">${c.n}</span>
      <span class="ts-s ${statusCls(c)}">${statusTxt(c)}</span>
      <span class="t2-cd"><span>${dayTxt(c)}</span>${chatBtn(c, "sm")}</span></div>`;
    return `<div class="ts-card t2">${shareBtn(m, "t2-share")}
      <div class="t2-top">${rings}
        <div class="t2-leg">
          ${m.steps ? `<div class="t2-li"><i style="background:${m.stepsOk ? "var(--ts-ok)" : "var(--primary)"}"></i><div><b><button class="ts-tap" onclick="${go("stats")}">${fmt(m.steps.v)}</button><small> / ${fmt(m.steps.goal)}</small>${editBtn()}</b><span>Steps</span></div></div>`
            : m.stepsOff ? `<div class="t2-li">${enableSteps("sm")}</div>` : ""}
          ${m.targeted.length ? `<div class="t2-li"><i style="background:var(--ts-ok)"></i><div><b>${m.doneN}<small> / ${m.targeted.length}</small></b><span>Challenge targets met</span></div></div>` : ""}
          <div class="t2-st">${stPill(m)}</div></div></div>
      <div class="t2-wk">${workoutChips(m)}</div>
      ${!m.hasWorkouts ? `<div class="ts-note">${emptyNote(m)}</div>` : `<div class="ts-mets t2-mets">${mets(m, true)}</div>`}
      <div class="t2-chs">${chHead(m)}${m.ch.length ? `<div class="t2-rail">${m.ch.map(tile).join("")}</div>` : noChallenges()}</div></div>`;
  }

  /* ═════════ C · Checklist — today's goals as a to-do list, what's left first ═════════ */
  function C(m) {
    const stepGoal = m.steps ? [{ kind: "steps", ok: m.stepsOk, pct: m.stepPct, n: `Walk ${fmt(m.steps.goal)} steps`, sub: `${fmt(m.steps.v)} so far`,
      left: m.stepsOk ? "Done" : `${fmt(m.steps.goal - m.steps.v)} left`, acc: "var(--primary)" }] : [];
    const goals = stepGoal.concat(m.targeted.map((c) => ({ kind: "ch", c, ok: c.ok, pct: c.pct, n: c.n, sub: `Day ${c.day} · ${c.what}`, left: c.leftTxt, acc: c.acc })));
    const order = goals.filter((g) => !g.ok).concat(goals.filter((g) => g.ok)).concat(m.standard.map((c) => ({ kind: "std", c })));
    const doneN = goals.filter((g) => g.ok).length, cap = 5;
    const box = (g) => g.ok ? check(26) : ring(g.pct, 26, 3, g.acc, "var(--border)", "");
    const row = (g) => g.kind === "std"
      ? `<div class="t3-row std" onclick="${openCh(g.c)}"><span class="t3-cal">${I("zap", 13)}</span><div class="t3-tx"><b>${g.c.n}</b><span>Day ${g.c.day} · ${g.c.what}</span></div>
          <span class="ts-s today">${g.c.todayTxt}</span>${chatBtn(g.c, "sm")}</div>`
      : g.kind === "steps"
      ? `<div class="t3-row${g.ok ? " ok" : ""}" onclick="${go("stats")}">${box(g)}<div class="t3-tx"><b>${g.n} ${editBtn("in")}</b><span>${g.sub}</span></div>
          <span class="ts-s ${g.ok ? "ok" : "left"}">${g.left}</span></div>`
      : `<div class="t3-row${g.ok ? " ok" : ""}" onclick="${openCh(g.c)}">${box(g)}<div class="t3-tx"><b>${g.n}</b><span>${g.c.elim ? elim(true) : ""}${g.sub}</span></div>
          <span class="ts-s ${g.ok ? "ok" : "left"}">${g.ok ? "Done" : g.left}</span>${chatBtn(g.c, "sm")}</div>`;
    const upRow = (c) => `<div class="t3-row up" onclick="${openCh(c)}"><span class="t3-cal">${I("calendar", 14)}</span>
      <div class="t3-tx"><b>${c.n}</b><span>${c.what}</span></div><span class="ts-s up">${c.upcoming}</span>${chatBtn(c, "sm")}</div>`;
    const headline = m.streak.st === "broken" ? "Streak broken" : m.streak.st === "inactive" ? "Start your streak today"
      : !m.streak.today ? `Keep your ${m.streak.n}-day streak` : goals.length && doneN === goals.length ? "Everything done today" : "Today's goals";
    const sub = m.streak.st === "broken" ? "Tap to restore it, or start a new one today" : m.streak.st === "inactive" ? "Log one workout to start"
      : !m.streak.today ? `Do one workout · ${m.streak.left} to keep it` : `${doneN} of ${goals.length} done`;
    const shown = order.slice(0, cap);
    return `<div class="ts-card t3">
      <div class="t3-h"><button class="t3-streak ts-tap ${STK[m.streak.st][2]}${m.streak.st === "active" && !m.streak.today ? " risk" : ""}" onclick="${go("streak")}">${I("flame", 15)}<b>${m.streak.n}</b></button>
        <button class="t3-ht ts-tap" onclick="${go("streak")}"><b>${headline}</b><span class="${m.streak.st !== "active" || !m.streak.today ? "risk" : ""}">${sub}</span></button>${shareBtn(m)}</div>
      ${goals.length ? `<div class="t3-seg">${goals.map((g, k) => `<i class="${k < doneN ? "on" : ""}"></i>`).join("")}</div>` : ""}
      ${m.stepsOff ? `<div class="t3-row off">${enableSteps()}</div>` : ""}
      <div class="t3-list">${shown.map(row).join("")}${shown.length < cap ? m.upcoming.slice(0, cap - shown.length).map(upRow).join("") : ""}${m.ch.length ? "" : noChallenges()}</div>
      ${m.ch.length && order.length + m.upcoming.length > cap ? `<button class="t3-see" onclick="${go("seeall")}">${order.length + m.upcoming.length - cap} more · See all challenges ${I("chevron", 14)}</button>` : ""}
      <div class="t3-foot"><div class="t3-wks">${workoutChips(m)}</div>
        ${m.hasWorkouts || m.steps ? `<div class="ts-mets">${mets(m, true)}</div>` : `<div class="ts-note">${emptyNote(m)}</div>`}</div></div>`;
  }

  /* ═════════ D · Bento — a grid of tiles instead of a card ═════════
     Review 2 (2026-12-01, home-today v1.3): the section is called "My Activities"; a challenge tile shows the ✓ when
     today counts (Elimination: target met · any other: at least 1 rep or step); no crack on a broken flame.
     `o.bg` = the section's background, `o.head` = the challenges header's wording (see D_BG / D_HEAD). */
  const D_BG = {
    none: ["No background", "As built: the tiles sit straight on Home's background."],
    soft: ["Soft panel", "A quiet rounded panel (Home's background one step darker; one step lighter in dark). No border, no shadow: the white tiles stand out on it."],
    card: ["Card", "A white card with a border and shadow like Home's other cards. The tiles inside lose their shadow so it doesn't double up."],
    tint: ["Brand tint", "A rounded panel lightly tinted with the brand colour, with a thin tinted border. Ties in with the active streak tile."],
  };
  /* The line over the challenge rail is ONE sentence, no "Challenges" title (the user, 2026-12-01: "I don't want the
     Challenges wording, e.g. 2 challenges left today"). Counted over the running challenges you're still in: done = the
     ones with their ✓ today; upcoming and "You're out" ones aren't counted. */
  const D_HEAD = {
    old: ["My Challenges · 0 of 1 target met", "As built."],
    left: ["2 challenges left today", "Your example: what's still open today. Turns green once every one has its ✓."],
    of: ["3 of 5 challenges done today", "Progress first: what's done out of everything running today."],
    keep: ["Keep going: 2 challenges to finish", "A nudge once you've started; plain before you have, a cheer when all are done."],
    split: ["3 done · 2 to go today", "Shortest: both numbers in one line, without the word \u201cchallenges\u201d."],
  };
  const D_HEAD_CASES = [["Some done", 3, 5, 0], ["None done yet", 0, 5, 0], ["One left", 4, 5, 0], ["All done", 5, 5, 0],
    ["Only one, done", 1, 1, 0], ["Only upcoming", 0, 0, 2]];
  /* The sentence for `kind` with `done` of `n` running today and `up` upcoming: { t: html, ok }; null = no line
     (no challenges at all: the "No challenges yet" row says it). Numbers are emphasised. */
  function headCopy(kind, done, n, up) {
    const e = (k) => `<em>${fmt(k)}</em>`, ch = (k) => (k === 1 ? "challenge" : "challenges");
    if (!n) return up ? { t: `${e(up)} ${ch(up)} starting soon` } : null;
    const left = n - done;
    switch (kind) {
      case "left": return left ? { t: `${e(left)} ${ch(left)} left today` }
        : { t: n === 1 ? "Challenge done for today" : "All challenges done today", ok: true };
      case "of": return left ? { t: `${e(done)} of ${n} ${ch(n)} done today` }
        : { t: n === 1 ? "Challenge done for today" : `All ${n} challenges done today`, ok: true };
      case "keep": return !left ? { t: "Great job! All done for today", ok: true }
        : done ? { t: `Keep going: ${e(left)} ${ch(left)} to finish` } : { t: `${e(left)} ${ch(left)} to finish today` };
      case "split": return !left ? { t: n === 1 ? "Done for today" : `All ${n} done today`, ok: true }
        : done ? { t: `${e(done)} done · ${e(left)} to go today` } : { t: `${e(left)} to go today` };
      default: return null;
    }
  }
  const headHtml = (c) => (c ? `<b class="tso-s${c.ok ? " ok" : ""}">${c.ok ? I("check", 14) : ""}${c.t}</b>` : "");
  function dChHead(m, head) {
    const see = m.ch.length ? `<button class="ts-see" onclick="${go("seeall")}">See all</button>` : "";
    if (head === "old") return chHead(m);
    // No line, See all alone at the right (D33, the user's review of 2026-12-02: the line isn't needed now).
    if (head === "none") return `<div class="ts-chh">${see}</div>`;
    return `<div class="ts-chh">${headHtml(headCopy(head, m.ckN, m.counted.length, m.upcoming.length))}${see}</div>`;
  }
  /* The stats row under the streak and steps tiles (review 6, 2026-12-02: "too many lines in a small area"). Options:
     now = a bordered tile (the build) · line = no box, one row with thin dividers · cols = no box, the number over a
     small label, divided · band = no border, a soft filled band. The reps item hides at 0 (TODAY-RULE-07). */
  const METS = {
    line: ["Dividers", "No box. One row: icon, number and unit, with a thin line between them, spread across the card."],
    cols: ["Stat columns", "No box. The number on top, a small label with its icon under it, thin lines between. Easiest to scan."],
    band: ["Soft band", "No border. A softly filled band with the four stats spread across it; no lines at all."],
    now: ["Before", "The build before review 6: a bordered tile, like the streak and steps tiles above it."],
  };
  function metsItems(m) {
    const [dv, du] = String(m.dist).split(" ");
    return [m.reps ? ["zap", fmt(m.reps), "reps"] : null, ["flame", fmt(m.kcal), "kcal"], ["map-pin", dv, du || "km"], ["clock", m.active, "active"]].filter(Boolean);
  }
  function metsRow(m, kind) {
    const items = metsItems(m), sep = `<i class="t4-msep"></i>`;
    if (kind === "line") return `<div class="t4-ml">${items.map(([ic, v, u]) => `<span>${I(ic, 12)}<b>${v}</b> ${u}</span>`).join(sep)}</div>`;
    if (kind === "cols") return `<div class="t4-mc">${items.map(([ic, v, u]) => `<span><b>${v}</b><small>${I(ic, 11)}${u}</small></span>`).join(sep)}</div>`;
    if (kind === "band") return `<div class="t4-mb">${items.map(([ic, v, u]) => `<span>${I(ic, 12)}<b>${v}</b> ${u}</span>`).join("")}</div>`;
    return `<div class="t4-t t4-mets"><div class="ts-mets">${mets(m, true)}</div></div>`;
  }
  function D(m, o) {
    // The user's picks of 2026-12-01 (home-today D24 / D25): the card, "2 challenges left today".
    // D34: the user picked B, stat columns · D37: the streak's time left as one amber "Ends in 5h" pill (A)
    o = Object.assign({ bg: "card", head: "none", mets: "cols", streak: "swap", word: "ends" }, o);
    /* The tile's status sits in the figure's row (home-today D31, the user's review of 2026-12-02; it was a line under
       the name, with the ✓ alone in the corner): a badge 10 from the top and the side like the figure, one short word
       under it. ✓ "Done" (Elimination met) or ✓ + today's count (Standard, from 1 rep or step) · a grey ring + today's
       count, or "Pending" at 0 (not done yet) · a red ✕ "Out" · a grey clock + when it starts. */
    const unitW = (n, u) => `${fmt(n)} ${u === "steps" ? (n === 1 ? "step" : "steps") : u === "run" ? (n === 1 ? "run" : "runs") : n === 1 ? "rep" : "reps"}`;
    const corner = (c) => {
      if (c.up) return { b: soon(22), w: c.soon, cls: "up" };
      if (c.out) return { b: `<span class="ts-out" style="width:22px;height:22px">${I("x", 13)}</span>`, w: "Out", cls: "out" };
      if (c.ck) return { b: check(22), w: c.std ? unitW(c.d, c.unit) : "Done", cls: c.std ? "n" : "ok" };
      const n = (c.setup === "multi" ? c.got : c.d) || 0;
      return { b: `<span class="ts-open" style="width:22px;height:22px"></span>`, w: n > 0 ? unitW(n, c.unit) : "Pending", cls: n > 0 ? "n" : "pend" };
    };
    const ctile = (c) => { const k = corner(c); return `<div class="t4-c" style="--ac:${c.acc}" onclick="${openCh(c)}">
      <span class="t4-ct"><span class="t4-ca">${glyph(c, 34)}</span><span class="t4-cb">${k.b}${k.w ? `<span class="t4-cw ${k.cls}">${k.w}</span>` : ""}</span></span>
      <span class="t4-cn">${c.n}</span>
      <span class="t4-cd"><span class="t4-dy">${dayTxt(c)}${c.elim ? elim(true) : ""}</span>${chatBtn(c, "sm")}</span></div>`; };
    // A run reads on the same three rows as a workout tile (icon · value · small line), so every tile is the same
    // height and none leaves empty space at the bottom: "Trio · Med" on ONE row (level short and grey), then "60 reps ★4".
    const LV = { Easy: "Easy", Medium: "Med", Hard: "Hard" };
    const runTile = (r) => `<button class="t4-w t4-run" onclick="${go("run")}"><span class="t4-wi">${I("target", 16)}</span>
      <b>${r.name}<small> · ${LV[r.level] || r.level}</small></b><span class="t4-wr">${r.reps} reps<span class="ts-stars">${I("star", 8)}${r.stars}</span></span></button>`;
    const wTile = (w) => `<button class="t4-w" onclick="${go("stats")}"><span class="t4-wi">${W(w[0], 26)}</span><b>${w[1]}</b><span>reps</span></button>`;
    const steps = m.steps
      ? `<div class="t4-t t4-steps" onclick="${go("stats")}"><div class="t4-sh">${I(m.stepsOk ? "check" : "footprints-line", 15)}<span>Steps</span>${editBtn("t4-edit")}</div>
          <b>${fmt(m.steps.v)}<small> / ${fmt(m.steps.goal)}</small></b><div class="t4-bar"><i style="width:${Math.round(m.stepPct * 100)}%${m.stepsOk ? ";background:var(--ts-ok)" : ""}"></i></div></div>`
      : m.stepsOff ? `<div class="t4-t t4-steps t4-off"><div class="t4-sh">${I("footprints-line", 15)}<span>Steps are off</span></div>${enableSteps("sm")}</div>` : "";
    const headSub = o.head === "old" && m.targeted.length ? `${m.doneN} of ${m.targeted.length} targets met` : m.isNew ? "Your day at a glance" : "";
    return `<div class="t4${o.bg !== "none" ? ` t4-bg t4-bg-${o.bg}` : ""}">
      <div class="t4-h"><b>My Activities</b><span>${headSub}</span>${shareBtn(m)}</div>
      <div class="t4-grid">
        ${streakTile(m, o)}
        ${steps}
        ${m.hasData || m.stepsOff ? metsRow(m, o.mets) : ""}
      </div>
      ${(() => {
        const add = `<button class="t4-w t4-add" onclick="${go("start")}"><span class="t4-wi">${I("plus", 18)}</span><b>${m.isNew ? "Add" : "Start"}</b><span>${m.isNew ? "activity" : "workout"}</span></button>`;
        // No workout today (D28): the Start tile with its note beside it, in one row; no rail to scroll.
        return m.hasWorkouts ? `<div class="t4-rail t4-wrail">${m.runs.map(runTile).join("")}${m.singles.map(wTile).join("")}${add}</div>`
          : `<div class="t4-wrow">${add}<div class="ts-note">${emptyNote(m)}</div></div>`;
      })()}
      <div class="t4-sec">${dChHead(m, o.head)}</div>
      ${m.ch.length ? `<div class="t4-rail">${m.ch.map(ctile).join("")}</div>` : noChallenges()}</div>`;
  }

  /* ═════════ E · Week — the streak as a week strip, challenges as a slim carousel ═════════ */
  function E(m) {
    const days = ["M", "T", "W", "T", "F", "S", "S"], todayIx = 4;                // today is Friday
    const cell = (d, k) => {
      let cls = "next", ic = "";
      if (k < todayIx) { cls = m.streak.st === "broken" && k >= 2 ? "miss" : m.streak.st === "inactive" ? "next" : "done"; ic = cls === "miss" ? I("x", 13) : cls === "done" ? I("flame", 14) : ""; }
      else if (k === todayIx) { cls = m.streak.st === "active" && m.streak.today ? "today done" : "today"; ic = I("flame", 14); }
      return `<span class="t5-d ${cls}"><span>${d}</span><i>${ic}</i></span>`;
    };
    const note = m.streak.st === "broken" ? `${I("info", 13)} You missed 2 days. Tap to restore your streak.`
      : m.streak.st === "inactive" ? `${I("info", 13)} Log a workout today to start a streak.`
      : !m.streak.today ? `${I("clock", 13)} ${m.streak.left} to keep your streak. Log one workout.` : "";
    const pill = (c) => `<div class="t5-p" style="--ac:${c.acc}" onclick="${openCh(c)}">
      ${ring(c.ok ? 1 : c.pct, 40, 3.5, c.ok ? "var(--ts-ok)" : c.acc, tint(c.acc, 22), glyph(c, 24))}
      <span class="t5-pt"><b>${c.n}</b><span><span class="ts-s ${statusCls(c)}">${c.ok ? `${I("check", 12)}Done` : statusTxt(c)}</span>${c.elim ? elim(true) : ""}</span>
        <span class="t5-pd">${dayTxt(c)}</span></span>${chatBtn(c, "sm")}</div>`;
    return `<div class="ts-card t5">
      <button class="t5-top ts-tap" onclick="${go("streak")}">
        <span class="t5-h"><span class="t5-fl ${STK[m.streak.st][2]}">${I("flame", 16)}</span><b>${streakTitle(m)}</b>${stPill(m)}</span>
        <span class="t5-week">${days.map(cell).join("")}</span>
        ${note ? `<span class="t5-warn ${m.streak.st === "broken" ? "bad" : ""}">${note}</span>` : ""}</button>
      ${shareBtn(m, "t5-share")}
      ${m.steps || m.stepsOff ? `<div class="t5-sum">${m.steps
        ? `<div class="t5-sr"><span class="t5-si">${I(m.stepsOk ? "check" : "footprints-line", 14)}</span><button class="ts-tap" onclick="${go("stats")}"><b>${fmt(m.steps.v)}</b></button><span>/ ${fmt(m.steps.goal)} steps</span>${editBtn()}
            <div class="t5-bar"><i style="width:${Math.round(m.stepPct * 100)}%${m.stepsOk ? ";background:var(--ts-ok)" : ""}"></i></div></div>`
        : enableSteps()}
        <div class="ts-mets">${mets(m, true)}</div></div>` : ""}
      <div class="t5-wk">${workoutChips(m)}</div>
      ${!m.hasWorkouts ? `<div class="ts-note">${emptyNote(m)}</div>` : ""}
      <div class="t5-chs">${chHead(m)}${m.ch.length ? `<div class="t5-car">${m.ch.map(pill).join("")}</div>` : noChallenges()}</div></div>`;
  }

  /* ═════════ F · Focus — a coloured summary band, then only what still needs doing ═════════ */
  function F(m) {
    const next = (c) => `<div class="t6-n" onclick="${openCh(c)}">
      <span class="t6-na" style="background:${tint(c.acc, 14)}">${glyph(c, 28)}</span>
      <div class="t6-nt"><b>${c.n}${c.elim ? elim(true) : ""}</b>
        <div class="t6-nb"><i style="width:${Math.max(3, Math.round(c.pct * 100))}%;background:${c.acc}"></i></div>
        <span><span class="ts-s left">${c.leftTxt}</span> · Day ${c.day}</span></div>
      ${chatBtn(c)}<button class="t6-go" onclick="event.stopPropagation();${go("start")}">Go</button></div>`;
    const doneChip = (c) => `<button class="t6-dc" onclick="${openCh(c)}">${check(16)}${c.n}</button>`;
    const stdChip = (c) => `<button class="t6-uc" onclick="${openCh(c)}">${I("zap", 12)}${c.n} · ${c.todayTxt.toLowerCase()}</button>`;
    const upChip = (c) => `<button class="t6-uc" onclick="${openCh(c)}">${I("calendar", 13)}${c.n} · ${c.upcoming.toLowerCase()}</button>`;
    const pend = m.pending, cap = 3;
    const bandSteps = m.steps
      ? `<div class="t6-steps"><button class="ts-tap" onclick="${go("stats")}"><b>${fmt(m.steps.v)}</b></button><span>/ ${fmt(m.steps.goal)} steps</span>${editBtn("on-band")}${m.stepsOk ? `<span class="t6-gl">${I("check", 12)} Goal</span>` : ""}</div>
         <div class="t6-bar"><i style="width:${Math.round(m.stepPct * 100)}%"></i></div>`
      : m.stepsOff ? `<div class="t6-steps">${enableSteps("on-band")}</div>` : "";
    return `<div class="ts-card t6">
      <div class="t6-band ${STK[m.streak.st][2]}${m.streak.st === "active" && !m.streak.today ? " risk" : ""}">
        <div class="t6-r1"><button class="t6-fl ts-tap" onclick="${go("streak")}">${I("flame", 16)}<b>${m.streak.n}</b></button>
          <button class="t6-sl ts-tap" onclick="${go("streak")}">${m.streak.st === "active" ? `day streak · ${m.streak.today ? "Active" : `${m.streak.left} to keep it`}` : m.streak.st === "broken" ? "Streak broken · tap to restore" : "No streak yet"}</button>${shareBtn(m, "t6-share")}</div>
        ${bandSteps}
        ${m.hasData || m.stepsOff ? `<div class="t6-mets">${m.reps ? `${fmt(m.reps)} reps · ` : ""}${m.kcal} kcal · ${m.dist} · ${m.active}</div>` : ""}
        <div class="t6-wk">${workoutChips(m, "glass")}</div></div>
      <div class="t6-body">
        ${!m.hasWorkouts ? `<div class="ts-note">${emptyNote(m)}</div>` : ""}
        ${!m.ch.length ? noChallenges() : `${chHead(m, pend.length ? "Left today" : "My Challenges")}
          ${pend.length ? pend.slice(0, cap).map(next).join("") + moreRow(pend.length - cap)
            : m.targeted.length ? `<div class="t6-all">${check(28)}<div><b>All challenges done today</b><span>Nice work. Your progress is saved.</span></div></div>` : ""}
          ${m.finished.length || m.standard.length || m.upcoming.length ? `<div class="t6-done">${pend.length ? m.finished.map(doneChip).join("") : ""}${m.standard.map(stdChip).join("")}${m.upcoming.map(upChip).join("")}</div>` : ""}`}</div></div>`;
  }

  /* ═════════ the page ═════════ */
  const DESIGNS = [
    ["A", "Today card", "One card in three bands: streak, today's activity, then each challenge as a row with a progress bar, its status and its chat.", A],
    ["B", "Rings", "Two rings show the day at a glance: steps outside, challenges done inside, the streak in the middle. Challenges scroll underneath as small rings.", B],
    ["C", "Checklist", "Today as a to-do list. The steps goal and every challenge are goals; what's left comes first, finished ones drop to the bottom.", C],
    ["D", "Bento", "No outer card: a grid of tiles. The streak and steps are big, stats small, then a row of today's workouts and a row of challenge squares.", D],
    ["E", "Week", "The streak is a week strip with this week's days. Steps and totals take two lines, and the challenges become a slim carousel.", E],
    ["F", "Focus", "A coloured band sums up the day, workouts included. Below it, only the challenges you still need to do, each with Go; finished ones shrink to chips.", F],
  ];
  const FEATURES = [
    ["Streak", ["Streak number", "Active · Broken · Inactive", "Time left to keep it (nothing done today)", "Tap → streak page (restore lives there)"]],
    ["My Activities", ["Share your day (only when there's something to share)", "Steps vs goal · tap → your Stats", "Edit the step goal ✎", "Full Body runs: name · level · reps · ★ stars · tap → run details",
      "Each workout today: reps · tap → your Stats", "Start workout · Add activity for new users", "Calories · Distance · Active time", "Enable step tracking when steps are off", "Empty-day note"]],
    ["My Challenges", ["See all", "Workout figure · Multi “+N” · Full Body", "Name · Day X · Elimination badge", "Tap → challenge · group chat", "Running first, then upcoming", "More than fit → “N more” / scroll", "No challenges yet → Browse",
      "NEW · Elimination: ✓ “Done” when today's target is met, else a grey ring and today's count (“Pending” at 0), a red ✕ “Out” once knocked out", "NEW · Standard (no daily target): ✓ and today's own count, e.g. “50 reps”, from 1 rep or step"]],
  ];
  function features() {
    return `<div class="ts-feat"><div class="ts-feath">${I("check", 15)}<b>Everything today's three sections do is in every design</b><span>Switch the state above to see each case.</span></div>
      <div class="ts-featg">${FEATURES.map(([h, list]) => `<div><b>${h}</b><ul>${list.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div></div>`;
  }
  function nowRef() {
    const d = window.HomeData.DATA.full, P = window.HomePro;
    return `<div class="ts-now">${P.streakHero("full", d)}${P.myActivity("full", d)}${P.challengesPro("full", d)}</div>`;
  }
  function col(key, name, desc, html) {
    return `<div class="ts-col" data-k="${key}">
      <div class="ts-colh"><span class="ts-tag">${key}</span><b>${name}</b><span class="ts-h" id="ts-h-${key}"></span></div>
      <p class="ts-desc">${desc}</p>
      <div class="ts-frame" id="ts-f-${key}">${html}</div></div>`;
  }
  const ONLY = (new URLSearchParams(location.search).get("only") || "").toUpperCase();
  function render() {
    const m = model();
    const el = document.getElementById("tsGrid");
    el.innerHTML = col("Now", "Today on Home", "The three sections as they are now, for comparison (always the full sample). Same palette and width.", nowRef())
      + DESIGNS.filter(([k]) => !ONLY || ONLY === k).map(([k, n, d, fn]) => col(k, n, d, fn(m))).join("");
    window.Icons.init(el);
    requestAnimationFrame(() => {
      const nowH = document.getElementById("ts-f-Now").firstElementChild.offsetHeight;
      document.querySelectorAll(".ts-col").forEach((c) => {
        const k = c.dataset.k, h = document.getElementById("ts-f-" + k).firstElementChild.offsetHeight;
        const d = Math.round((1 - h / nowH) * 100);
        document.getElementById("ts-h-" + k).textContent = k === "Now" ? `${h} px tall` : d >= 0 ? `${h} px · ${d}% shorter` : `${h} px · ${-d}% taller`;
      });
    });
  }

  function boot(el) {
    el.innerHTML = `<div class="ts-page">
      <div class="ts-top"><div class="ts-topin">
        <div class="ts-row1"><a class="ts-back" href="../../index.html">${I("back", 18)}</a><h1>Today section · 6 designs</h1>
          <button class="theme-toggle ts-theme" onclick="toggleTheme()">🌙 Dark</button></div>
        <p class="ts-lede">Streak, My Activities and My Challenges merged into one section. Each challenge shows a <b>green check</b> when today's target is met, otherwise <b>what's left</b>. Pick one and it goes into Home.</p>
        <div class="ts-ctrls">
          <div><span class="lab">State</span><span class="ts-seg" id="tsState">${Object.keys(STATES).map((k) => `<button data-s="${k}" class="${k === cur ? "on" : ""}">${STATES[k].label}</button>`).join("")}</span></div>
          <div><span class="lab">Colour</span><span class="ts-seg" id="tsPal"><button data-p="energyorange" class="on">Orange</button><button data-p="teal">Teal</button></span></div>
        </div></div></div>
      <div class="ts-wrap">${features()}</div>
      <div class="ts-grid" id="tsGrid"></div></div>`;
    const seg = (id, fn) => document.getElementById(id).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.toggle("on", x === b)); fn(b);
    });
    seg("tsState", (b) => { cur = b.dataset.s; render(); });
    seg("tsPal", (b) => { setPal(b.dataset.p); render(); });
    const p = new URLSearchParams(location.search);
    if (STATES[p.get("state")]) { cur = p.get("state"); document.querySelectorAll("#tsState button").forEach((x) => x.classList.toggle("on", x.dataset.s === cur)); }
    setPal(p.get("pal") === "teal" ? "teal" : "energyorange");
    if (p.get("pal") === "teal") document.querySelectorAll("#tsPal button").forEach((x) => x.classList.toggle("on", x.dataset.p === "teal"));
    render();
  }
  function setPal(p) { document.documentElement.setAttribute("data-palette", p); }

  /* ═════════ Review 2 (2026-12-01): options for the Bento section ═════════
     today-section-options.html. Applied in every option: the "My Activities" title, the ✓ rule for every challenge
     and the plain broken flame. To pick: the section's background (one column each) and the challenges header's
     wording (the switch). Each option sits between Top activities and Get started, as on Home. */
  let optHead = "left";
  const ASKS = [
    ["1", "A background so the section stands apart from the rest of Home", "pick below"],
    ["2", "“Today” → “My Activities”", "in every option"],
    ["3", "No “My Challenges” / “0 of 1 target met”: one sentence instead, without a “Challenges” title", "pick below"],
    ["4", "✓ on every challenge: Elimination when today's target is met; Standard, Multi or Full Body once there's at least 1 rep or step today", "in every option"],
    ["5", "Broken streak: the flame without the white line", "in every option"],
  ];
  function inContext(html) {
    const d = window.HomeData.DATA.full;
    return `<div class="tso-ctx">${window.HomePro.topActivitiesV7("full", d)}</div><div class="tso-sec">${html}</div>
      <div class="tso-ctx tso-after">${window.HomeData.checklist()}</div>`;
  }
  function renderOptions() {
    const m = model();
    const el = document.getElementById("tsGrid");
    const cols = [["soft", "A", true], ["card", "B"], ["tint", "C"], ["none", "Now"]];
    el.innerHTML = cols.map(([bg, tag, rec]) => {
      const [name, desc] = D_BG[bg];
      return `<div class="ts-col" data-k="${tag}"><div class="ts-colh"><span class="ts-tag">${tag}</span><b>${name}</b>${rec ? `<span class="ts-h">★ Recommended</span>` : ""}</div>
        <p class="ts-desc">${desc}</p><div class="ts-frame">${inContext(D(m, { bg, head: optHead }))}</div></div>`;
    }).join("");
    document.getElementById("tsoHeads").innerHTML = Object.keys(D_HEAD).filter((k) => k !== "old").map((k, i) => {
      const [name, desc] = D_HEAD[k];
      const cases = D_HEAD_CASES.map(([label, done, n, up]) => `<li><span>${label}</span>${headHtml(headCopy(k, done, n, up))}</li>`).join("");
      return `<div class="tso-head${k === optHead ? " on" : ""}" data-h="${k}" role="button" tabindex="0"><span class="ts-tag">${i + 1}</span>
        <span class="tso-hb"><b>${name}${k === "left" ? " <em>✓ picked</em>" : ""}</b><span>${desc}</span></span>
        <span class="tso-hp ts-frame">${dChHead(m, k)}</span>
        <ul class="tso-cases">${cases}</ul></div>`;
    }).join("");
    window.Icons.init(document.querySelector(".ts-page"));
  }
  function bootOptions(el) {
    el.innerHTML = `<div class="ts-page">
      <div class="ts-top"><div class="ts-topin">
        <div class="ts-row1"><a class="ts-back" href="today-section.html?only=D">${I("back", 18)}</a><h1>My Activities · review 2</h1>
          <button class="theme-toggle ts-theme" onclick="toggleTheme()">🌙 Dark</button></div>
        <p class="ts-lede">Two picks: the <b>line over the challenges</b> (1–4; tap one to see it in the sections below) and the <b>background</b> (columns A, B, C; “Now” is the build as it is).</p>
        <div class="ts-ctrls">
          <div><span class="lab">State</span><span class="ts-seg" id="tsState">${Object.keys(STATES).map((k) => `<button data-s="${k}" class="${k === cur ? "on" : ""}">${STATES[k].label}</button>`).join("")}</span></div>
          <div><span class="lab">Colour</span><span class="ts-seg" id="tsPal"><button data-p="energyorange" class="on">Orange</button><button data-p="teal">Teal</button></span></div>
        </div></div></div>
      <div class="ts-wrap"><div class="ts-feat tso-asks"><div class="ts-feath">${I("check", 15)}<b>Your five changes</b></div>
        <ol>${ASKS.map(([n, t, w]) => `<li><b>${n}</b><span>${t}</span><em class="${w === "pick below" ? "pick" : ""}">${w}</em></li>`).join("")}</ol></div>
        <div class="tso-heads"><div class="tso-lab">The line over the challenges: pick one (each with its wording for every case)</div><div id="tsoHeads"></div></div></div>
      <div class="ts-grid" id="tsGrid"></div></div>`;
    const seg = (id, fn) => document.getElementById(id).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.toggle("on", x === b)); fn(b);
    });
    seg("tsState", (b) => { cur = b.dataset.s; renderOptions(); });
    seg("tsPal", (b) => { setPal(b.dataset.p); renderOptions(); });
    document.getElementById("tsoHeads").addEventListener("click", (e) => {
      const b = e.target.closest(".tso-head"); if (!b || e.target.closest(".ts-see")) return;
      optHead = b.dataset.h; renderOptions();
    });
    const p = new URLSearchParams(location.search);
    if (STATES[p.get("state")]) { cur = p.get("state"); document.querySelectorAll("#tsState button").forEach((x) => x.classList.toggle("on", x.dataset.s === cur)); }
    if (D_HEAD[p.get("head")]) optHead = p.get("head");
    setPal(p.get("pal") === "teal" ? "teal" : "energyorange");
    renderOptions();
  }

  /* ═════════ Review 6 (2026-12-02): options for the stats row ═════════ today-stats-options.html */
  function renderStatsOptions() {
    const m = model();
    document.getElementById("tsGrid").innerHTML = ["line", "cols", "band", "now"].map((k, i) => {
      const [name, desc] = METS[k], tag = k === "now" ? "Now" : "ABC"[i];
      return `<div class="ts-col" data-k="${tag}"><div class="ts-colh"><span class="ts-tag">${tag}</span><b>${name}</b>${k === "cols" ? `<span class="ts-h">✓ Picked</span>` : ""}</div>
        <p class="ts-desc">${desc}</p><div class="ts-frame">${inContext(D(m, { mets: k }))}</div></div>`;
    }).join("");
    window.Icons.init(document.querySelector(".ts-page"));
  }
  function bootStatsOptions(el) {
    const states = ["progress", "nothing", "stepsoff"];
    el.innerHTML = `<div class="ts-page">
      <div class="ts-top"><div class="ts-topin">
        <div class="ts-row1"><a class="ts-back" href="today-section.html?only=D">${I("back", 18)}</a><h1>My Activities · the stats row</h1>
          <button class="theme-toggle ts-theme" onclick="toggleTheme()">🌙 Dark</button></div>
        <p class="ts-lede">Your note: “too many lines in a small area”. The row under the streak and steps tiles (reps · kcal · km · active) loses its bordered box in A, B and C. Pick one; “Now” is the build as it is.</p>
        <div class="ts-ctrls">
          <div><span class="lab">State</span><span class="ts-seg" id="tsState">${states.map((k) => `<button data-s="${k}" class="${k === cur ? "on" : ""}">${STATES[k].label}</button>`).join("")}</span></div>
          <div><span class="lab">Colour</span><span class="ts-seg" id="tsPal"><button data-p="energyorange" class="on">Orange</button><button data-p="teal">Teal</button></span></div>
        </div></div></div>
      <div class="ts-grid" id="tsGrid"></div></div>`;
    const seg = (id, fn) => document.getElementById(id).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.toggle("on", x === b)); fn(b);
    });
    seg("tsState", (b) => { cur = b.dataset.s; renderStatsOptions(); });
    seg("tsPal", (b) => { setPal(b.dataset.p); renderStatsOptions(); });
    const q = new URLSearchParams(location.search);
    if (states.includes(q.get("state"))) { cur = q.get("state"); document.querySelectorAll("#tsState button").forEach((x) => x.classList.toggle("on", x.dataset.s === cur)); }
    setPal(q.get("pal") === "teal" ? "teal" : "energyorange");
    renderStatsOptions();
  }

  /* ═════════ Review 6 (2026-12-06): the streak's time left ═════════ today-streak-options.html (picked: A + "Ends in 5h", D37) */
  let streakWord = "ends";
  function renderStreakOptions() {
    const m = model();
    document.getElementById("tsGrid").innerHTML = ["swap", "pair", "badge", "now"].map((k, i) => {
      const [name, desc] = STREAK_OPTS[k], tag = k === "now" ? "Now" : "ABC"[i];
      return `<div class="ts-col" data-k="${tag}"><div class="ts-colh"><span class="ts-tag">${tag}</span><b>${name}</b>${k === "swap" ? `<span class="ts-h">✓ Picked</span>` : ""}</div>
        <p class="ts-desc">${desc}</p><div class="ts-frame">${D(m, { streak: k, word: streakWord })}</div></div>`;
    }).join("");
    window.Icons.init(document.querySelector(".ts-page"));
  }
  function bootStreakOptions(el) {
    const states = ["nothing", "progress", "broken"];
    cur = "nothing";
    el.innerHTML = `<div class="ts-page">
      <div class="ts-top"><div class="ts-topin">
        <div class="ts-row1"><a class="ts-back" href="today-section.html?only=D">${I("back", 18)}</a><h1>My Activities · streak time left</h1>
          <button class="theme-toggle ts-theme" onclick="toggleTheme()">🌙 Dark</button></div>
        <p class="ts-lede">Your note: “5h left to keep it” is confusing, and it takes an extra row (the Steps tile grows with it). None of A, B or C adds a row: the streak and Steps tiles stay one height. Pick a layout, and for A a wording. “Now” is the build.</p>
        <div class="ts-ctrls">
          <div><span class="lab">State</span><span class="ts-seg" id="tsState">${states.map((k) => `<button data-s="${k}" class="${k === cur ? "on" : ""}">${k === "progress" ? "Worked out today" : STATES[k].label}</button>`).join("")}</span></div>
          <div><span class="lab">A's wording</span><span class="ts-seg" id="tsWord">${Object.keys(STREAK_WORDS).map((k) => `<button data-w="${k}" class="${k === streakWord ? "on" : ""}">${STREAK_WORDS[k][0]}</button>`).join("")}</span></div>
          <div><span class="lab">Colour</span><span class="ts-seg" id="tsPal"><button data-p="energyorange" class="on">Orange</button><button data-p="teal">Teal</button></span></div>
        </div></div></div>
      <div class="ts-grid" id="tsGrid"></div></div>`;
    const seg = (id, fn) => document.getElementById(id).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.toggle("on", x === b)); fn(b);
    });
    seg("tsState", (b) => { cur = b.dataset.s; renderStreakOptions(); });
    seg("tsWord", (b) => { streakWord = b.dataset.w; renderStreakOptions(); });
    seg("tsPal", (b) => { setPal(b.dataset.p); renderStreakOptions(); });
    const q = new URLSearchParams(location.search);
    if (states.includes(q.get("state"))) { cur = q.get("state"); document.querySelectorAll("#tsState button").forEach((x) => x.classList.toggle("on", x.dataset.s === cur)); }
    if (STREAK_WORDS[q.get("word")]) { streakWord = q.get("word"); document.querySelectorAll("#tsWord button").forEach((x) => x.classList.toggle("on", x.dataset.w === streakWord)); }
    if (q.get("theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");
    setPal(q.get("pal") === "teal" ? "teal" : "energyorange");
    renderStreakOptions();
  }

  const MSG = { streak: "Opens your streak page (restore a broken streak there)", stats: "Opens your profile Stats on today", goal: "Opens the daily step goal picker",
    run: "Opens this Full Body run's details", start: "Opens the AI workout picker", share: "Opens the Share your day sheet", chat: "Opens the challenge group chat",
    seeall: "Opens My Challenges", browse: "Opens Discover challenges", steps: "Asks for step tracking permission" };
  function act(what, name) { window.Buzzend.toast(what === "open" ? `Opens “${name}”` : MSG[what], 1800); }
  return { boot, bootOptions, bootStatsOptions, bootStreakOptions, act };
})();
