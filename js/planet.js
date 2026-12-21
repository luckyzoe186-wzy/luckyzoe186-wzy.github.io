/* =========================================================
   首页：会转的粉紫色月亮 + 月亮上的小东西
   ========================================================= */
(function () {
  const hero = document.getElementById("home");
  const canvas = document.getElementById("planet");
  const ctx = canvas.getContext("2d");
  const sky = document.getElementById("sky");
  const me = document.getElementById("me");
  const items = [...hero.querySelectorAll(".orbit")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 每个物件相对星球半径的大小：[电脑, 手机]
  const SIZE = { books: [0.3, 0.24], jar: [0.21, 0.25], mailbox: [0.26, 0.24], balloon: [0.26, 0.3] };
  // 手机上的位置 "角度,离地高度"（电脑上的位置写在 index.html 的 data-angle / data-lift）
  const MOBILE = { books: "-17,-0.01", mailbox: "19,-0.01", jar: "-15,0.62", balloon: "15,0.68" };

  let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1, mobile = false;
  let spin = 0;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

  /* ---------- 月亮表面（插画风：粉桃色 → 薰衣草紫，描边陨石坑，星空斑点） ---------- */
  // 固定的随机数，这样每次打开月亮长得都一样
  let seed = 20261220;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const onSphere = () => {
    const u = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    return [Math.cos(a) * r, u, Math.sin(a) * r];
  };
  const craters = Array.from({ length: 80 }, () => ({ p: onSphere(), size: 0.025 + Math.pow(rand(), 2) * 0.1 }));
  const blotches = Array.from({ length: 70 }, () => ({ p: onSphere(), size: 0.08 + rand() * 0.16 }));
  const specks = Array.from({ length: 1100 }, () => ({ p: onSphere(), size: 0.0025 + rand() * 0.005, tw: rand() * 6.28 }));
  const glints = Array.from({ length: 70 }, () => ({ p: onSphere(), size: 0.012 + rand() * 0.022, tw: rand() * 6.28 }));

  // 光从左上方照过来
  const L = [-0.75, 0.45, 0.48];
  const lambert = (x, y, z) => x * L[0] + y * L[1] + z * L[2];
  const darkness = (x, y, z) => Math.min(1, Math.max(0, (0.6 - lambert(x, y, z)) / 0.7));
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  const LIT = { base: [244, 196, 198], wall: [226, 160, 178], floor: [250, 216, 212] };
  const DARK = { base: [128, 108, 190], wall: [104, 88, 170], floor: [150, 132, 205] };

  function project(p, rot, tilt) {
    const [x, y, z] = p;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const x1 = x * cr + z * sr;
    const z1 = -x * sr + z * cr;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const y2 = y * ct - z1 * st;
    const z2 = y * st + z1 * ct;
    return [x1, y2, z2];
  }

  function ellipsePath(px, py, pz, ox, oy, rad, dx = 0, dy = 0, k = 1) {
    // 球面上的圆：越靠近边缘越扁
    const sx = ox + px * R + dx, sy = oy - py * R + dy;
    const ang = Math.atan2(-py, px);
    ctx.beginPath();
    ctx.ellipse(sx, sy, Math.max(rad * pz * k, 0.4), rad * k, ang, 0, Math.PI * 2);
  }

  function sparkle(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  }

  let clock = 0;
  function draw() {
    if (R < 2) return; // 页面还没显示出来时先不画
    const ox = cx + mouse.sx * 10;
    const oy = cy + mouse.sy * 6;
    const tilt = 0.42 + mouse.sy * 0.05;
    const rot = spin + mouse.sx * 0.08;
    const circle = () => { ctx.beginPath(); ctx.arc(ox, oy, R, 0, Math.PI * 2); };
    ctx.clearRect(0, 0, W, H);

    // 外面一圈柔光
    const atm = ctx.createRadialGradient(ox, oy, R * 0.96, ox, oy, R * 1.22);
    atm.addColorStop(0, "rgba(255, 200, 228, .5)");
    atm.addColorStop(0.45, "rgba(205, 175, 255, .16)");
    atm.addColorStop(1, "rgba(205, 175, 255, 0)");
    ctx.fillStyle = atm;
    ctx.fillRect(ox - R * 1.25, oy - R * 1.25, R * 2.5, R * 2.5);

    ctx.save();
    ctx.shadowColor = "rgba(255, 190, 225, .95)";
    ctx.shadowBlur = 80;
    // 底色：左上亮粉桃，右下薰衣草紫
    let g = ctx.createLinearGradient(ox - R * 0.55, oy - R * 0.95, ox + R * 0.95, oy - R * 0.45);
    g.addColorStop(0, "#fde4dc");
    g.addColorStop(0.38, "#f6c6c8");
    g.addColorStop(0.6, "#e4b1cb");
    g.addColorStop(0.8, "#a993d1");
    g.addColorStop(1, "#7465b4");
    ctx.fillStyle = g;
    circle(); ctx.fill();
    ctx.restore();

    ctx.save();
    circle(); ctx.clip();

    // 水彩晕染
    for (const b of blotches) {
      const [x, y, z] = project(b.p, rot, tilt);
      if (z <= 0) continue;
      const d = darkness(x, y, z);
      ctx.fillStyle = d > 0.5 ? mix([176, 150, 220], [96, 80, 168], (d - 0.5) * 2) : mix([255, 222, 220], [214, 168, 206], d * 2);
      for (const [k, a] of [[1, 0.07], [0.72, 0.08], [0.45, 0.09]]) {
        ctx.globalAlpha = a * Math.min(1, z * 2);
        ellipsePath(x, y, z, ox, oy, b.size * R, 0, 0, k); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 星空斑点：暗面多、亮面少
    for (const s of specks) {
      const [x, y, z] = project(s.p, rot, tilt);
      if (z <= 0.05) continue;
      const d = darkness(x, y, z);
      const a = (0.08 + d * 0.85) * (0.75 + 0.25 * Math.sin(clock * 2 + s.tw));
      if (a < 0.06) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = d > 0.4 ? "#fff8ff" : "#fff3ec";
      const r = Math.max(0.7, s.size * R * (0.5 + 0.5 * z));
      ctx.fillRect(ox + x * R - r / 2, oy - y * R - r / 2, r, r);
    }

    // 陨石坑：外圈是坑壁（暗），里面偏右下是被照亮的坑底，再描一圈边
    const lw = Math.max(1.2, R * 0.0034);
    for (const c of craters) {
      const [x, y, z] = project(c.p, rot, tilt);
      if (z <= 0.04) continue;
      const d = darkness(x, y, z);
      const rad = c.size * R;
      ctx.globalAlpha = Math.min(1, z * 3);
      ctx.fillStyle = mix(LIT.wall, DARK.wall, d);
      ellipsePath(x, y, z, ox, oy, rad); ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = mix(LIT.floor, DARK.floor, d);
      ellipsePath(x, y, z, ox, oy, rad, rad * 0.22, rad * 0.2, 0.9); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = `rgba(98, 80, 150, ${0.35 + 0.4 * z})`;
      ctx.lineWidth = lw;
      ellipsePath(x, y, z, ox, oy, rad); ctx.stroke();
    }

    // 闪闪的十字星
    ctx.fillStyle = "#fffdf8";
    for (const s of glints) {
      const [x, y, z] = project(s.p, rot, tilt);
      if (z <= 0.15) continue;
      ctx.globalAlpha = (0.55 + 0.45 * Math.sin(clock * 1.6 + s.tw)) * Math.min(1, z * 1.5);
      sparkle(ox + x * R, oy - y * R, s.size * R * (0.7 + 0.3 * Math.sin(clock * 1.6 + s.tw)));
    }
    ctx.globalAlpha = 1;

    // 边缘压暗一点 + 左上高光
    g = ctx.createRadialGradient(ox, oy, R * 0.8, ox, oy, R);
    g.addColorStop(0, "rgba(90, 70, 150, 0)");
    g.addColorStop(1, "rgba(90, 70, 150, .16)");
    ctx.fillStyle = g;
    ctx.fillRect(ox - R, oy - R, R * 2, R * 2);
    g = ctx.createRadialGradient(ox - R * 0.4, oy - R * 0.85, 0, ox - R * 0.4, oy - R * 0.85, R * 0.5);
    g.addColorStop(0, "rgba(255, 250, 245, .45)");
    g.addColorStop(1, "rgba(255, 250, 245, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(ox - R, oy - R, R * 2, R * 2);
    ctx.restore();

    // 插画感的深色描边
    ctx.strokeStyle = "#5d4c94";
    ctx.lineWidth = Math.max(2.5, R * 0.006);
    circle(); ctx.stroke();
  }

  /* ---------- 把小东西摆到星球上 ---------- */
  function place(el, angleDeg, lift, free, ox, oy) {
    const a = (angleDeg * Math.PI) / 180;
    const dist = R * (1 + lift);
    const x = ox + Math.sin(a) * dist;
    const y = oy - Math.cos(a) * dist;
    const w = el.offsetWidth, h = el.offsetHeight;
    const rot = free ? 0 : angleDeg;
    el.style.transform = `translate(${x - w / 2}px, ${y - h}px) rotate(${rot}deg)`;
  }

  function layout() {
    const ox = cx + mouse.sx * 10;
    const oy = cy + mouse.sy * 6;
    place(me, 0, parseFloat(me.dataset.lift), false, ox, oy);
    for (const el of items) {
      const kind = el.classList[1];
      let [ang, lift] = [parseFloat(el.dataset.angle), parseFloat(el.dataset.lift)];
      if (mobile && MOBILE[kind]) [ang, lift] = MOBILE[kind].split(",").map(Number);
      const free = lift > 0.2;
      // 飘在天上的东西多动一点，看起来更远
      const px = free ? ox + mouse.sx * 18 : ox;
      const py = free ? oy + mouse.sy * 12 : oy;
      place(el, ang, lift, free, px, py);
    }
    sky.style.translate = `${mouse.sx * -14}px ${mouse.sy * -8}px`;
  }

  function resize() {
    W = hero.clientWidth;
    H = hero.clientHeight;
    mobile = W < 720;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (mobile) {
      R = W * 0.9;
      cy = H * 0.57 + R;
    } else {
      R = Math.min(W * 0.44, H * 0.7);
      cy = H * 0.5 + R;
    }
    cx = W / 2;

    const s = hero.style;
    const i = mobile ? 1 : 0;
    s.setProperty("--books-w", R * SIZE.books[i] + "px");
    s.setProperty("--jar-w", R * SIZE.jar[i] + "px");
    s.setProperty("--mail-w", R * SIZE.mailbox[i] + "px");
    s.setProperty("--balloon-w", R * SIZE.balloon[i] + "px");
    const meH = mobile ? H * 0.26 : Math.min(H * 0.34, R * 0.58);
    s.setProperty("--me-w", meH * (460 / 685) + "px");

    draw();
    layout();
  }

  /* ---------- 天上的星星 ---------- */
  function makeSky() {
    // 满天细碎的星星：每层一个元素，用 box-shadow 画出几百颗
    const sunset = hero.classList.contains("sunset");
    const area = [2600, 1500];
    const reach = sunset ? 0.3 : 0.75; // 日落时星星只在天空最上面
    const tints = ["#ffffff", "#ffffff", "#ffffff", "#fff1f7", "#fff6dc", "#e8e6ff"];
    const layers = sunset ? { s1: 220, s2: 80, s3: 18 } : { s1: 520, s2: 220, s3: 60 };
    for (const [cls, n] of Object.entries(layers)) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const x = Math.round(Math.random() * area[0]);
        const y = Math.round(Math.pow(Math.random(), 1.35) * area[1] * reach); // 越往上越密
        const c = tints[Math.floor(Math.random() * tints.length)];
        out.push(cls === "s3" ? `${x}px ${y}px 3px ${c}` : `${x}px ${y}px ${c}`);
      }
      sky.querySelector("." + cls).style.boxShadow = out.join(",");
    }
    // 会闪的十字星
    const count = sunset ? (window.innerWidth < 720 ? 5 : 9) : (window.innerWidth < 720 ? 12 : 22);
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "sparkle" + (Math.random() < 0.3 ? " dot" : "");
      const size = s.classList.contains("dot") ? 2 + Math.random() * 3 : 7 + Math.random() * 11;
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * (sunset ? 24 : 58)}%;--s:${size}px;--d:${2.5 + Math.random() * 3.5}s;--delay:${-Math.random() * 5}s`;
      sky.appendChild(s);
    }
  }
  function shootingStar() {
    if (document.hidden) return;
    const s = document.createElement("span");
    s.className = "shooting";
    s.style.left = Math.random() * 60 + "%";
    s.style.top = Math.random() * 30 + "%";
    sky.appendChild(s);
    setTimeout(() => s.remove(), 1500);
  }

  /* ---------- 开场：她在发呆做梦 → 举着星星飞去月亮上的小村子（场景在 moonwalk.js） ---------- */
  const bubble = document.getElementById("bubble");
  const skipBtn = document.getElementById("skipIntro");
  const TAP_TEXT = "Tap me to visit my moon village!";
  const DREAMS = ["Could I pick a star? ✦", "What if I flew to the moon…", "Let's go!"];
  let bubbleTimer, dreaming = false, dreamTimers = [];
  const say = (text) => {
    bubble.classList.remove("show");
    dreamTimers.push(setTimeout(() => {
      bubble.textContent = text;
      bubble.classList.add("think", "show");
    }, 260));
  };
  const showBubble = (ms) => {
    if (dreaming) return;
    bubble.textContent = TAP_TEXT;
    bubble.classList.remove("think");
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("show"), ms);
  };
  function stopDream() {
    dreamTimers.forEach(clearTimeout);
    dreamTimers = [];
    dreaming = false;
    skipBtn.hidden = true;
    bubble.classList.remove("show", "think");
  }
  function go() {
    stopDream();
    if (window.MoonWalk) window.MoonWalk.enter();
  }
  function dream() {
    dreaming = true;
    skipBtn.hidden = false;
    DREAMS.forEach((t, i) => dreamTimers.push(setTimeout(() => say(t), 700 + i * 2500)));
    dreamTimers.push(setTimeout(go, 700 + (DREAMS.length - 1) * 2500 + 1300));
  }
  me.addEventListener("click", go);
  skipBtn.addEventListener("click", go);
  me.addEventListener("pointerenter", () => showBubble(2400));
  items.forEach((a) => a.addEventListener("click", stopDream)); // 想先看看小物件，就不自动飞走了
  window.addEventListener("moon-exit", () => setTimeout(() => showBubble(3200), 300));
  if (reduceMotion) setTimeout(() => showBubble(3600), 1200);
  else if (!document.hidden) dream();
  else document.addEventListener("visibilitychange", function wake() {
    if (document.hidden) return;
    document.removeEventListener("visibilitychange", wake);
    dream();
  });

  /* ---------- 动画循环 ---------- */
  let visible = true, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  window.addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  function tick(now) {
    const dt = Math.min(now - last, 50);
    last = now;
    if (visible) {
      spin += dt * 0.00009;
      clock += dt / 1000;
      mouse.sx += (mouse.x - mouse.sx) * 0.05;
      mouse.sy += (mouse.y - mouse.sy) * 0.05;
      draw();
      layout();
    }
    requestAnimationFrame(tick);
  }

  makeSky();
  window.addEventListener("resize", resize);
  me.querySelector("img").addEventListener("load", layout);
  resize();
  if (!reduceMotion) {
    requestAnimationFrame(tick);
    setInterval(shootingStar, 5200);
  }
})();
