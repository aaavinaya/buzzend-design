/* Avatar mode — design options for the parts of avatar mode that are not in the prototype yet:
   A · the rail toggle (avatar ↔ landmarks), B · how the avatar shows tracking state and an unseen body part,
   C · choosing the camera clip or the avatar clip at post time.
   Decisions it follows: 3D character in a virtual scene (camera image hidden), toggle on the tool rail,
   overlay is the default and the choice is remembered, tint + body-part highlight, user picks the clip.
   The avatar is an SVG stand-in; the real one is the 3D character (see BuzzendAvatarLab/docs/renders). */
window.AvatarModeOptions = (function () {
  const I = (n, s) => window.Icons.svg(n, s);
  const AMBER = "#ffc24d", GREEN = "var(--primary)";
  const statusbar = `<div class="statusbar" style="color:#fff"><span>9:41</span><span>5G&nbsp;&nbsp;100%</span></div>`;
  const glass = "background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px)";

  // ── the avatar stand-in ──
  // opts: { ring: colour|null, outline: colour|null, glowAt: [x,y]|null, ghostLeg: bool, pose: "jack"|"squat" }
  function avatar(o) {
    const squat = o.pose === "squat";
    const hipY = squat ? 250 : 215, footY = 362;
    const kneeL = squat ? [58, 262] : [72, 290], kneeR = squat ? [142, 262] : [128, 290];
    const footL = squat ? [70, footY] : [60, footY], footR = squat ? [130, footY] : [140, footY];
    const sh = squat ? 160 : 135;
    const handL = squat ? [40, 190] : [35, 40], handR = squat ? [160, 190] : [165, 40];
    const elbL = squat ? [48, 168] : [52, 90], elbR = squat ? [152, 168] : [148, 90];
    const headY = squat ? 112 : 88;
    const limb = (a, b, w, c, extra) => `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${extra || ""}/>`;
    const ghost = o.ghostLeg ? `class="am-ghost"` : "";
    const body = `
      ${limb([86, hipY], kneeL, 28, "#20242c")}${limb(kneeL, footL, 24, "#20242c", ghost)}
      ${limb([114, hipY], kneeR, 28, "#20242c")}${limb(kneeR, footR, 24, "#20242c", ghost)}
      <ellipse cx="${footL[0] - 4}" cy="${footY + 4}" rx="16" ry="9" fill="#c8456b" ${ghost}/>
      <ellipse cx="${footR[0] + 4}" cy="${footY + 4}" rx="16" ry="9" fill="#c8456b" ${ghost}/>
      <rect x="70" y="${sh - 15}" width="60" height="${hipY - sh + 25}" rx="24" class="am-shirt"/>
      ${limb([74, sh], elbL, 19, "#2a6c78")}${limb(elbL, handL, 15, "#e9cfc0")}
      ${limb([126, sh], elbR, 19, "#2a6c78")}${limb(elbR, handR, 15, "#e9cfc0")}
      <circle cx="100" cy="${headY}" r="31" fill="#f0d6c6"/>
      <path d="M68 ${headY + 4} C66 ${headY - 40} 134 ${headY - 40} 132 ${headY + 4} L132 ${headY + 22} L122 ${headY + 22} L122 ${headY - 6} C108 ${headY - 16} 92 ${headY - 16} 78 ${headY - 6} L78 ${headY + 22} L68 ${headY + 22} Z" class="am-hair"/>
      <circle cx="89" cy="${headY + 4}" r="4" fill="#20242c"/><circle cx="111" cy="${headY + 4}" r="4" fill="#20242c"/>`;
    const outline = o.outline ? `style="filter:drop-shadow(0 0 2px ${o.outline}) drop-shadow(0 0 2px ${o.outline}) drop-shadow(0 0 10px ${o.outline})"` : "";
    const ring = o.ring ? `<ellipse cx="100" cy="${footY + 10}" rx="78" ry="15" class="am-ring2" stroke="${o.ring}"/>
      <ellipse cx="100" cy="${footY + 10}" rx="74" ry="13" class="am-ring" stroke="${o.ring}"/>` : "";
    const glow = o.glowAt ? `<circle cx="${o.glowAt[0]}" cy="${o.glowAt[1]}" r="22" class="am-glow"/>
      <circle cx="${o.glowAt[0]}" cy="${o.glowAt[1]}" r="${o.pulse ? 30 : 22}" fill="none" stroke="${AMBER}" stroke-width="3"/>` : "";
    return `<div class="am-fig"><svg viewBox="0 -10 200 400">${ring}<g ${outline}>${body}</g>${glow}</svg></div>`;
  }

  const top = (status, color) => `<div class="cm-top">
      <span class="cm-x" style="${glass}">${I("x", 18)}</span>
      <span class="cm-status" style="${glass}"><span class="dot" style="background:${color};box-shadow:0 0 10px ${color}"></span>${status}</span>
      <span style="width:42px"></span></div>`;
  const hud = (name, n) => `<div class="cm-hud"><div class="cm-eyebrow">${I("squat", 14)} ${name}</div><div class="cm-count">${n}</div></div>`;
  const controls = `<div class="cm-controls"><span class="cm-pause" style="${glass}">${I("pause", 16)} Pause</span>
      <span class="cm-finish">${I("check", 16)} Finish</span></div>`;
  const getReady = `<div class="cm-controls"><span class="cm-finish">${I("play", 16)} Start</span></div>`;
  const rail = (avatarOn, extra) => `<div class="am-rail">
      <span class="b" title="Flip camera">${I("rotate", 18)}</span>
      <span class="b ${avatarOn ? "on" : ""}" title="Avatar / landmarks">${I(avatarOn ? "user" : "target", 18)}</span>
      <span class="b" title="Music">${I("music", 18)}</span>${extra || ""}</div>`;
  const phone = (inner, cls) => `<div class="screen-box"><div class="screen" style="background:#0a0d14">${statusbar}<div class="cm am-scene ${cls || ""}"><div class="am-floor"></div>${inner}</div></div></div>`;

  // ── A · the rail toggle ──
  const a1 = () => phone(`${top("READY", GREEN)}${rail(true)}<div class="am-tip">Avatar</div>
      ${hud("Squats", "")}${avatar({ ring: "var(--primary)", pose: "jack" })}${getReady}`);
  const a2 = () => phone(`${top("READY", GREEN)}${rail(true).replace(/<span class="b on"[\s\S]*?<\/span>/, "")}
      <div class="am-seg"><span>Landmarks</span><span class="on">Avatar</span></div>
      ${avatar({ ring: "var(--primary)", pose: "jack" })}${getReady}`);
  const a3 = () => phone(`${top("READY", GREEN)}${rail(true)}${avatar({ ring: "var(--primary)", pose: "jack" })}
      <div class="am-sheet"><h4>How you appear</h4>
        <div class="am-opt"><span class="sw">${I("target", 18)}</span>Landmarks on camera</div>
        <div class="am-opt on"><span class="sw">${I("user", 18)}</span>Avatar · Kate<span class="tick">${I("check", 18)}</span></div>
        <div class="am-opt"><span class="sw">${I("user", 18)}</span>Avatar · Polybot</div></div>`);

  // ── B · tracking tint + an unseen body part (knees hidden, partial) ──
  const cue = `<div class="am-cue"><span class="dot"></span>I can't see your knees</div>`;
  const b1 = () => phone(`${top("MOVE BACK", AMBER)}${hud("Squats", 12)}
      ${avatar({ ring: AMBER, glowAt: [58, 262], pose: "squat" })}${cue}${controls}`);
  const b2 = () => phone(`${top("MOVE BACK", AMBER)}${hud("Squats", 12)}
      ${avatar({ outline: AMBER, glowAt: [58, 262], pulse: true, pose: "squat" })}${cue}${controls}`);
  const b3 = () => phone(`<div class="cm-spot" style="background:radial-gradient(circle, color-mix(in srgb,${AMBER} 20%,transparent) 0%, transparent 70%)"></div>
      ${top("MOVE BACK", AMBER)}${hud("Squats", 12)}${avatar({ ghostLeg: true, pose: "squat" })}${cue}${controls}`);

  // ── C · camera clip or avatar clip, at post time (app theme) ──
  const mini = (avatarClip, h) => avatarClip
    ? `<div class="cm am-scene" style="min-height:${h}px"><div class="am-floor"></div>${avatar({ ring: "var(--primary)", pose: "jack" })}</div>`
    : `<div class="cm am-photo" style="min-height:${h}px"><div class="am-fig" style="color:#fff;opacity:.85">${I("camera", 54)}</div></div>`;
  const post = (body) => `<div class="screen-box"><div class="screen">${`<div class="statusbar"><span>9:41</span><span>5G&nbsp;&nbsp;100%</span></div>`}
      <div class="am-post"><div class="am-post-top">${I("back", 20)}<span>Your set · 24 squats</span><span style="width:20px"></span></div>
      ${body}<div class="am-post-foot"><button class="fl-btn-primary">${I("share", 18)} Post</button></div></div></div></div>`;
  const c1 = () => post(`<div class="am-psg"><span>Camera</span><span class="on">Avatar</span></div>
      <div class="am-video">${mini(true, 470)}</div>`);
  const c2 = () => post(`<div class="am-cards">
      <div class="am-card"><div class="thumb">${mini(false, 300)}</div><div class="cap">${I("camera", 16)} Camera<span class="r"></span></div></div>
      <div class="am-card on"><div class="thumb">${mini(true, 300)}</div><div class="cap">${I("user", 16)} Avatar<span class="r"></span></div></div></div>
      <p style="font:600 12.5px var(--font);color:var(--text-secondary);text-align:center;margin-top:12px">Only the clip you pick is posted.</p>`);
  const c3 = () => post(`<div class="am-video">${mini(true, 470)}</div>
      <div class="am-switch">Use the camera clip instead</div>`);

  const GROUPS = [
    { title: "A · Switching between avatar and landmarks", desc: "On the camera screen's tool rail, usable during get-ready (and while counting). Landmarks are the default; the last choice is remembered.", cols: [
      { tag: "A · 1", title: "Rail icon", desc: "One more icon in the rail, same as flip and music; long-press names it. Least new UI.", render: a1 },
      { tag: "A · 2", title: "Segmented pill", desc: "Landmarks | Avatar under the bar — most discoverable, but takes the space under the status pill.", render: a2 },
      { tag: "A · 3", title: "Rail icon + sheet", desc: "The icon opens a small sheet that also picks the character — room for more characters later.", render: a3 },
    ] },
    { title: "B · Showing tracking and an unseen body part", desc: "Same colours as the landmark skeleton today: primary = counting, amber = partly seen, red = lost. Here the knees are out of view.", cols: [
      { tag: "B · 1", title: "Floor ring + glow", desc: "A ring under the feet carries the tracking colour; the unseen part glows. What the iOS sample does now.", render: b1 },
      { tag: "B · 2", title: "Outline + pulse", desc: "The whole avatar is edged in the tracking colour; the unseen part pulses. Strongest signal, busiest look.", render: b2 },
      { tag: "B · 3", title: "Spotlight + ghost", desc: "Avatar keeps its colours; the existing spotlight carries the state and the unseen part fades out.", render: b3 },
    ] },
    { title: "C · Which clip to post", desc: "Every set records the camera clip; the avatar clip is made from the same set. The user picks what gets posted.", cols: [
      { tag: "C · 1", title: "Segmented switch", desc: "Camera | Avatar above the preview — one clip on screen at a time.", render: c1 },
      { tag: "C · 2", title: "Two cards", desc: "Both clips side by side; tap one. Clearest choice, smaller previews.", render: c2 },
      { tag: "C · 3", title: "Default + link", desc: "Shows the clip matching the mode used during the set, with a quiet switch link.", render: c3 },
    ] },
  ];

  function start(mountEl) {
    mountEl.innerHTML = `<div class="pv-canvas">
      <div class="pv-head"><h1>Avatar mode — options</h1><p>Pick one per row (A, B, C). Not in the prototype yet · avatar shown as a stand-in for the 3D character</p></div>
      ${GROUPS.map((g) => `<div class="am-group"><h2>${g.title}</h2><p>${g.desc}</p>
        <div class="pv-scroll"><div class="pv-wrap">
          ${g.cols.map((c) => `<div class="pv-col">
            <div class="pv-lab"><div class="pv-tagrow"><span class="pv-tag">${c.tag}</span><b>${c.title}</b></div><p>${c.desc}</p></div>
            ${c.render()}</div>`).join("")}
        </div></div></div>`).join("")}
    </div>`;
    window.Icons.init(mountEl);
  }
  return { start };
})();
