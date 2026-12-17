/* Win sharing + linking — design samples (2026-11-30, for review before any app code).
   Builds on winner-card.js (the approved Winner card, "Share your win" image and Trophy case):

   · links     how the Winner post, the challenge's Winners card and the profile Trophy case connect
               (today vs proposed) + the new links drawn on each surface
   · sheet     the "Share your win" sheet — 3 layout options with Instagram / Facebook / LinkedIn / X
   · stories   what an Instagram / Facebook Story share looks like (needs a Meta App ID)
   · linkedin  "Add to LinkedIn profile" — the AWS / Credly flow, prefilled
   · trophy    sharing from the Trophy case — 3 entry options
   · spec      per-platform behaviour, backend asks, copy, decisions

   Research behind it: Credly (AWS badges) shares a public badge page to LinkedIn and opens LinkedIn's
   "Add license or certification" form prefilled; fitness apps (Strava, Nike, Duolingo) share a branded IMAGE
   into a row of app buttons with Instagram Stories first. Apple lets an app hand an image to ONE chosen app
   only through Instagram / Facebook Stories (Meta App ID); everything else goes through the iOS share sheet.
   Android can open each app directly with the image. */
window.WinSharing = (function () {
  const I = (n, s) => window.Icons.svg(n, s);
  const WC = window.WinnerCard;
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const grad = (av) => `linear-gradient(135deg,${av})`;
  const TIER = { 1: "gold", 2: "silver", 3: "bronze" };
  const ORD = { 1: "1st", 2: "2nd", 3: "3rd" };
  const tierOf = (s) => (s.draw ? "gold" : TIER[s.place]);
  const ribbon = (s) => (s.draw ? "DRAWN WINNER" : `${ORD[s.place].toUpperCase()} PLACE`);
  const first = (n) => n.split(" ")[0];
  /* the trophy art with its own gradient id: the shared id ("wct-gold") resolves to its FIRST copy, and a copy in a
     hidden tab paints nothing in Chrome — so every drawing gets a unique one */
  let artSeq = 0;
  const art = (tier, sz) => WC.trophyArt(tier, sz).split("wct-" + tier).join("wsa" + (++artSeq));

  const S1 = WC.sample("w1");   // Asha · gold · prize · auto post made
  const S2 = WC.sample("w2");   // Ben · silver
  const S3 = WC.sample("w3");   // Priya · bronze · steps
  const S4 = WC.sample("w4");   // Liam · random draw
  const S6 = WC.sample("w6");   // Kenji · Elimination

  /* ── switches at the top ── */
  let viewer = "winner";        // "winner" | "other"
  let platform = "android";     // "ios" | "android"
  let meta = true;              // Meta App ID configured (Instagram / Facebook Stories)
  const own = () => viewer === "winner";

  /* ═════════ brand buttons ═════════ */
  const svgw = (s, inner, vb) => `<svg width="${s}" height="${s}" viewBox="${vb || "0 0 24 24"}" aria-hidden="true">${inner}</svg>`;
  const G = {
    instagram: (s) => svgw(s, `<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" fill="none" stroke="#fff" stroke-width="2"/>
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="#fff" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.25" fill="#fff"/>`),
    story: (s) => svgw(s, `<circle cx="12" cy="12" r="8.6" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4.2 2.6" stroke-linecap="round"/>
      <path d="M12 8.2v7.6M8.2 12h7.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`),
    facebook: (s) => svgw(s, `<path d="M13.4 21v-7.6h2.55l.4-2.95H13.4V8.56c0-.86.24-1.44 1.47-1.44h1.57V4.48a21 21 0 0 0-2.29-.12c-2.27 0-3.82 1.38-3.82 3.92v2.17H7.77v2.95h2.56V21z" fill="#fff"/>`),
    linkedin: (s) => svgw(s, `<rect x="4.4" y="9.4" width="3.2" height="10.2" rx=".4" fill="#fff"/><circle cx="6" cy="5.9" r="1.9" fill="#fff"/>
      <path d="M10.2 9.4h3.05v1.4c.45-.85 1.55-1.65 3.2-1.65 3.25 0 3.85 2.05 3.85 4.75v5.7h-3.2v-5.05c0-1.2-.02-2.75-1.7-2.75-1.7 0-1.95 1.3-1.95 2.66v5.14h-3.25z" fill="#fff"/>`),
    x: (s) => svgw(s, `<path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.22-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" fill="#fff"/>`),
    whatsapp: (s) => svgw(s, `<path d="M12 3.4a8.6 8.6 0 0 0-7.4 13l-1.2 4.2 4.3-1.1A8.6 8.6 0 1 0 12 3.4z" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M9.1 7.9c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6a6 6 0 0 0 2.7 2.4c.2.1.4.1.6-.1l.6-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.4.4 0 .5-.2 1.3-.9 1.7-.6.4-1.6.5-2.6.1a8.7 8.7 0 0 1-4.4-4.1c-.6-1.2-.6-2.4-.4-3.8z" fill="#fff"/>`),
  };
  const IG = "linear-gradient(45deg,#F58529 0%,#DD2A7B 45%,#8134AF 75%,#515BD4 100%)";
  const APPS = {
    igStory:  { label: "Instagram Story", bg: IG, g: G.story },
    fbStory:  { label: "Facebook Story", bg: "#1877F2", g: G.story },
    instagram:{ label: "Instagram", bg: IG, g: G.instagram },
    facebook: { label: "Facebook", bg: "#1877F2", g: G.facebook },
    linkedin: { label: "LinkedIn", bg: "#0A66C2", g: G.linkedin },
    x:        { label: "X", bg: "#000", g: G.x, edge: true },
    whatsapp: { label: "WhatsApp", bg: "#25D366", g: G.whatsapp },
    messages: { label: "Messages", bg: "#34C759", icon: "comment" },
    save:     { label: "Save image", icon: "download", plain: true },
    caption:  { label: "Copy caption", icon: "copy", plain: true },
    more:     { label: "More", icon: "more", plain: true },
  };
  /* The "Share to" row. A named app button appears only when tapping it goes STRAIGHT to that app:
     Android can do that for every app; iOS only for the Stories (Meta App ID) — the rest are in More. */
  function appKeys() {
    const k = [];
    if (meta) k.push("igStory");
    if (platform === "ios") { if (meta) k.push("fbStory"); }
    else k.push("instagram", "facebook", "linkedin", "x");
    k.push("whatsapp", "messages", "save", "caption", "more");
    return k;
  }
  function appBtn(key, size) {
    const a = APPS[key];
    const circle = a.plain ? `<span class="c plain">${I(a.icon, 22)}</span>`
      : `<span class="c${a.edge ? " edge" : ""}" style="background:${a.bg}">${a.g ? a.g(size || 24) : I(a.icon, 22)}</span>`;
    return `<button class="wsh-app" onclick="event.stopPropagation();WinSharing.act('tap:${key}')">${circle}<span class="l">${a.label}</span></button>`;
  }
  const appsRow = () => `<div class="wsh-apps">${appKeys().map((k) => appBtn(k)).join("")}</div>`;
  const iosHint = () => platform === "ios"
    ? `<div class="wsh-hint">${I("info", 13)}<span>Instagram, Facebook, LinkedIn and X are in <b>More</b>: iOS lets an app open another app with a photo only through Stories.</span></div>` : "";

  /* "Add to LinkedIn profile" — own wins only (the AWS / Credly flow) */
  const lnRow = () => own() ? `<button class="wsh-lnrow" onclick="event.stopPropagation();WinSharing.act('lnadd')">
      <span class="lg">${G.linkedin(20)}</span>
      <span class="tx"><b>Add to LinkedIn profile</b><span>Shows under Licenses &amp; certifications</span></span>${I("chevron", 16)}</button>` : "";

  /* "Send in Buzzend" faces — today's row, unchanged */
  const FACES = [["Gaurab", "#b78a5a,#7a5326"], ["Maya", "#caa6c9,#9a5e96"], ["Jordan", "#6a8caf,#33566f"], ["Priya", "#57d9a3,#2f9e78"], ["Liam", "#b78ad9,#7d54a4"]];
  const faces = () => `<div class="wsh-apps">${FACES.map(([n, av]) =>
    `<button class="wsh-app" onclick="event.stopPropagation();Buzzend.toast('Sent to ${n} as a photo message',1600)"><span class="c face" style="background-image:${grad(av)}"></span><span class="l">${n}</span></button>`).join("")}
    <button class="wsh-app" onclick="event.stopPropagation();Buzzend.toast('Opens the “Send to” picker',1600)"><span class="c plain">${I("search", 22)}</span><span class="l">More</span></button></div>`;

  const shTitle = () => own() ? "Share your win" : "Share this win";
  const sheetHead = () => `<div class="wsh-sh-h"><b>${shTitle()}</b><span class="x">${I("x", 13)}</span></div>`;
  const label = (t) => `<div class="wsh-st">${t}</div>`;

  /* ═════════ Option A — ONE sheet: image · Share to · LinkedIn · Send in Buzzend ═════════ */
  function sheetA(s, live) {
    const body = `${sheetHead()}
      <div class="wsh-img">${WC.shareImg(s)}</div>
      ${label("Share to")}${appsRow()}${iosHint()}${lnRow()}
      ${label("Send in Buzzend")}${faces()}`;
    return live ? `<div class="wsh-live">${body}</div>` : `<div class="wsh-sheet"><div class="bz-grip"></div>${body}</div>`;
  }

  /* ═════════ Option B — today's two steps; the second sheet gains the app buttons ═════════ */
  function sheetB(s) {
    const popup = `<div class="wc-shprev"><div class="bz-grip"></div><div class="ttl">${shTitle()}</div>
      <div class="sc-wrap">${WC.shareImg(s)}<div class="sc-acts">
        <button class="save" onclick="Buzzend.toast('Saved to Photos',1400)">${I("download", 15)} Save</button>
        <button class="share" onclick="Buzzend.toast('Opens the share sheet →',1400)">${I("share", 15)} Share</button></div></div></div>`;
    const sheet = `<div class="wsh-sheet"><div class="bz-grip"></div>
      <div class="wsh-sh-h"><b>Send in Buzzend</b><span class="x">${I("x", 13)}</span></div>${faces()}
      ${label("Share to")}${appsRow()}${iosHint()}${lnRow()}</div>`;
    return { popup, sheet };
  }

  /* ═════════ Option C — the popup with app icons under the image (no second sheet) ═════════ */
  function sheetC(s) {
    const keys = appKeys().filter((k) => k !== "caption");
    const chat = `<button class="wsh-app" onclick="event.stopPropagation();Buzzend.toast('Opens the “Send to” picker (Buzzend chats)',1800)">
      <span class="c bz">${window.Icons.brandMark(30, 9)}</span><span class="l">Buzzend chat</span></button>`;
    return `<div class="wsh-pop">${sheetHead()}
      <div class="wsh-popimg">${WC.shareImg(s)}</div>
      <div class="wsh-grid">${chat}${keys.map((k) => appBtn(k, 22)).join("")}</div>${iosHint()}${lnRow()}</div>`;
  }

  /* ═════════ Stories (Instagram / Facebook) ═════════ */
  function storyA(s) {
    return `<div class="wsh-phone wc-${tierOf(s)}"><div class="wsh-story a">
      <div class="bars"><i></i></div>
      <div class="tp"><span class="av" style="background-image:${grad(s.av || "#ccc,#999")}"></span><b>Your story</b><span class="tl">Aa&nbsp;&nbsp;☺&nbsp;&nbsp;✎</span></div>
      <div class="stk">${WC.shareImg(s)}</div>
      <div class="hand">${I("grip", 14)} Move · pinch to resize</div>
      <div class="send"><span>Your story</span><span class="cf">Close friends</span><span class="go">${I("chevron", 16)}</span></div></div></div>`;
  }
  function storyB(s) {
    return `<div class="wsh-phone wc-${tierOf(s)}"><div class="wsh-story b">
      <div class="bars"><i></i></div>
      <div class="tp"><span class="av" style="background-image:${grad(s.av || "#ccc,#999")}"></span><b>Your story</b></div>
      <div class="full">
        <div class="kick">CHALLENGE WIN</div>
        <div class="img">${WC.shareImg(s)}</div>
        <div class="cta">${window.Icons.brandMark(18, 5)} <span>Join the next challenge on <b>Buzzend</b></span></div>
      </div>
      <div class="send"><span>Your story</span><span class="cf">Close friends</span><span class="go">${I("chevron", 16)}</span></div></div></div>`;
  }

  /* ═════════ LinkedIn ═════════ */
  const lnName = (s) => s.draw ? `Drawn winner — ${s.title}` : `${ORD[s.place]} place — ${s.title}`;   // the Trophy tile's place words
  function lnForm(s) {
    return `<div class="wsh-ln">
      <div class="wsh-ln-top"><span class="x">${I("x", 16)}</span><b>Add license or certification</b><span class="sv">Save</span></div>
      <div class="wsh-ln-f"><label>Name*</label><div class="v">${lnName(s)}</div></div>
      <div class="wsh-ln-f"><label>Issuing organization*</label><div class="v org">${window.Icons.brandMark(20, 5)} Buzzend</div></div>
      <div class="wsh-ln-two"><div class="wsh-ln-f"><label>Issue date</label><div class="v">November</div></div>
        <div class="wsh-ln-f"><label>&nbsp;</label><div class="v">2026</div></div></div>
      <div class="wsh-ln-f"><label>Credential ID</label><div class="v empty">Optional</div></div>
      <div class="wsh-ln-f"><label>Credential URL</label><div class="v link">https://buzzend.com/link/users/asha-rai</div></div>
      <div class="wsh-ln-note">${I("info", 12)} Every field arrives filled in from Buzzend; the person only taps Save.</div></div>`;
  }
  function lnResult(s) {
    return `<div class="wsh-lnres"><div class="h">Licenses &amp; certifications</div>
      <div class="row"><span class="lg">${window.Icons.brandMark(36, 9)}</span>
        <div class="tx"><div class="n">${lnName(s)}</div><div class="o">Buzzend</div><div class="d">Issued Nov 2026</div>
          <span class="cred">Show credential ${I("forward", 12)}</span></div></div></div>`;
  }

  /* ═════════ Trophy case + the Trophy sheet (the hub) ═════════ */
  const TROPHIES = [
    { s: S1, d: "Nov 2026" }, { s: S2, d: "Oct 2026" }, { s: S4, d: "Jan 2026" }, { s: S3, d: "Dec 2025" },
  ];
  function tile(t, mode) {
    const s = t.s, tier = tierOf(s);
    const badge = mode === "badge" && own() ? `<span class="wsh-tbadge" onclick="event.stopPropagation();WinSharing.act('trophy-share')">${I("share", 13)}</span>` : "";
    const click = mode === "sheet" || mode === "badge-tap" ? `WinSharing.act('trophy-open')` : mode === "badge" ? `Buzzend.toast('Opens “${s.title}”',1500)` : `WinSharing.act('trophy-ctx')`;
    return `<button class="tc-t wc-${tier} wsh-tile" onclick="${click}">${badge}
      <span class="tc-cup">${art(tier, 46)}</span><span class="tc-tt">${s.title}</span>
      <span class="tc-pl">${s.draw ? "Drawn winner" : ORD[s.place] + " place"}</span><span class="tc-d">${t.d}</span></button>`;
  }
  function profile(mode, extra) {
    const p = own() ? { n: "Asha Rai", s: "Your profile", av: "#e6a06a,#c9743a" } : { n: "Asha Rai", s: "@asharai · Following", av: "#e6a06a,#c9743a" };
    return `<div class="wc-prof wsh-prof">
      <div class="wc-pfmini"><div class="wc-av" style="background-image:${grad(p.av)}"></div><div><div class="n">${p.n}</div><div class="s">${p.s}</div></div></div>
      <div class="wc-pfstats"><div><b>184</b><span>Following</span></div><div><b>1.2K</b><span>Followers</span></div><div><b>27</b><span>Challenges</span></div><div><b>12</b><span>Day streak</span></div></div>
      <div class="tc"><div class="tc-h">${I("trophy", 17)} Trophy case <span class="tc-n">4</span></div>
        <div class="tc-row">${TROPHIES.map((t) => tile(t, mode)).join("")}</div></div>
      ${extra || ""}
      <div class="wc-tabs"><span class="on">Stats</span><span>Posts</span><span>Challenges</span></div></div>`;
  }
  /* The Trophy sheet: one win, with every way out of it — share it, see its post, open the challenge. One layout for every
     viewer (2026-12-06, the user's pick "Same layout, softer share"): the full-width filled share on top — "Share your
     win" on your own win, "Share this win" on someone else's (2026-12-07: the same filled background for both; someone
     else's was outlined, and before that a small text button at the bottom) — then See the post + View challenge. */
  function trophySheet(s, opts) {
    const o = Object.assign({ post: true, live: false }, opts), me = own();
    const st = (b, l) => `<div><b>${b}</b><span>${l}</span></div>`;
    const stats = s.type === "ELIMINATION" ? st(s.days, "days survived") + st(fmt(s.total), "reps") + st(`of ${fmt(s.members)}`, "started")
      : st(fmt(s.total), s.ex === "steps" ? "steps" : "reps") + st(`of ${fmt(s.members)}`, "members") + st(s.days, s.days === 1 ? "day" : "days");
    const body = `<div class="wsh-ts wc-${tierOf(s)}">
      <div class="cup">${art(tierOf(s), 64)}</div>
      <span class="wc-rib">${ribbon(s)}</span>
      <div class="t">${s.title}</div>
      <div class="m">${me ? "Your win" : `${first(s.name)}'s win`} · ${s.range}</div>
      <div class="wy-st">${stats}</div>
      ${s.prize ? `<div class="wy-prize">${I("medal", 14)}<span>Prize: ${s.prize}</span></div>` : ""}
      <div class="acts">
        <button class="cd-primary" onclick="event.stopPropagation();WinSharing.act('share-live')">${I("share", 18)} ${me ? "Share your win" : "Share this win"}</button>
        <div class="two">
          ${o.post ? `<button class="cd-primary ghost" onclick="event.stopPropagation();Buzzend.toast('Opens the Winner post',1500)">${I("sparkles", 16)} See the post</button>` : ""}
          <button class="cd-primary ghost" onclick="event.stopPropagation();Buzzend.toast('Opens “${s.title}”',1500)">${I("trophy", 16)} View challenge</button></div>
      </div></div>`;
    return o.live ? body : `<div class="wc-sheetprev wsh-tsprev"><div class="bz-grip"></div><button class="x" aria-label="Close">${I("x", 14)}</button>${body}</div>`;
  }
  const ctxMenu = () => `<div class="wsh-ctx">
      <div class="cap">${art("gold", 26)}<b>30-Day Squat Sprint</b></div>
      <button>${I("share", 17)} Share your win</button><button>${I("sparkles", 17)} See the post</button><button>${I("trophy", 17)} View challenge</button></div>`;

  /* ═════════ the links: Winner post · challenge Winners card ═════════ */
  function postWithLink(s, variant) {
    WC.setViewer(viewer);
    let html = WC.card(s);
    const who = own() ? "your" : `${first(s.name)}'s`;
    if (variant === "chip") {
      html = html.replace(`<button class="pa-react`, `<button class="wsh-tcchip" onclick="event.stopPropagation();WinSharing.act('tc')">${I("trophy", 14)} Trophy case</button><button class="pa-react`);
    } else if (variant === "row") {
      html = html.replace(`<div class="pa"`, `<button class="wsh-tclink" onclick="event.stopPropagation();WinSharing.act('tc')">
        <span class="cup">${art(tierOf(s), 22)}</span><span>In ${who} Trophy case</span>${I("chevron", 14)}</button><div class="pa"`);
    }
    return html;
  }
  function winnersCard(meIsChamp) {
    const champ = { name: "Asha Rai", av: "#e6a06a,#c9743a", total: 1234 };
    const ru = [{ name: "Ben Carter", av: "#6a8caf,#33566f", total: 980, place: 2, prize: "" }, { name: "Priya Shah", av: "#57d9a3,#2f9e78", total: 955, place: 3, prize: "" }];
    const cls = ["gold", "silver", "bronze"];
    const rows = ru.map((b) => `<div class="cd7-ru"><span class="cd7-rk ${cls[b.place - 1]}">${b.place}</span>
        <div class="cd7-wav" style="background-image:${grad(b.av)}"></div>
        <div class="cd7-ru-tx"><div class="top"><b>${b.name}</b><span class="rp">${fmt(b.total)} reps</span></div>
          <button class="wsh-rupost" onclick="WinSharing.act('post')">${I("sparkles", 12)} Win post ${I("chevron", 11)}</button></div></div>`).join("");
    return `<div class="cv-panel wsh-cdpanel"><div class="cd7-winners">
      <div class="cd7-win-top">${I("trophy", 16)} Winners<span>Challenge complete</span></div>
      <div class="cd7-champ"><div class="cd7-champ-av" style="background-image:${grad(champ.av)}"><span class="cd7-champ-badge">${I("trophy", 15)}</span></div>
        <div class="cd7-champ-nm">${meIsChamp ? "You" : champ.name}</div><div class="cd7-champ-meta">Champion · ${fmt(champ.total)} reps</div>
        <div class="cd7-champ-prize">${I("medal", 14)} <span>$50 gift card</span></div>
        ${meIsChamp ? `<button class="cd-primary wsh-wshare" onclick="WinSharing.act('share-live')">${I("share", 17)} Share your win</button>` : ""}
        <button class="wsh-wpost" onclick="WinSharing.act('post')">${I("sparkles", 13)} ${meIsChamp ? "See your win post" : "See the win post"} ${I("chevron", 12)}</button></div>
      ${rows}</div></div>`;
  }

  /* the link matrix — today (✓), new (+), new and needs a backend field (+ ⚙) */
  function matrix() {
    const ok = (t) => `<span class="wsh-ok">${I("check", 12)} ${t}</span>`;
    const nw = (t) => `<span class="wsh-new">+ ${t}</span>`;
    const be = (t) => `<span class="wsh-new be">+ ${t} <i>needs backend</i></span>`;
    const no = `<span class="wsh-na">—</span>`;
    return `<div class="wsh-matrix"><table>
      <tr><th>From ↓ · to →</th><th>Challenge</th><th>Trophy case (profile)</th><th>Winner post</th><th>Share image</th></tr>
      <tr><td>${I("sparkles", 14)} Winner post (feed)</td><td>${ok("tap the card")}</td><td>${ok("photo / name → profile")}<br>${nw("“Trophy case” link → lands on it, tile glows")}</td><td>${no}</td><td>${ok("Share")}</td></tr>
      <tr><td>${I("trophy", 14)} Challenge · Winners card</td><td>${no}</td><td>${ok("tap a winner → profile")}<br>${nw("lands on the Trophy case")}</td><td>${nw("yours: “See your win post” (field exists)")}<br>${be("others: “Win post”")}</td><td>${nw("“Share your win” (winners only)")}</td></tr>
      <tr><td>${I("medal", 14)} Trophy case tile</td><td>${ok("tap the tile")} <span class="wsh-mv">→ moves into the Trophy sheet</span></td><td>${no}</td><td>${be("“See the post”")}</td><td>${nw("“Share your win” (your own tiles)")}</td></tr>
    </table></div>`;
  }

  /* ═════════ build spec ═════════ */
  function spec() {
    return `<div class="wc-spec">
      <h3>${I("share", 16)} What each button does</h3>
      <table><tr><th>Button</th><th>iOS</th><th>Android</th></tr>
        <tr><td>Instagram Story</td><td colspan="2">Opens Instagram's story editor with the win image as a <b>sticker</b> on the tier's two colours (top t1, bottom t2). Documented Meta route, same on both. <b>Needs the Meta App ID</b>; without it the button is hidden.</td></tr>
        <tr><td>Facebook Story</td><td>Same as Instagram Story, in Facebook. Meta App ID.</td><td>Not shown: the Facebook button already offers Feed or Story.</td></tr>
        <tr><td>Instagram</td><td rowspan="4">Not shown as buttons. Apple gives no way to open these apps with a photo, so they're in <b>More</b> (the iOS share sheet lists the most-used apps first).</td><td>Opens Instagram with the image; Instagram asks Feed, Story, Reel or Message. Caption copied (Instagram ignores text from other apps).</td></tr>
        <tr><td>Facebook</td><td>Opens Facebook's composer with the image. Caption copied (Facebook never accepts text from other apps).</td></tr>
        <tr><td>LinkedIn</td><td>Opens LinkedIn's post composer with the image and the caption.</td></tr>
        <tr><td>X</td><td>Opens a new X post with the image and the caption.</td></tr>
        <tr><td>WhatsApp · Messages</td><td colspan="2">Unchanged: image + caption.</td></tr>
        <tr><td>Save image</td><td colspan="2">Saves the 1080 × 1350 image (today's Save, moved into the row in option A).</td></tr>
        <tr><td>Copy caption</td><td colspan="2">Copies the caption. Toast <code>Caption copied</code>.</td></tr>
        <tr><td>More</td><td colspan="2">The system share sheet with the image + caption, as today.</td></tr>
        <tr><td>Add to LinkedIn profile</td><td colspan="2">Your own wins only. Opens LinkedIn's <b>Add license or certification</b> form, filled in (LinkedIn's public “Add to profile” link — the one Credly uses for AWS badges). No LinkedIn account connection, no SDK.</td></tr></table>
      <p>Buttons for apps that aren't installed are hidden (Android checks the package, iOS the URL scheme), as WhatsApp is today. After Instagram / Facebook the toast says <code>Caption copied — paste it in your post</code>.</p>

      <h3>${I("medal", 16)} Add to LinkedIn profile — the fields</h3>
      <table><tr><th>Field</th><th>Value</th></tr>
        <tr><td>Name</td><td><code>1st place — 30-Day Squat Sprint</code> · <code>2nd place — …</code> · <code>3rd place — …</code> · <code>Drawn winner — …</code> (the Trophy tile's place words; Elimination wins too)</td></tr>
        <tr><td>Issuing organization</td><td><code>Buzzend</code> (with the Buzzend logo if we pass Buzzend's LinkedIn company page id; plain text otherwise)</td></tr>
        <tr><td>Issue date</td><td>The challenge's end month and year.</td></tr>
        <tr><td>Credential URL</td><td>The winner's profile link <code>buzzend.com/link/users/{id}</code> — it opens their profile and its Trophy case. No expiry, no credential id.</td></tr></table>

      <h3>${I("trophy", 16)} New links (no new screens except the Trophy sheet)</h3>
      <ul><li><b>Trophy sheet</b> (new, bottom sheet): trophy 64 on its metal tint · ribbon · title 18 / 900 · <code>Your win · Nov 1–30</code> · stats box · prize · <b>See the post</b> + <b>View challenge</b> side by side under a full-width filled share button: <b>Share your win</b> on your own win, <b>Share this win</b> on someone else's (one layout for both, 2026-12-06; the same filled background for both, 2026-12-07).</li>
        <li><b>Winner post → Trophy case</b>: opens the winner's profile scrolled to the Trophy case; that tile glows once (primary ring, 1.2 s).</li>
        <li><b>Winners card</b>: the champion block gets <code>See your win post ›</code> / <code>See the win post ›</code>; each runner-up row a small <code>Win post ›</code>; a winner viewing their own challenge gets <b>Share your win</b> inside the card. Links hide when there is no post (deleted, auto-post off, older than 48 h).</li></ul>

      <h3>${I("alert", 16)} Backend asks (additive fields only)</h3>
      <table><tr><th>Where</th><th>Field</th><th>Why</th></tr>
        <tr><td><code>GET /v1/users/{id}/trophies</code></td><td><code>postId</code> (String, optional)</td><td>The live Winner post for that win → <b>See the post</b> on the Trophy sheet.</td></tr>
        <tr><td><code>ChallengeResponse.result.winners[]</code></td><td><code>postId</code> (String, optional)</td><td><b>Win post ›</b> on other winners' rows. The viewer's own already exists: <code>viewerWinPostId</code>.</td></tr>
        <tr><td>—</td><td>Nothing else</td><td>Sharing, Stories and LinkedIn are app-only. Opening a post by id uses the existing post endpoint.</td></tr></table>
      <p><b>Later, optional:</b> a public win page (<code>buzzend.com/w/{postId}</code>) with the win image in its preview tags, so a shared <i>link</i> previews as the win on LinkedIn / Facebook / X, the way a Credly badge page does. Today every Buzzend link previews as the generic Buzzend card.</p>

      <h3>${I("info", 16)} Setup the team owns</h3>
      <ul><li><b>Meta App ID</b> (free, developers.facebook.com): required by Meta since January 2023 for Story sharing. iOS: <code>META_APP_ID</code> in the xcconfig + <code>instagram-stories</code> / <code>facebook-stories</code> in <code>LSApplicationQueriesSchemes</code>. Android: a <code>meta_app_id</code> string. Empty = the Story buttons hide.</li>
        <li><b>Buzzend LinkedIn company page id</b> (optional): puts the logo on the LinkedIn entry.</li>
        <li><b>Analytics</b>: <code>inviteSent</code> gets channels <code>instagram_story · instagram · facebook_story · facebook · linkedin · linkedin_profile · x · save · caption</code>.</li></ul>

      <h3>${I("flag", 16)} Decisions made here (tell me to change any)</h3>
      <ul><li><b>Option A (one sheet)</b> is my pick: today's flow is popup → Share → sheet → More → app (4 taps); A makes it 2.</li>
        <li><b>Real brand marks</b> on brand colours for the outside apps (white glyph, 52 circle). WhatsApp switches from the speech bubble to its mark too, so the row is consistent.</li>
        <li><b>No fake buttons on iOS</b>: a named button always goes straight to that app. LinkedIn / X / Facebook feed / Instagram feed live in More on iOS.</li>
        <li><b>Add to LinkedIn</b> is offered on your own wins only, never on someone else's.</li>
        <li><b>Same sheet everywhere a win is shared</b>: Winner card, Winners card, Trophy sheet. Home “Share your day” and Profile stats keep their current sheet until you say otherwise.</li></ul>
    </div>`;
  }

  /* ═════════ page ═════════ */
  const lbl = (t, sub, rec) => `<div class="wc-lbl">${rec ? `<b>★</b>` : ""}${t}${sub ? `<span>· ${sub}</span>` : ""}</div>`;
  const item = (body, labelHtml, cls) => `<div class="wc-item ${cls || ""}">${labelHtml || ""}${body}</div>`;
  const note = (html) => `<div class="wc-howto wsh-note">${html}</div>`;
  const sec = (id, title, desc, body) => `<section class="wc-sec" data-s="${id}"><div class="wc-sech"><h2>${title}</h2><p>${desc}</p></div>${body}</section>`;
  const TABS = [["links", "How it connects"], ["sheet", "Share sheet · 3 options"], ["stories", "Instagram & Facebook Stories"],
    ["linkedin", "Add to LinkedIn"], ["trophy", "Trophy case · 3 options"], ["spec", "Build spec & decisions"]];

  function sections() {
    const b = sheetB(S1);
    return `
      ${sec("links", "How it connects", "One win shows in three places: the Winner post in the feed, the Winners card on the challenge, and the Trophy case on the profile. Today they barely point at each other. Green = there today, orange = new.",
        `${matrix()}
        <div class="wc-cols" style="margin-top:22px">
          ${item(`<div class="cv-panel wc-tile">${postWithLink(S1, "row")}</div>`, lbl("Winner post · link A", "a row under the panel", true))}
          ${item(`<div class="cv-panel wc-tile">${postWithLink(S1, "chip")}</div>`, lbl("Winner post · link B", "a chip in the action bar"))}
          ${item(winnersCard(own()), lbl("Challenge · Winners card", own() ? "you won: Share + your post" : "someone else won: their post"))}
          ${item(trophySheet(S1), lbl("Trophy sheet (new)", "opens from a Trophy case tile", true))}
          ${item(note(`<b>The idea</b><ul>
            <li>The <b>Trophy sheet</b> is the one place a win lives: share it, see its post, open its challenge.</li>
            <li>The <b>Winner post</b> points back to the Trophy case, so a win in the feed leads to the person's whole shelf.</li>
            <li>The challenge's <b>Winners card</b> lets a winner share right where they see the result, and anyone open a winner's post.</li>
            <li>Switch <b>Viewing as</b> at the top to see the winner's and everyone else's version.</li></ul>`))}
        </div>`)}

      ${sec("sheet", "Share sheet · 3 options", "Where Instagram, Facebook, LinkedIn and X go. Switch Platform and Meta App ID at the top: iOS can only open Stories directly, so its row is shorter and the rest are in More.",
        `<div class="wc-cols">
          ${item(sheetA(S1), lbl("Option A · one sheet", "image + apps + Buzzend chat · 2 taps to any app", true))}
          ${item(`${b.popup}<div class="wsh-arrow">${I("share", 14)} Share opens ↓</div>${b.sheet}`, lbl("Option B · today's two steps", "the second sheet gains the app buttons"))}
          ${item(sheetC(S1), lbl("Option C · icons under the image", "one popup, Buzzend chat is one icon"))}
          ${item(note(`<b>Compare</b><ul>
            <li><b>A</b> (my pick): everything on one sheet, the image on top so people see what they're sharing. Today's popup and its Save / Share buttons go away; Save moves into the row.</li>
            <li><b>B</b>: smallest change. The popup stays, Share opens today's sheet, which gets the new buttons. Still 3 taps to an app.</li>
            <li><b>C</b>: the popup keeps the big image, its two buttons become an icon grid. Sending in a Buzzend chat becomes one icon instead of a row of faces.</li>
            <li>Tap any app button to see exactly what it does on the platform selected.</li></ul>`))}
        </div>`)}

      ${sec("stories", "Instagram & Facebook Stories", "Fitness apps put “Instagram Story” first. Meta requires a free Meta App ID for this (since January 2023). Facebook Story looks the same.",
        `<div class="wc-cols">
          ${item(storyA(S1), lbl("Story A · sticker", "the win image floats on the tier colours; people move and resize it", true))}
          ${item(storyB(S1), lbl("Story B · full image", "a 9:16 image we draw; fixed"))}
          ${item(storyA(S2), lbl("Story A · silver"))}
          ${item(note(`<b>How it works</b><ul>
            <li>Tap <b>Instagram Story</b>: Instagram opens straight in its story editor with the image. Nothing else to pick.</li>
            <li><b>A</b> uses Meta's sticker + two background colours (the tier's top and bottom colours), so the win sits in a frame that matches it and the person can add their own text or photo behind it, as Strava does.</li>
            <li><b>B</b> fills the whole story with our own 9:16 image and a “Join the next challenge on Buzzend” line. Fixed: they can't move it.</li>
            <li><b>Without a Meta App ID</b> the Story buttons hide. Android's Instagram button still lets people pick Story in Instagram; on iOS it's More → Instagram.</li></ul>`))}
        </div>`)}

      ${sec("linkedin", "Add to LinkedIn profile", "The AWS / Credly flow: one tap opens LinkedIn's “Add license or certification” form already filled in. Your own wins only.",
        `<div class="wc-cols">
          ${item(`<div class="wsh-sheet"><div class="bz-grip"></div>${sheetHead()}${label("Share to")}${appsRow()}${lnRow() || `<div class="wsh-hint">${I("info", 13)}<span>Switch <b>Viewing as</b> to <b>The winner</b>: the LinkedIn row shows on your own wins only.</span></div>`}</div>`, lbl("Where it sits", "under the app row, own wins only"))}
          ${item(lnForm(S1), lbl("What opens in LinkedIn", "LinkedIn's own form, prefilled (illustration)"))}
          ${item(lnResult(S1), lbl("On the LinkedIn profile", "illustration"))}
          ${item(note(`<b>Two different LinkedIn things</b><ul>
            <li><b>LinkedIn</b> in the app row = a <b>post</b> in the LinkedIn feed with the win image (Android direct; iOS via More).</li>
            <li><b>Add to LinkedIn profile</b> = a permanent line on the profile, like an AWS certification. LinkedIn only allows this for <b>Licenses &amp; certifications</b> (there is no link for Honors &amp; awards).</li>
            <li>Names: <code>1st place — …</code> · <code>2nd place — …</code> · <code>Drawn winner — …</code> — the Trophy tile's place words.</li>
            <li>The credential link is the winner's Buzzend profile, which shows the Trophy case.</li></ul>`))}
        </div>`)}

      ${sec("trophy", "Trophy case · 3 options", "How you share a win from your profile. Today a tile only opens the challenge.",
        `<div class="wc-cols">
          ${item(profile("sheet"), lbl("Option A · tap opens the Trophy sheet", "same sheet as “How it connects”", true))}
          ${item(trophySheet(S1, {}), lbl("↳ the Trophy sheet", own() ? "your win" : "someone else's win"))}
          ${item(profile("badge"), lbl("Option B · share badge on your tiles", "tile tap still opens the challenge"))}
          ${item(profile("ctx", ctxMenu()), lbl("Option C · long-press menu", "tap unchanged; hidden until you know"))}
          ${item(note(`<b>Compare</b><ul>
            <li><b>A</b> (my pick): one tap, and the sheet also links the post and the challenge, so it fixes the missing links at the same time. On someone else's profile the sheet has no primary button.</li>
            <li><b>B</b>: fastest to share, but a 26 badge on a 104 tile is a small target and adds noise to every tile.</li>
            <li><b>C</b>: no visual change, but most people never find long-press menus.</li></ul>`))}
        </div>`)}

      ${sec("spec", "Build spec & decisions", "What each button does on each platform, the Trophy sheet and links, the two backend fields, and the setup the team owns.", `<div class="wc-specwrap">${spec()}</div>`)}`;
  }

  function page() {
    const seg = (id, lab, opts, cur) => `<div><span class="lab">${lab}</span><span class="wc-seg" id="${id}">${opts.map(([v, t]) =>
      `<button data-v="${v}" class="${String(cur) === v ? "on" : ""}">${t}</button>`).join("")}</span></div>`;
    return `<div class="wc-page" id="wcCanvas">
      <div class="wc-top"><div class="wc-topin">
        <div class="wc-row1"><a href="winner-card.html" class="wc-back">${I("back", 18)}</a><h1>Win sharing</h1>
          <button class="theme-toggle wc-themebtn" onclick="toggleTheme()">🌙 Dark</button></div>
        <div class="wc-tabsnav" id="wcTabs">${TABS.map(([k, t]) => `<button data-t="${k}">${t}</button>`).join("")}</div>
        <div class="wc-ctrls">
          ${seg("wsV", "Viewing as", [["winner", "The winner"], ["other", "Someone else"]], viewer)}
          ${seg("wsP", "Platform", [["android", "Android"], ["ios", "iOS"]], platform)}
          ${seg("wsM", "Meta App ID", [["true", "Set"], ["false", "Not set"]], meta)}
        </div></div></div>
      <div id="wsBody">${sections()}</div></div>`;
  }

  /* ═════════ interactions ═════════ */
  function tapInfo(key) {
    const ios = platform === "ios";
    const m = {
      igStory: ["Instagram Story", "Instagram opens straight in its story editor with your win as a sticker on the gold colours. Move it, add text, post. Same on iOS and Android."],
      fbStory: ["Facebook Story", "Facebook opens in its story editor with the same sticker."],
      instagram: ["Instagram", "Instagram opens with the image and asks: Feed, Story, Reel or Message. The caption is copied, so people paste it."],
      facebook: ["Facebook", "Facebook opens its composer with the image. Facebook never takes text from other apps, so the caption is copied."],
      linkedin: ["LinkedIn", "LinkedIn opens a new post with the image and the caption filled in."],
      x: ["X", "X opens a new post with the image and the caption."],
      whatsapp: ["WhatsApp", "WhatsApp opens with the image and the caption (as today)."],
      messages: ["Messages", "A new message with the image attached and the caption (as today)."],
      more: ["More", ios ? "The iOS share sheet with the image + caption. Instagram, Facebook, LinkedIn and X are here; iOS puts the most-used apps first."
        : "Android's share sheet with every app that takes an image."],
    }[key];
    if (key === "save") return window.Buzzend.toast("Saved to Photos", 1500);
    if (key === "caption") return window.Buzzend.toast("Caption copied", 1500);
    window.Buzzend.alert({ title: m[0], message: m[1] });
    if (key === "instagram" || key === "facebook") setTimeout(() => window.Buzzend.toast("Caption copied — paste it in your post", 2200), 50);
  }
  function act(k) {
    if (k.indexOf("tap:") === 0) return tapInfo(k.slice(4));
    switch (k) {
      case "tc": return window.Buzzend.toast(own() ? "Opens your profile at the Trophy case — this tile glows" : "Opens Asha's profile at the Trophy case — this tile glows", 2200);
      case "post": return window.Buzzend.toast("Opens the Winner post", 1500);
      case "lnadd": return window.Buzzend.sheet({ html: lnForm(S1) });
      case "share-live": window.Buzzend.closeTop(); return window.Buzzend.sheet({ html: sheetA(S1, true) });
      case "trophy-open": return window.Buzzend.sheet({ html: trophySheet(S1, { live: true }) });
      case "trophy-share": return window.Buzzend.sheet({ html: sheetA(S1, true) });
      case "trophy-ctx": return window.Buzzend.toast("Long-press a tile for the menu (shown on the sample)", 1800);
    }
  }

  let current = "links";
  function tab(k) {
    if (!TABS.some((t) => t[0] === k)) k = "links";
    current = k;
    document.querySelectorAll("#wcTabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === k));
    document.querySelectorAll(".wc-sec").forEach((x) => x.classList.toggle("on", x.dataset.s === k));
    try { history.replaceState(null, "", "#" + k); } catch (e) {}
  }
  function rerender() {
    const body = document.getElementById("wsBody");
    body.innerHTML = sections();
    window.Icons.init(body);
    tab(current);
  }

  function start(el) {
    // ?v=other · ?p=ios · ?m=0 open the page on those switches (for links to one view)
    const q = new URLSearchParams(location.search);
    if (q.get("v") === "other") viewer = "other";
    if (q.get("p") === "ios") platform = "ios";
    if (q.get("m") === "0") meta = false;
    WC.setViewer(viewer);
    el.innerHTML = page();
    window.Icons.init(el);
    const seg = (id, fn) => document.getElementById(id).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(`#${id} button`).forEach((x) => x.classList.toggle("on", x === b)); fn(b.dataset.v); rerender();
    });
    seg("wsV", (v) => { viewer = v; WC.setViewer(v); });
    seg("wsP", (v) => { platform = v; });
    seg("wsM", (v) => { meta = v === "true"; });
    document.getElementById("wcTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { tab(b.dataset.t); window.scrollTo(0, 0); } });
    tab((location.hash || "").slice(1) || "links");
  }

  return { start, act };
})();
