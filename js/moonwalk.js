/* =========================================================
   月球漫步：点首页的小人 → 跳进月亮 → 穿宇航服在月面上走
   走到地标（热气球 / 书堆 / 星星罐 / 邮筒）停下，就打开对应板块
   ========================================================= */
(function () {
  const root = document.getElementById("moonwalk");
  if (!root) return;
  const canvas = document.getElementById("mwCanvas");
  const ctx = canvas.getContext("2d");
  const world = document.getElementById("mwWorld");
  const hint = document.getElementById("mwHint");
  const panel = document.getElementById("mwPanel");
  const card = panel.querySelector(".mw-card");
  const slot = document.getElementById("mwSlot");
  const flash = document.getElementById("mwFlash");
  const backBtn = document.getElementById("mwBack");
  const me = document.getElementById("me");
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 地标：at = 在月球一圈上的位置（0~1），lift = 离地高度（按宇航员身高算），w = 相对大小
  const LANDMARKS = [
    { kind: "balloon", section: "about", title: "About me", at: 0.14, lift: 0.75, w: 0.9 },
    { kind: "books", section: "diary", title: "Diary", at: 0.38, lift: 0, w: 1.05 },
    { kind: "jar", section: "collection", title: "Collection", at: 0.62, lift: 0, w: 0.78 },
    { kind: "mailbox", section: "letters", title: "Letters", at: 0.86, lift: 0, w: 0.95 },
  ];

  let W = 0, H = 0, C = 3400, baseY = 0, K = 0, astroH = 140;
  const state = { x: 0, y: 0, vy: 0, cam: 0, facing: 1, target: null, pending: null, dwell: 0, running: false, open: null, moved: false };
  const keys = new Set();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (d) => (((d % C) + C * 1.5) % C) - C / 2;
  const gy = (sx) => baseY + K * (sx - W / 2) ** 2;           // 地面高度（弯弯的地平线）
  const slope = (sx) => (Math.atan(2 * K * (sx - W / 2)) * 180) / Math.PI;

  /* ---------- 宇航员 ---------- */
  const astro = document.createElement("div");
  astro.className = "mw-astro";
  astro.innerHTML = `
    <svg viewBox="-10 -22 140 192" aria-hidden="true">
      <defs>
        <clipPath id="astroVisor"><circle cx="60" cy="46" r="31"/></clipPath>
        <radialGradient id="astroSuit" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f3e6f3"/></radialGradient>
      </defs>
      <g class="flipper"><g class="body">
        <line x1="60" y1="8" x2="60" y2="-6" stroke="#5d4c94" stroke-width="2.5"/>
        <path class="antenna-star" d="M60 -16Q60 -8 68 -8Q60 -8 60 0Q60 -8 52 -8Q60 -8 60 -16Z" fill="#ffd95e" stroke="#e0b23c" stroke-width="1"/>
        <rect x="22" y="70" width="76" height="58" rx="16" fill="#e7dcf7" stroke="#5d4c94" stroke-width="2.5"/>
        <g class="leg-l">
          <rect x="38" y="114" width="22" height="40" rx="10" fill="url(#astroSuit)" stroke="#5d4c94" stroke-width="2.5"/>
          <rect x="33" y="147" width="30" height="20" rx="9" fill="#f6a8c4" stroke="#5d4c94" stroke-width="2.5"/>
        </g>
        <g class="leg-r">
          <rect x="60" y="114" width="22" height="40" rx="10" fill="url(#astroSuit)" stroke="#5d4c94" stroke-width="2.5"/>
          <rect x="57" y="147" width="30" height="20" rx="9" fill="#f6a8c4" stroke="#5d4c94" stroke-width="2.5"/>
        </g>
        <g class="arm-l">
          <rect x="16" y="80" width="20" height="42" rx="10" fill="url(#astroSuit)" stroke="#5d4c94" stroke-width="2.5"/>
          <circle cx="26" cy="124" r="9" fill="#f6a8c4" stroke="#5d4c94" stroke-width="2.5"/>
        </g>
        <rect x="30" y="72" width="60" height="58" rx="24" fill="url(#astroSuit)" stroke="#5d4c94" stroke-width="2.5"/>
        <path d="M35 120H85" stroke="#cdbbeb" stroke-width="4" stroke-linecap="round"/>
        <rect x="45" y="88" width="30" height="21" rx="6" fill="#fde2ee" stroke="#5d4c94" stroke-width="2"/>
        <path d="M60 104c-5-4-9-7-9-10a4 4 0 0 1 9-1 4 4 0 0 1 9 1c0 3-4 6-9 10z" fill="#f47ea6"/>
        <circle cx="38" cy="98" r="3" fill="#9fe0c6"/><circle cx="82" cy="98" r="3" fill="#ffd95e"/>
        <g class="arm-r">
          <rect x="84" y="80" width="20" height="42" rx="10" fill="url(#astroSuit)" stroke="#5d4c94" stroke-width="2.5"/>
          <circle cx="94" cy="124" r="9" fill="#f6a8c4" stroke="#5d4c94" stroke-width="2.5"/>
        </g>
        <circle cx="19" cy="46" r="7" fill="#f6a8c4" stroke="#5d4c94" stroke-width="2.5"/>
        <circle cx="101" cy="46" r="7" fill="#f6a8c4" stroke="#5d4c94" stroke-width="2.5"/>
        <circle cx="60" cy="46" r="40" fill="url(#astroSuit)" stroke="#5d4c94" stroke-width="3"/>
        <circle cx="60" cy="46" r="32" fill="#3a3168" stroke="#5d4c94" stroke-width="2"/>
        <image href="assets/img/me-dark.png" x="10" y="-9" width="102" height="133" clip-path="url(#astroVisor)"/>
        <circle cx="60" cy="46" r="31" fill="rgba(205, 185, 255, .16)"/>
        <path d="M37 34Q44 20 60 17" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>
        <circle cx="82" cy="60" r="2.5" fill="#fff" opacity=".7"/>
      </g></g>
    </svg>`;
  world.appendChild(astro);

  /* ---------- 地标：直接复用首页上的那几个小物件 ---------- */
  for (const lm of LANDMARKS) {
    const el = document.createElement("div");
    el.className = "mw-lm " + lm.kind;
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", "Walk to " + lm.title);
    const src = document.querySelector(".orbit." + lm.kind + " svg");
    if (src) el.appendChild(src.cloneNode(true));
    const sign = document.createElement("span");
    sign.className = "mw-sign";
    sign.innerHTML = `${lm.title}<small>${coarse ? "tap to open" : "stop here to open"}</small>`;
    el.appendChild(sign);
    el.addEventListener("click", (e) => { e.stopPropagation(); goTo(lm); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(lm); } });
    world.appendChild(el);
    lm.el = el;
  }

  /* ---------- 屏幕边上的小路标：告诉你左右两边各有什么 ---------- */
  const edges = { left: null, right: null };
  for (const side of ["left", "right"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mw-edge " + side;
    b.addEventListener("click", (e) => { e.stopPropagation(); if (b._lm) goTo(b._lm); });
    root.appendChild(b);
    edges[side] = b;
  }
  function updateEdges() {
    const best = { left: null, right: null };
    for (const lm of LANDMARKS) {
      const d = wrap(lm.x - state.cam);
      const half = W / 2 + lm.ew * 0.3;
      if (Math.abs(d) < half) continue;            // 已经在屏幕上了
      const side = d < 0 ? "left" : "right";
      if (!best[side] || Math.abs(d) < Math.abs(best[side].d)) best[side] = { lm, d };
    }
    for (const side of ["left", "right"]) {
      const b = edges[side], hit = best[side];
      b.classList.toggle("show", !!hit);
      if (hit && b._lm !== hit.lm) {
        b._lm = hit.lm;
        b.textContent = side === "left" ? "← " + hit.lm.title : hit.lm.title + " →";
        b.setAttribute("aria-label", "Walk to " + hit.lm.title);
      }
    }
  }

  /* ---------- 月面上固定的东西（随机但每次一样） ---------- */
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const stars = Array.from({ length: 240 }, () => ({ x: rand(), y: rand() * 0.72, r: 0.6 + rand() * 1.6, tw: rand() * 6.28 }));
  const craters = Array.from({ length: 56 }, () => ({ u: rand(), d: 0.08 + rand() * 0.8, r: 12 + rand() ** 2 * 48 })).sort((a, b) => a.d - b.d);
  const specks = Array.from({ length: 200 }, () => ({ u: rand(), d: rand(), tw: rand() * 6.28 }));

  /* ---------- 尺寸 ---------- */
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseY = H * (W < 720 ? 0.64 : 0.7);
    K = 0.55 / Math.max(W, 1);
    C = Math.max(3400, W * 2.8);
    astroH = clamp(H * (W < 720 ? 0.16 : 0.2), 105, 175);
    root.style.setProperty("--astro-w", (astroH * 140) / 192 + "px");
    const lmBase = clamp(W * 0.12, 92, 170);
    for (const lm of LANDMARKS) {
      lm.x = lm.at * C;
      lm.el.style.setProperty("--lm-w", lmBase * lm.w + "px");
    }
    for (const lm of LANDMARKS) { lm.ew = lm.el.offsetWidth; lm.eh = lm.el.offsetHeight; }
    state.aw = astro.offsetWidth;
    state.ah = astro.offsetHeight;
  }

  /* ---------- 画天空和月面 ---------- */
  function drawPlanetDisc(x, y, r, body, ring) {
    if (ring) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.28);
      ctx.strokeStyle = "#7a73b6"; ctx.lineWidth = r * 0.32;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.45, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ddd6f7"; ctx.lineWidth = r * 0.2; ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = body.glow; ctx.shadowBlur = r * 0.8;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    body.stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (body.clouds) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "rgba(255, 214, 232, .75)";
      for (const [cx, cy, rx, ry] of body.clouds) { ctx.beginPath(); ctx.ellipse(x + cx * r, y + cy * r, rx * r, ry * r, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    ctx.strokeStyle = "#5d4c94"; ctx.lineWidth = Math.max(1.5, r * 0.05);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    if (ring) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.28);
      ctx.strokeStyle = "#7a73b6"; ctx.lineWidth = r * 0.32;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.45, 0, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = "#ece8fb"; ctx.lineWidth = r * 0.2; ctx.stroke();
      ctx.restore();
    }
  }

  let clock = 0;
  function draw() {
    const cam = state.cam;
    const theta = (cam / C) * Math.PI * 2;

    // 天空
    let g = ctx.createLinearGradient(0, 0, 0, baseY + 40);
    g.addColorStop(0, "#1c1b47");
    g.addColorStop(0.4, "#322b68");
    g.addColorStop(0.75, "#6a559a");
    g.addColorStop(1, "#c597bf");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 星星（离得远，动得慢）
    ctx.fillStyle = "#fff";
    for (const s of stars) {
      const span = W + 80;
      const x = ((((s.x * span - cam * 0.05) % span) + span) % span) - 40;
      ctx.globalAlpha = 0.45 + 0.45 * Math.sin(clock * 1.5 + s.tw);
      ctx.beginPath(); ctx.arc(x, s.y * baseY, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 地球和带环的小星球：绕着月球走一圈，它们也会在天上慢慢挪
    const R = Math.min(W, H) * 0.06;
    drawPlanetDisc(W * 0.5 + Math.sin(theta + 0.9) * W * 0.32, H * 0.2 + (1 - Math.cos(theta + 0.9)) * H * 0.05, R,
      { stops: [[0, "#d8f1ff"], [0.55, "#9cc8f4"], [1, "#7b8fda"]], glow: "rgba(170, 210, 255, .7)", clouds: [[-0.3, -0.25, 0.45, 0.16], [0.25, 0.2, 0.5, 0.14], [-0.1, 0.55, 0.35, 0.12]] }, false);
    drawPlanetDisc(W * 0.5 + Math.sin(theta * 1.4 + 3.6) * W * 0.36, H * 0.13, R * 0.55,
      { stops: [[0, "#fdeaf0"], [0.5, "#ecc6dc"], [1, "#ab9cdb"]], glow: "rgba(230, 200, 255, .6)" }, true);

    // 远处的山丘
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 10; sx += 10) {
      const wx = sx + cam * 0.55;
      ctx.lineTo(sx, baseY - H * 0.06 - 20 * Math.sin(wx / 160) - 11 * Math.sin(wx / 57 + 2) + K * 0.7 * (sx - W / 2) ** 2);
    }
    ctx.lineTo(W, H); ctx.closePath();
    g = ctx.createLinearGradient(0, baseY - H * 0.12, 0, baseY + 40);
    g.addColorStop(0, "#9884c8"); g.addColorStop(1, "#6e5fae");
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(93, 76, 148, .6)"; ctx.lineWidth = 2; ctx.stroke();

    // 月面
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 8; sx += 8) ctx.lineTo(sx, gy(sx));
    ctx.lineTo(W, H); ctx.closePath();
    g = ctx.createLinearGradient(0, baseY - 10, 0, H);
    g.addColorStop(0, "#f8d6d8"); g.addColorStop(0.3, "#ecbfcc"); g.addColorStop(0.65, "#c6a6d6"); g.addColorStop(1, "#8f7cc4");
    ctx.fillStyle = g; ctx.fill();

    ctx.save(); ctx.clip();
    // 陨石坑（越靠前越大）
    for (const c of craters) {
      const sx = W / 2 + wrap(c.u * C - cam);
      if (sx < -120 || sx > W + 120) continue;
      const top = gy(sx);
      const y = top + 10 + c.d * (H - top) * 0.85;
      const s = 0.7 + c.d * 0.7;
      const rx = c.r * s, ry = rx * 0.32;
      ctx.fillStyle = `rgba(${200 - c.d * 50}, ${150 - c.d * 30}, ${190 + c.d * 10}, .9)`;
      ctx.beginPath(); ctx.ellipse(sx, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = `rgba(${248 - c.d * 40}, ${214 - c.d * 30}, ${222 - c.d * 5}, .95)`;
      ctx.beginPath(); ctx.ellipse(sx + rx * 0.1, y + ry * 0.28, rx * 0.88, ry * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(93, 76, 148, .55)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(sx, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // 闪闪的小亮点
    ctx.fillStyle = "#fff";
    for (const p of specks) {
      const sx = W / 2 + wrap(p.u * C - cam);
      if (sx < -10 || sx > W + 10) continue;
      const top = gy(sx);
      ctx.globalAlpha = 0.25 + 0.35 * Math.sin(clock * 2 + p.tw);
      ctx.fillRect(sx, top + 6 + p.d * (H - top) * 0.9, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 地平线描边 + 一道亮边
    ctx.beginPath();
    for (let sx = 0; sx <= W + 8; sx += 8) ctx[sx ? "lineTo" : "moveTo"](sx, gy(sx));
    ctx.strokeStyle = "#5d4c94"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    for (let sx = 0; sx <= W + 8; sx += 8) ctx[sx ? "lineTo" : "moveTo"](sx, gy(sx) + 4);
    ctx.strokeStyle = "rgba(255, 255, 255, .45)"; ctx.lineWidth = 1.5; ctx.stroke();
  }

  /* ---------- 把东西摆到弯弯的地面上 ---------- */
  function place(el, sx, w, h, lift, tilt) {
    if (sx < -w - 200 || sx > W + w + 200) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "";
    const a = tilt ? slope(sx) : 0;
    el.style.transform = `translate(${sx - w / 2}px, ${gy(sx) - h}px) rotate(${a}deg) translateY(${-lift}px)`;
  }
  function layout() {
    for (const lm of LANDMARKS) {
      place(lm.el, W / 2 + wrap(lm.x - state.cam), lm.ew, lm.eh, lm.lift * astroH, true);
    }
    const sx = W / 2 + wrap(state.x - state.cam);
    place(astro, sx, state.aw, state.ah, state.y - state.ah * 0.02, true);
  }

  /* ---------- 走路 / 跳 ---------- */
  function hop() {
    if (state.y === 0 && !state.open) { state.vy = 380; fadeHint(); }
  }
  function dust() {
    const sx = W / 2 + wrap(state.x - state.cam);
    const y = gy(sx);
    for (let i = 0; i < 6; i++) {
      const d = document.createElement("span");
      d.className = "mw-dust";
      d.style.left = sx + (i - 2.5) * 6 + "px";
      d.style.top = y - 4 + "px";
      d.style.setProperty("--dx", (i - 2.5) * 12 + "px");
      world.appendChild(d);
      setTimeout(() => d.remove(), 850);
    }
  }
  function goTo(lm) {
    if (state.open) return;
    const d = wrap(lm.x - state.x);
    if (Math.abs(d) < 30) { openLm(lm); return; }
    state.target = state.x + d;
    state.pending = lm;
    fadeHint();
  }
  function fadeHint() {
    if (!state.moved) { state.moved = true; hint.style.opacity = ".35"; }
  }

  function step(dt) {
    const l = keys.has("left"), r = keys.has("right");
    let dir = 0;
    if (l || r) {
      dir = (r ? 1 : 0) - (l ? 1 : 0);
      state.target = null; state.pending = null;
    } else if (state.target !== null) {
      const d = state.target - state.x;
      if (Math.abs(d) < 5) {
        state.target = null;
        if (state.pending) { const lm = state.pending; state.pending = null; openLm(lm); }
      } else dir = Math.sign(d);
    }
    const speed = W < 720 ? 170 : 240;
    state.x += dir * speed * dt;
    if (dir) state.facing = dir;

    if (state.y > 0 || state.vy > 0) {
      state.vy -= 560 * dt;              // 月球上重力小，跳得又高又慢
      state.y += state.vy * dt;
      if (state.y <= 0) { state.y = 0; state.vy = 0; dust(); }
    }
    state.cam += (state.x - state.cam) * Math.min(1, dt * 4);

    astro.classList.toggle("walking", !!dir && state.y === 0);
    astro.classList.toggle("air", state.y > 0);
    astro.classList.toggle("left", state.facing < 0);

    // 走到地标跟前停下来，就打开
    let near = null;
    for (const lm of LANDMARKS) {
      const d = Math.abs(wrap(state.x - lm.x));
      const isNear = d < 80;
      lm.el.classList.toggle("near", isNear);
      if (isNear) near = lm;
      if (d > 150) lm.cool = false;
    }
    if (near && !dir && state.y === 0 && !near.cool && state.target === null) {
      state.dwell += dt;
      if (state.dwell > 0.45) openLm(near);
    } else state.dwell = 0;
  }

  /* ---------- 打开 / 关闭板块卡片：把页面上的板块直接搬进来 ---------- */
  let placeholder = null;
  function openLm(lm) {
    const sec = document.getElementById(lm.section);
    if (!sec || state.open) return;
    lm.cool = true;
    state.open = lm;
    state.dwell = 0;
    keys.clear();
    astro.classList.remove("walking");
    placeholder = document.createComment("moonwalk");
    sec.before(placeholder);
    slot.appendChild(sec);
    sec.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
    panel.hidden = false;
    card.scrollTop = 0;
    document.getElementById("mwClose").focus({ preventScroll: true });
  }
  function closePanel() {
    if (!state.open) return;
    const sec = slot.firstElementChild;
    if (sec && placeholder) placeholder.replaceWith(sec);
    placeholder = null;
    panel.hidden = true;
    const lm = state.open;
    state.open = null;
    lm.el.focus({ preventScroll: true });
  }
  document.getElementById("mwClose").addEventListener("click", closePanel);
  panel.addEventListener("click", (e) => { if (e.target === panel) closePanel(); });

  /* ---------- 进入 / 离开 ---------- */
  let last = 0;
  function loop(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    if (!state.open) step(dt);
    draw();
    layout();
    updateEdges();
    requestAnimationFrame(loop);
  }

  function enter() {
    if (state.running) return;
    me.classList.add("dive");
    setTimeout(() => flash.classList.add("on"), reduce ? 0 : 450);
    setTimeout(() => {
      root.hidden = false;
      document.body.classList.add("in-moon");
      resize();
      state.x = 0; state.cam = 0; state.y = astroH * 1.6; state.vy = 0; state.facing = 1;
      state.target = null; state.pending = null; state.moved = false;
      LANDMARKS.forEach((lm) => (lm.cool = false));
      hint.textContent = coarse ? "Tap to walk · tap a sign to visit" : "← → to walk · ↑ to hop · or click where you want to go";
      hint.style.opacity = "";
      state.running = true;
      last = performance.now();
      requestAnimationFrame(loop);
      flash.classList.remove("on");
      backBtn.focus({ preventScroll: true });
    }, reduce ? 60 : 950);
  }

  function exit() {
    if (!state.running) return;
    closePanel();
    flash.classList.add("on");
    setTimeout(() => {
      state.running = false;
      root.hidden = true;
      document.body.classList.remove("in-moon");
      me.classList.remove("dive");
      keys.clear();
      flash.classList.remove("on");
      me.focus({ preventScroll: true });
    }, reduce ? 60 : 450);
  }
  backBtn.addEventListener("click", (e) => { e.stopPropagation(); exit(); });
  document.getElementById("mwHop").addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); hop(); });

  /* ---------- 键盘和点击 ---------- */
  const KEYMAP = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
  window.addEventListener("keydown", (e) => {
    if (!state.running) return;
    const reader = document.getElementById("reader");
    if (reader && !reader.hidden) return;         // 日记阅读弹窗开着时，Esc 只关弹窗
    if (e.key === "Escape") { e.preventDefault(); state.open ? closePanel() : exit(); return; }
    if (state.open) return;                       // 卡片打开时，方向键用来滚动卡片
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (KEYMAP[e.key]) { e.preventDefault(); keys.add(KEYMAP[e.key]); fadeHint(); }
    else if (["ArrowUp", "w", "W", " "].includes(e.key)) {
      if (e.key === " " && e.target.closest && e.target.closest("button, [role=button]")) return;
      e.preventDefault(); hop();
    } else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button, [role=button]"))) {
      const near = LANDMARKS.find((lm) => lm.el.classList.contains("near"));
      if (near) { e.preventDefault(); openLm(near); }
    }
  }, true);
  window.addEventListener("keyup", (e) => { if (KEYMAP[e.key]) keys.delete(KEYMAP[e.key]); });
  window.addEventListener("blur", () => keys.clear());

  root.addEventListener("pointerdown", (e) => {
    if (!state.running || state.open) return;
    if (e.target.closest(".mw-lm, button, .mw-panel")) return;
    state.target = state.x + wrap(state.cam + (e.clientX - W / 2) - state.x);
    state.pending = null;
    fadeHint();
  });
  window.addEventListener("resize", () => { if (state.running) resize(); });

  window.MoonWalk = { enter, exit };
})();
