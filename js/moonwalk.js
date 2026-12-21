/* =========================================================
   月亮上的夜晚小村庄：首页的小人飞上来 → 穿宇航服在村子里走
   走到小房子（我的小屋 / 图书馆 / 观星台 / 邮局）停下，就打开对应板块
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
  const warp = document.getElementById("mwWarp");
  const backBtn = document.getElementById("mwBack");
  const me = document.getElementById("me");
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const OUT = "#3b2f5e"; // 插画描边色

  // 村子里的四栋房子：at = 在月球一圈上的位置（0~1），w = 相对大小
  const LANDMARKS = [
    { kind: "balloon", house: "cottage", section: "about", title: "About me", at: 0.14, w: 1 },
    { kind: "books", house: "library", section: "diary", title: "Diary", at: 0.38, w: 1 },
    { kind: "jar", house: "observatory", section: "collection", title: "Collection", at: 0.62, w: 1 },
    { kind: "mailbox", house: "post", section: "letters", title: "Letters", at: 0.86, w: 0.96 },
  ];

  let W = 0, H = 0, C = 3400, baseY = 0, K = 0, astroH = 140, pathOff = 14, dpr = 1;
  const state = { x: 0, y: 0, vy: 0, cam: 0, facing: 1, target: null, pending: null, dwell: 0, running: false, open: null, moved: false };
  const keys = new Set();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrapP = (d, P) => (((d % P) + P * 1.5) % P) - P / 2;
  const wrap = (d) => wrapP(d, C);
  const gy = (sx) => baseY + K * (sx - W / 2) ** 2;           // 地面高度（弯弯的地平线）
  const slope = (sx) => (Math.atan(2 * K * (sx - W / 2)) * 180) / Math.PI;
  const mulberry = (a) => () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- 四栋房子（SVG 插画） ---------- */
  const WALLS = { cottage: ["#dfa77d", "#b97a57"], library: ["#d29c77", "#a86f52"], observatory: ["#dcb698", "#ad8566"], post: ["#e2b48d", "#b8825f"] };
  function houseSVG(k) {
    const S = `stroke="${OUT}" stroke-width="3" stroke-linejoin="round"`;
    const defs = `<defs>
      <radialGradient id="glow-${k}"><stop offset="0" stop-color="#ffeaa8" stop-opacity=".9"/><stop offset=".45" stop-color="#ffc56c" stop-opacity=".38"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
      <linearGradient id="pane-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#ffc265"/></linearGradient>
      <linearGradient id="wall-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WALLS[k][0]}"/><stop offset="1" stop-color="${WALLS[k][1]}"/></linearGradient>
      <radialGradient id="pool-${k}"><stop offset="0" stop-color="#ffd58a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
    </defs>`;
    const glow = (x, y, r) => `<circle class="glow" cx="${x}" cy="${y}" r="${r}" fill="url(#glow-${k})"/>`;
    const win = (x, y, w, h, arch) => glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.15) +
      (arch
        ? `<path d="M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z" fill="url(#pane-${k})" ${S} stroke-width="2.5"/>`
        : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#pane-${k})" ${S} stroke-width="2.5"/>`) +
      `<path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.56}H${x + w}" stroke="${OUT}" stroke-width="2"/>`;
    const roundWin = (x, y, r) => glow(x, y, r * 2.4) +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pane-${k})" ${S} stroke-width="2.5"/><path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}" stroke="${OUT}" stroke-width="2"/>`;
    const smoke = (x, y) => `<g class="smoke"><circle cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x}" cy="${y}" r="8"/></g>`;
    const chimney = (x) => `<rect x="${x}" y="46" width="20" height="48" fill="#b07a86" ${S}/><rect x="${x - 5}" y="40" width="30" height="10" rx="3" fill="#8f5d78" ${S}/>`;
    const flowers = (x, y) => `<rect x="${x}" y="${y}" width="40" height="8" rx="2" fill="#8f5d78" ${S} stroke-width="2"/>` +
      ["#ffb3cb", "#ffd95e", "#ff9fbf", "#c9b5ff"].map((c, i) => `<circle cx="${x + 6 + i * 9.5}" cy="${y - 2}" r="4" fill="${c}" stroke="${OUT}" stroke-width="1.5"/>`).join("");
    const step = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="8" rx="3" fill="#b4a8d4" ${S} stroke-width="2"/>`;
    const planks = (x1, x2, ys) => `<path d="${ys.map((y) => `M${x1} ${y}H${x2}`).join("")}" stroke="#93603f" stroke-width="1.6" opacity=".5"/>`;
    const bunting = () => {
      const cols = ["#ffd95e", "#ffb3cb", "#9ee3c8", "#c9b5ff"];
      let s = `<path d="M48 162Q120 188 192 162" stroke="${OUT}" stroke-width="1.5" fill="none"/>`;
      for (let i = 1; i < 10; i++) {
        const t = i / 10, x = (1 - t) ** 2 * 48 + 2 * (1 - t) * t * 120 + t * t * 192, y = (1 - t) ** 2 * 162 + 2 * (1 - t) * t * 188 + t * t * 162;
        s += `<circle class="bulb" cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="3.4" fill="${cols[i % 4]}" stroke="${OUT}" stroke-width="1.2" style="animation-delay:${(i * 0.3).toFixed(1)}s"/>`;
      }
      return s;
    };
    const HOUSES = {
      // 我的小屋：粉屋顶、爱心门
      cottage: ["0 0 240 236", `
        <ellipse cx="120" cy="230" rx="116" ry="10" fill="url(#pool-${k})"/>
        ${smoke(172, 38)}${chimney(162)}
        <rect x="44" y="112" width="152" height="118" fill="url(#wall-${k})" ${S}/>
        ${planks(44, 196, [142, 171, 200])}
        <path d="M28 118 120 36 212 118Z" fill="#f4a3c2" ${S} stroke-width="3.5"/>
        <path d="M54 100H186M76 80H164M98 60H142" stroke="#dc7ea4" stroke-width="2.5" stroke-linecap="round"/>
        ${roundWin(120, 86, 12)}
        ${win(58, 136, 32, 30)}${win(150, 136, 32, 30)}
        ${flowers(54, 168)}${flowers(146, 168)}
        ${glow(120, 200, 40)}
        <path d="M102 230V186Q102 166 120 166Q138 166 138 186V230Z" fill="#8a6bb0" ${S}/>
        <path d="M120 194C110 187 111 178 116 178.5C118.6 179 120 181.5 120 181.5C120 181.5 121.4 179 124 178.5C129 178 130 187 120 194Z" fill="#ffb3cb" stroke="${OUT}" stroke-width="1.5"/>
        <circle cx="131" cy="208" r="2.6" fill="#ffd98a"/>
        ${step(96, 226, 48)}`],
      // 图书馆：带圆顶的小塔
      library: ["0 0 240 300", `
        <ellipse cx="120" cy="294" rx="116" ry="11" fill="url(#pool-${k})"/>
        <path d="M120 32V10" stroke="${OUT}" stroke-width="3"/>
        <path d="M120 0l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z" fill="#ffd95e" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="90" y="76" width="60" height="100" fill="url(#wall-${k})" ${S}/>
        <path d="M84 80Q84 38 120 30Q156 38 156 80Z" fill="#a3a8e6" ${S}/>
        <path d="M120 31V80M103 37Q97 58 99 80M137 37Q143 58 141 80" stroke="#7a7fc8" stroke-width="2" fill="none"/>
        <rect x="82" y="76" width="76" height="9" rx="3" fill="#7a7fc8" ${S} stroke-width="2.5"/>
        ${win(107, 96, 26, 36, true)}
        <rect x="30" y="170" width="180" height="124" fill="url(#wall-${k})" ${S}/>
        ${planks(30, 210, [200, 232, 264])}
        <path d="M16 176 120 124 224 176Z" fill="#6a70b8" ${S} stroke-width="3.5"/>
        <path d="M50 162H190M84 145H156" stroke="#555aa0" stroke-width="2.5" stroke-linecap="round"/>
        ${win(46, 198, 30, 44, true)}${win(164, 198, 30, 44, true)}
        ${glow(120, 250, 52)}
        <path d="M98 294V246Q98 222 120 222Q142 222 142 246V294Z" fill="#6f5196" ${S}/>
        <path d="M120 223V294" stroke="${OUT}" stroke-width="2.5"/>
        <circle cx="114" cy="262" r="2.4" fill="#ffd98a"/><circle cx="126" cy="262" r="2.4" fill="#ffd98a"/>
        ${step(92, 290, 56)}`],
      // 观星台：薰衣草色圆顶 + 粉色望远镜 + 一串小彩灯
      observatory: ["0 0 240 262", `
        <ellipse cx="120" cy="256" rx="116" ry="10" fill="url(#pool-${k})"/>
        <path d="M40 152A80 80 0 0 1 200 152Z" fill="#dccfff" ${S}/>
        <path d="M78 84Q92 116 90 152M162 84Q148 116 150 152" stroke="#b6a6ec" stroke-width="2.5" fill="none"/>
        <path d="M110 73H130L136 152H104Z" fill="#3d3570" ${S} stroke-width="2.5"/>
        <g transform="translate(120 118) rotate(-36)">
          <rect x="-6" y="-9" width="86" height="18" rx="6" fill="#f4a9c6" ${S} stroke-width="2.5"/>
          <rect x="70" y="-13" width="16" height="26" rx="4" fill="#e486ad" ${S} stroke-width="2.5"/>
        </g>
        <circle class="bulb" cx="214" cy="40" r="2.6" fill="#fff6c8"/><circle class="bulb" cx="226" cy="58" r="1.8" fill="#fff6c8" style="animation-delay:.8s"/>
        <rect x="34" y="148" width="172" height="12" rx="4" fill="#b6a6ec" ${S} stroke-width="2.5"/>
        <rect x="48" y="158" width="144" height="98" fill="url(#wall-${k})" ${S}/>
        <path d="M48 190H192M48 222H192M84 158V190M156 158V190M70 190V222M120 190V222M170 190V222M92 222V256M148 222V256" stroke="#93603f" stroke-width="1.4" opacity=".35"/>
        ${roundWin(80, 200, 14)}${roundWin(160, 200, 14)}
        ${bunting()}
        ${glow(120, 236, 44)}
        <path d="M104 256V218Q104 202 120 202Q136 202 136 218V256Z" fill="#7d5ea8" ${S}/>
        <circle cx="130" cy="232" r="2.4" fill="#ffd98a"/>
        ${step(98, 252, 44)}`],
      // 邮局：薄荷绿屋顶 + POST 招牌
      post: ["0 0 240 242", `
        <ellipse cx="120" cy="236" rx="116" ry="10" fill="url(#pool-${k})"/>
        ${smoke(66, 38)}${chimney(56)}
        <rect x="40" y="114" width="160" height="122" fill="url(#wall-${k})" ${S}/>
        ${planks(40, 200, [146, 178, 210])}
        <path d="M24 120 80 58H160L216 120Z" fill="#7dbdb0" ${S} stroke-width="3.5"/>
        <path d="M50 100H190M68 80H172" stroke="#5f9f93" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="78" y="124" width="84" height="26" rx="6" fill="#fff3e3" ${S} stroke-width="2.5"/>
        <rect x="88" y="130" width="20" height="14" rx="2" fill="#ffd2e2" stroke="${OUT}" stroke-width="1.6"/>
        <path d="M88 130l10 8 10-8" fill="none" stroke="${OUT}" stroke-width="1.6"/>
        <text x="136" y="142.5" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="14" letter-spacing="1" fill="#e7709d">POST</text>
        ${win(52, 166, 32, 30)}${win(156, 166, 32, 30)}
        <path d="M48 160H88V167Q83 173 78 167Q73 173 68 167Q63 173 58 167Q53 173 48 167Z" fill="#ffb3cb" ${S} stroke-width="2"/>
        <path d="M152 160H192V167Q187 173 182 167Q177 173 172 167Q167 173 162 167Q157 173 152 167Z" fill="#ffb3cb" ${S} stroke-width="2"/>
        ${glow(120, 208, 40)}
        <path d="M102 236V182Q102 166 120 166Q138 166 138 182V236Z" fill="#8a6bb0" ${S}/>
        ${roundWin(120, 186, 6)}
        <circle cx="131" cy="212" r="2.5" fill="#ffd98a"/>
        ${step(96, 232, 48)}`],
    };
    const [vb, body] = HOUSES[k];
    return `<svg class="house" viewBox="${vb}" aria-hidden="true">${defs}${body}</svg>`;
  }

  /* ---------- 宇航员 ---------- */
  const astro = document.createElement("div");
  astro.className = "mw-astro";
  // 小人用的是 Zoe 自己的插画（assets/img/astro-me.webp），整只一起摇摇摆摆地走
  astro.innerHTML = `<div class="flipper"><div class="body"><img src="assets/img/astro-me.webp" alt="" draggable="false"></div></div>`;
  world.appendChild(astro);

  /* ---------- 地标：小房子 + 首页上的那个小物件 ---------- */
  for (const lm of LANDMARKS) {
    const el = document.createElement("div");
    el.className = "mw-lm " + lm.kind;
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", "Walk to " + lm.title);
    el.innerHTML = houseSVG(lm.house);
    const src = document.querySelector(".orbit." + lm.kind + " svg");
    if (src) {
      const prop = document.createElement("span");
      prop.className = "prop " + lm.kind;
      prop.appendChild(src.cloneNode(true));
      el.appendChild(prop);
    }
    const sign = document.createElement("span");
    sign.className = "mw-sign";
    sign.innerHTML = `${lm.title}<small>${coarse ? "tap to open" : "stop here to open"}</small>`;
    el.appendChild(sign);
    el.addEventListener("click", (e) => { e.stopPropagation(); goTo(lm); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(lm); } });
    world.appendChild(el);
    lm.el = el;
  }

  /* ---------- 观星台旁边：拿魔法棒的我（assets/img/duck-wand.webp） ---------- */
  const jarLm = LANDMARKS.find((lm) => lm.kind === "jar");
  const npc = document.createElement("div");
  npc.className = "mw-npc";
  npc.setAttribute("aria-hidden", "true");
  npc.innerHTML = '<img src="assets/img/duck-wand.webp" alt="" draggable="false">' +
    ["#ffd95e", "#ffb3cb", "#c9b5ff", "#9ee3c8", "#ffd95e", "#ff9fbf"].map((c, i) => `<i style="--c:${c};--d:${i * 0.45}s;--x:${(i % 3) * 10 - 6}px">★</i>`).join("");
  npc.addEventListener("click", (e) => { e.stopPropagation(); goTo(jarLm); });
  world.appendChild(npc);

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

  /* ---------- 村子里固定的东西（随机但每次都一样） ---------- */
  const rnd = mulberry(7);
  const nearLandmark = (u, gap) => LANDMARKS.some((lm) => Math.abs(wrapP(u - lm.at, 1)) < gap);
  const stars = Array.from({ length: 80 }, () => ({ x: rnd(), y: rnd() ** 1.2 * 0.7, r: 0.8 + rnd() * 1.6, tw: rnd() * 6.28 }));
  // 三层山坡：远山（只有零星灯光）→ 后坡（小房子）→ 前坡（大一点的房子和树）
  const FAR = { p: 0.12, top: 0.17, a1: 0.045, a2: 0.02, f1: 240, f2: 95, curve: 0.3 };
  const HILL_A = { p: 0.35, top: 0.095, a1: 0.022, a2: 0.01, f1: 180, f2: 66, curve: 0.55 };
  const HILL_B = { p: 0.62, top: 0.04, a1: 0.014, a2: 0.007, f1: 150, f2: 53, curve: 0.8 };
  const farLights = Array.from({ length: 26 }, () => ({ u: rnd(), d: 0.15 + rnd() * 0.6, tw: rnd() * 6.28 }));
  const layerItems = (n, houseShare) => Array.from({ length: n }, (_, i) => ({
    u: (i + 0.15 + rnd() * 0.7) / n, house: rnd() < houseShare, v: Math.floor(rnd() * 5), tv: Math.floor(rnd() * 2), s: 0.82 + rnd() * 0.32,
  }));
  const itemsA = layerItems(11, 0.5);
  const itemsB = layerItems(17, 0.45);
  const itemsM = [];
  for (let i = 0; i < 20; i++) {
    const u = (i + 0.1 + rnd() * 0.8) / 20;
    if (nearLandmark(u, 0.075)) continue;
    itemsM.push({ u, tv: rnd() < 0.45 ? 2 : Math.floor(rnd() * 2), s: 0.8 + rnd() * 0.35 });
  }
  const lanterns = [];
  for (let i = 0; i < 18; i++) { const u = (i + 0.5) / 18; if (!nearLandmark(u, 0.05)) lanterns.push(u); }
  const craters = Array.from({ length: 26 }, () => ({ u: rnd(), d: 0.15 + rnd() * 0.75, r: 10 + rnd() ** 2 * 36 })).sort((a, b) => a.d - b.d);
  const rocks = Array.from({ length: 16 }, () => ({ u: rnd(), d: 0.1 + rnd() * 0.85, r: 10 + rnd() * 22 })).sort((a, b) => a.d - b.d);
  const tufts = Array.from({ length: 90 }, () => ({ u: rnd(), d: rnd(), s: 0.7 + rnd() * 0.6 }));
  const pebbles = Array.from({ length: 70 }, () => ({ u: rnd(), d: rnd(), r: 1.2 + rnd() * 2 }));
  const flies = Array.from({ length: 44 }, () => ({ u: rnd(), h: 0.1 + rnd() * 0.9, sp: 0.4 + rnd() * 0.8, ph: rnd() * 6.28 }));
  let shoot = null;

  /* ---------- 小图：远处的房子、树、路灯、地球、天空（尺寸变了才重画） ---------- */
  const HAZE = [58, 62, 120];  // 越远越蒙一层夜色
  const tint = (h, t) => {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    return `rgb(${c.map((v, i) => Math.round(v + (HAZE[i] - v) * t)).join(",")})`;
  };
  function sprite(w, h, ax, ay, fn) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    const g = c.getContext("2d");
    g.scale(dpr, dpr);
    g.translate(ax, ay);
    g.lineJoin = "round"; g.lineCap = "round";
    fn(g);
    Object.assign(c, { w, h, ax, ay });
    return c;
  }
  function blit(s, x, y, k = 1) { ctx.drawImage(s, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k); }
  // 外描边：先粗描再填色，重叠的圆之间就不会有线
  function outlineFill(g, fill, lw) { g.lineWidth = lw * 2; g.stroke(); g.fillStyle = fill; g.fill(); }

  const HOUSE_V = [
    { wall: "#d29a72", roof: "#6a70b8", ratio: 1.0, roof_t: "gable", wins: [[0.27, 0.58], [0.73, 0.58]], chim: 0.72 },
    { wall: "#dcac85", roof: "#f0a0c0", ratio: 0.8, roof_t: "gable", wins: [[0.5, 0.76]], door: true },
    { wall: "#c48f70", roof: "#7dbdb0", ratio: 0.72, roof_t: "tall", wins: [[0.3, 0.72], [0.7, 0.72], [0.3, 0.36], [0.7, 0.36]] },
    { wall: "#d6b08f", roof: "#a39ae0", ratio: 1.12, roof_t: "dome", wins: [[0.22, 0.55], [0.78, 0.55]], door: true },
    { wall: "#c99878", roof: "#5d6fa8", ratio: 0.9, roof_t: "gable", wins: [[0.24, 0.6], [0.76, 0.6]], door: true, chim: 0.24 },
  ];
  function houseSprite(h, v, haze) {
    const w = h * v.ratio;
    return sprite(w * 1.9, h * 1.3, w * 0.95, h * 1.24, (g) => {
      const wh = h * (v.roof_t === "tall" ? 0.66 : v.roof_t === "dome" ? 0.58 : 0.56);
      const lw = Math.max(1.2, h * 0.022);
      g.lineWidth = lw; g.strokeStyle = tint(OUT, haze * 0.5);
      const fs = (fill) => { g.fillStyle = fill; g.fill(); g.stroke(); };
      if (v.chim) { g.beginPath(); g.rect(-w / 2 + w * v.chim - w * 0.06, -h * 0.94, w * 0.12, h * 0.4); fs(tint("#b07a86", haze)); }
      g.beginPath(); g.rect(-w / 2, -wh, w, wh); fs(tint(v.wall, haze));
      g.beginPath();
      if (v.roof_t === "dome") { g.ellipse(0, -wh, w * 0.54, h - wh, 0, Math.PI, 0); g.closePath(); }
      else { const o = w * 0.1; g.moveTo(-w / 2 - o, -wh + 1); g.lineTo(0, -h); g.lineTo(w / 2 + o, -wh + 1); g.closePath(); }
      fs(tint(v.roof, haze));
      const ws = Math.max(3, w * 0.16 * (v.ratio < 0.8 ? 1.15 : 1));
      for (const [fx, fy] of v.wins) {
        const cx = -w / 2 + fx * w, cy = -wh * fy;
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, ws * 1.8);
        gr.addColorStop(0, `rgba(255, 222, 145, ${0.7 - haze * 0.3})`); gr.addColorStop(1, "rgba(255, 190, 100, 0)");
        g.fillStyle = gr; g.fillRect(cx - ws * 1.8, cy - ws * 1.8, ws * 3.6, ws * 3.6);
        g.beginPath(); g.rect(cx - ws / 2, cy - ws / 2, ws, ws * 1.05); fs("#ffdc8f");
        g.lineWidth = lw * 0.7;
        g.beginPath(); g.moveTo(cx, cy - ws / 2); g.lineTo(cx, cy + ws * 0.55); g.moveTo(cx - ws / 2, cy + ws * 0.05); g.lineTo(cx + ws / 2, cy + ws * 0.05); g.stroke();
        g.lineWidth = lw;
      }
      if (v.door) {
        const dw = w * 0.17, dh = wh * 0.5;
        g.beginPath(); g.moveTo(-dw / 2, 0); g.lineTo(-dw / 2, -dh + dw / 2); g.arc(0, -dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(dw / 2, 0); g.closePath();
        fs(tint("#8a6bb0", haze));
      }
    });
  }
  function treeSprite(h, type, haze) {
    return sprite(h * 1.3, h * 1.08, h * 0.65, h * 1.04, (g) => {
      const lw = Math.max(1, h * 0.018);
      g.strokeStyle = tint(OUT, haze * 0.5);
      const dark = tint(type === 1 ? "#3a6663" : "#417368", haze), light = tint("#6aa98e", haze);
      if (type !== 2) { g.beginPath(); g.rect(-h * 0.045, -h * (type ? 0.16 : 0.4), h * 0.09, h * (type ? 0.16 : 0.4)); g.lineWidth = lw; g.fillStyle = tint("#6a4f73", haze); g.fill(); g.stroke(); }
      const blobs = type === 0 ? [[0, -0.62, 0.28], [-0.2, -0.5, 0.21], [0.2, -0.52, 0.22], [0.02, -0.8, 0.19]]
        : type === 2 ? [[-0.3, -0.2, 0.2], [0, -0.28, 0.26], [0.3, -0.18, 0.19]] : null;
      g.beginPath();
      if (blobs) for (const [x, y, r] of blobs) { g.moveTo(x * h + r * h, y * h); g.arc(x * h, y * h, r * h, 0, Math.PI * 2); }
      else for (const [t, b, hw] of [[-1.0, -0.56, 0.2], [-0.8, -0.34, 0.28], [-0.6, -0.14, 0.36]]) { g.moveTo(0, t * h); g.lineTo(hw * h, b * h); g.lineTo(-hw * h, b * h); g.closePath(); }
      outlineFill(g, type === 2 ? tint("#4f7f6c", haze) : dark, lw);
      // 被月光照到的左上角
      g.fillStyle = light; g.globalAlpha = 0.75;
      const hi = type === 0 ? [[-0.07, -0.86, 0.09], [-0.22, -0.56, 0.09], [0.05, -0.66, 0.07]]
        : type === 2 ? [[-0.32, -0.27, 0.08], [-0.04, -0.4, 0.1]] : [];
      for (const [x, y, r] of hi) { g.beginPath(); g.arc(x * h, y * h, r * h, 0, Math.PI * 2); g.fill(); }
      if (type === 1) for (const [t, b, hw] of [[-1.0, -0.56, 0.2], [-0.8, -0.34, 0.28], [-0.6, -0.14, 0.36]]) {
        g.beginPath(); g.moveTo(0, t * h + lw); g.lineTo(-hw * h + lw * 1.5, b * h - lw); g.lineTo(-hw * h * 0.45, b * h - lw); g.closePath(); g.fill();
      }
      g.globalAlpha = 1;
      if (type === 2) for (const [x, y, c] of [[-0.3, -0.3, "#ffb3cb"], [0.1, -0.42, "#ffd95e"], [0.28, -0.24, "#ffb3cb"], [-0.05, -0.18, "#c9b5ff"]]) {
        g.fillStyle = tint(c, haze); g.beginPath(); g.arc(x * h, y * h, h * 0.045, 0, Math.PI * 2); g.fill();
      }
    });
  }
  function lanternSprite(h) {
    return sprite(h * 1.5, h * 1.75, h * 0.75, h * 1.72, (g) => {
      const gr = g.createRadialGradient(0, -h * 0.92, 0, 0, -h * 0.92, h * 0.75);
      gr.addColorStop(0, "rgba(255, 230, 160, .8)"); gr.addColorStop(0.25, "rgba(255, 205, 125, .32)"); gr.addColorStop(1, "rgba(255, 190, 110, 0)");
      g.fillStyle = gr; g.fillRect(-h * 0.75, -h * 1.7, h * 1.5, h * 1.5);
      g.strokeStyle = "#4a3d6e"; g.lineWidth = Math.max(2, h * 0.05);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h * 0.8); g.stroke();
      g.strokeStyle = OUT; g.lineWidth = Math.max(1.2, h * 0.025);
      g.beginPath(); g.rect(-h * 0.09, -h * 1.02, h * 0.18, h * 0.22); g.fillStyle = "#ffe7a6"; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-h * 0.14, -h * 1.02); g.lineTo(0, -h * 1.13); g.lineTo(h * 0.14, -h * 1.02); g.closePath(); g.fillStyle = "#4a3d6e"; g.fill(); g.stroke();
    });
  }
  function earthSprite(r) {
    const pad = r * 0.38, S = r * 2 + pad * 2;
    return sprite(S, S, S / 2, S / 2, (g) => {
      let gr = g.createRadialGradient(0, 0, r * 0.9, 0, 0, r + pad);
      gr.addColorStop(0, "rgba(175, 218, 255, .55)"); gr.addColorStop(0.35, "rgba(150, 190, 255, .16)"); gr.addColorStop(1, "rgba(150, 190, 255, 0)");
      g.fillStyle = gr; g.fillRect(-S / 2, -S / 2, S, S);
      g.save(); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip();
      gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
      gr.addColorStop(0, "#e2f4ff"); gr.addColorStop(0.45, "#93c5f2"); gr.addColorStop(0.8, "#5a7ed0"); gr.addColorStop(1, "#3c4d9c");
      g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2);
      const er = mulberry(42);
      for (let k = 0; k < 6; k++) {
        const cx = (er() * 1.5 - 0.75) * r, cy = (er() * 1.5 - 0.75) * r;
        g.fillStyle = k % 2 ? "rgba(140, 205, 178, .6)" : "rgba(170, 220, 186, .55)";
        g.beginPath();
        for (let j = 0; j < 5; j++) {
          const ex = cx + (er() - 0.5) * r * 0.3, ey = cy + (er() - 0.5) * r * 0.26, rx = r * (0.05 + er() * 0.09);
          g.moveTo(ex + rx, ey);
          g.ellipse(ex, ey, rx, r * (0.04 + er() * 0.06), er() * 3, 0, Math.PI * 2);
        }
        g.fill();
      }
      g.strokeStyle = "rgba(255, 255, 255, .42)";
      for (let k = 0; k < 12; k++) {
        g.lineWidth = r * (0.015 + er() * 0.025);
        const a0 = er() * 6;
        g.beginPath(); g.ellipse((er() * 2 - 1) * r, (er() * 2 - 1) * r, r * (0.18 + er() * 0.3), r * (0.05 + er() * 0.07), -0.25 + er() * 0.5, a0, a0 + 1.2 + er() * 2); g.stroke();
      }
      gr = g.createLinearGradient(-r * 0.6, -r * 0.7, r * 0.8, r * 0.8);
      gr.addColorStop(0, "rgba(20, 24, 70, 0)"); gr.addColorStop(0.55, "rgba(20, 24, 70, .1)"); gr.addColorStop(1, "rgba(20, 24, 70, .6)");
      g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
      g.strokeStyle = "rgba(220, 240, 255, .8)"; g.lineWidth = Math.max(1.5, r * 0.014);
      g.beginPath(); g.arc(0, 0, r - 1, 0, Math.PI * 2); g.stroke();
    });
  }
  function skySprite() {
    const h = baseY + 80;
    return sprite(W, h, 0, 0, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "#161b4a"); gr.addColorStop(0.38, "#272e6c"); gr.addColorStop(0.66, "#4a4389"); gr.addColorStop(0.84, "#8b6aaa"); gr.addColorStop(1, "#e2a3c0");
      g.fillStyle = gr; g.fillRect(0, 0, W, h);
      // 银河：一条斜斜的、粉紫蓝的光带
      const sr = mulberry(99);
      const gauss = () => (sr() + sr() + sr() + sr()) / 4 - 0.5;
      const ax = -W * 0.05, ay = baseY * 0.78, bx = W * 0.85, by = -baseY * 0.08;
      const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      const at = (t, off) => [ax + ux * len * t - uy * off, ay + uy * len * t + ux * off];
      for (let i = 0; i < 28; i++) {
        const [x, y] = at(sr(), gauss() * baseY * 0.3), r = baseY * (0.08 + sr() * 0.14);
        const col = ["255, 175, 218", "205, 185, 255", "165, 205, 255"][i % 3];
        const rg = g.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, `rgba(${col}, .13)`); rg.addColorStop(1, `rgba(${col}, 0)`);
        g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.fillStyle = "#fff";
      for (let i = 0; i < 1100; i++) {
        const [x, y] = at(sr(), gauss() * baseY * 0.36), s = 0.6 + sr();
        g.globalAlpha = 0.15 + sr() * 0.5; g.fillRect(x, y, s, s);
      }
      for (let i = 0; i < 320; i++) {
        const s = 0.6 + sr() * 1.1;
        g.globalAlpha = 0.2 + sr() * 0.55; g.fillRect(sr() * W, sr() ** 1.3 * baseY * 0.95, s, s);
      }
      g.globalAlpha = 1;
    });
  }
  const spr = {};
  function buildSprites() {
    const hA = astroH * 0.42, hB = astroH * 0.62;
    spr.houseA = HOUSE_V.map((v) => houseSprite(hA, v, 0.45));
    spr.houseB = HOUSE_V.map((v) => houseSprite(hB, v, 0.2));
    spr.treeA = [0, 1].map((t) => treeSprite(hA * 1.05, t, 0.45));
    spr.treeB = [0, 1].map((t) => treeSprite(hB * 1.1, t, 0.22));
    spr.treeM = [0, 1].map((t) => treeSprite(astroH * 1.05, t, 0.06)).concat(treeSprite(astroH * 0.5, 2, 0));
    spr.lantern = lanternSprite(astroH * 0.62);
    spr.earthR = Math.min(W * 0.4, H * 0.3);
    spr.earth = earthSprite(spr.earthR);
    spr.sky = skySprite();
  }

  /* ---------- 尺寸 ---------- */
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseY = H * (W < 720 ? 0.64 : 0.7);
    K = 0.4 / Math.max(W, 1);
    C = Math.max(3400, W * 2.8);
    astroH = clamp(H * (W < 720 ? 0.2 : 0.25), 120, 210);
    pathOff = clamp(astroH * 0.08, 9, 16);
    root.style.setProperty("--astro-w", astroH * 0.7 + "px");
    const houseW = clamp(astroH * 1.45, 160, 300);
    for (const lm of LANDMARKS) {
      lm.x = lm.at * C;
      lm.el.style.setProperty("--lm-w", houseW * lm.w + "px");
    }
    for (const lm of LANDMARKS) {
      lm.ew = lm.el.offsetWidth; lm.eh = lm.el.offsetHeight;
      // 牌子要高过小人的头，不然站过去会被挡住
      lm.el.style.setProperty("--sign-lift", Math.max(0, astroH * 1.05 - lm.eh) + "px");
    }
    npc.style.width = astroH * 0.95 * (380 / 524) + "px";
    npc.nw = npc.offsetWidth; npc.nh = npc.offsetHeight;
    npc.x = jarLm.x - jarLm.ew * 0.5 - npc.nw * 0.25;
    state.aw = astro.offsetWidth;
    state.ah = astro.offsetHeight;
    buildSprites();
  }

  /* ---------- 画天空和村子 ---------- */
  function drawPlanetDisc(x, y, r, stops, glow, ring) {
    const ringPart = (a0, a1, hi) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.28);
      ctx.strokeStyle = "#7a73b6"; ctx.lineWidth = r * 0.32;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.45, 0, a0, a1); ctx.stroke();
      ctx.strokeStyle = hi; ctx.lineWidth = r * 0.2; ctx.stroke();
      ctx.restore();
    };
    if (ring) ringPart(Math.PI, Math.PI * 2, "#ddd6f7");
    const gl = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.8);
    gl.addColorStop(0, glow); gl.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gl; ctx.fillRect(x - r * 1.8, y - r * 1.8, r * 3.6, r * 3.6);
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5d4c94"; ctx.lineWidth = Math.max(1.5, r * 0.05); ctx.stroke();
    if (ring) ringPart(0, Math.PI, "#ece8fb");
  }

  const ridgeY = (L, sx) => {
    const wx = sx + state.cam * L.p;
    return baseY - H * L.top - H * L.a1 * Math.sin(wx / L.f1) - H * L.a2 * Math.sin(wx / L.f2 + 2) + K * L.curve * (sx - W / 2) ** 2;
  };
  function drawRidge(L, c1, c2, rim) {
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 8; sx += 8) ctx.lineTo(sx, ridgeY(L, sx));
    ctx.lineTo(W, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, baseY - H * (L.top + L.a1 + L.a2), 0, baseY + H * 0.12);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath();
    for (let sx = 0; sx <= W + 8; sx += 8) ctx[sx ? "lineTo" : "moveTo"](sx, ridgeY(L, sx) + 1);
    ctx.strokeStyle = rim; ctx.lineWidth = 1.5; ctx.stroke();
  }
  // 每样东西都按自己那一层的速度跟着镜头走；一圈的长度 P = C × 视差
  function eachOnLayer(list, p, margin, fn) {
    const P = C * p;
    for (const it of list) {
      const base = W / 2 + wrapP(it.u * P - state.cam * p, P);
      for (const sx of [base - P, base, base + P]) if (sx > -margin && sx < W + margin) fn(it, sx);
    }
  }
  function drawLayer(L, items, houses, trees) {
    eachOnLayer(items, L.p, astroH, (it, sx) => {
      const s = it.house ? houses[it.v] : trees[it.tv];
      blit(s, sx, ridgeY(L, sx) + s.ay * 0.05, it.s);
    });
  }
  const pathLine = (dy) => {
    ctx.beginPath();
    for (let sx = -10; sx <= W + 18; sx += 8) ctx[sx > -10 ? "lineTo" : "moveTo"](sx, gy(sx) + dy);
  };
  function pool(x, y, rx, ry, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(255, 206, 130, ${a})`); g.addColorStop(1, "rgba(255, 206, 130, 0)");
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }

  let clock = 0, frameDt = 0;
  function draw() {
    const cam = state.cam;
    const theta = (cam / C) * Math.PI * 2;

    // 天空（渐变 + 银河 + 细碎的星星都已经画在小图里了）
    ctx.drawImage(spr.sky, 0, 0, spr.sky.w, spr.sky.h);
    ctx.fillStyle = "#e2a3c0"; ctx.fillRect(0, spr.sky.h - 1, W, H);

    // 会闪的亮星星
    const span = W + 80;
    ctx.fillStyle = "#fff";
    for (const s of stars) {
      const x = ((((s.x * span - cam * 0.02) % span) + span) % span) - 40;
      const a = 0.35 + 0.55 * Math.sin(clock * 1.4 + s.tw);
      if (a <= 0.05) continue;
      ctx.globalAlpha = a;
      const y = s.y * baseY, r = s.r;
      if (r > 1.9) {
        ctx.beginPath();
        ctx.moveTo(x, y - r * 3); ctx.quadraticCurveTo(x, y, x + r * 3, y); ctx.quadraticCurveTo(x, y, x, y + r * 3);
        ctx.quadraticCurveTo(x, y, x - r * 3, y); ctx.quadraticCurveTo(x, y, x, y - r * 3); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    // 流星
    if (!shoot && Math.random() < frameDt * 0.15) shoot = { x: W * (0.15 + Math.random() * 0.75), y: baseY * (0.04 + Math.random() * 0.3), t: 0 };
    if (shoot) {
      shoot.t += frameDt;
      const k = shoot.t / 0.9, len = Math.min(W, H) * 0.22;
      const hx = shoot.x - len * k * 1.2, hy = shoot.y + len * k * 0.5;
      const g = ctx.createLinearGradient(hx, hy, hx + len * 0.6, hy - len * 0.25);
      g.addColorStop(0, `rgba(255, 255, 255, ${0.9 * (1 - k)})`); g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + len * 0.6, hy - len * 0.25); ctx.stroke();
      if (k >= 1) shoot = null;
    }

    // 天上：大大的地球、粉色带环小星球、一颗小月亮
    const er = spr.earthR;
    blit(spr.earth, W * 0.56 + Math.sin(theta + 0.5) * W * 0.2, baseY - H * 0.05 - er * 0.45 + (1 - Math.cos(theta + 0.5)) * H * 0.03);
    const pr = Math.min(W, H) * 0.035;
    drawPlanetDisc(W * 0.5 + Math.sin(theta * 1.4 + 3.6) * W * 0.42, H * 0.12, pr, [[0, "#fdeaf0"], [0.5, "#ecc6dc"], [1, "#ab9cdb"]], "rgba(240, 200, 255, .35)", true);
    const mx = W * 0.88 + Math.sin(theta * 0.8 + 1) * W * 0.06, my = H * 0.1;
    drawPlanetDisc(mx, my, pr * 0.8, [[0, "#fbf8ff"], [0.6, "#d9d2ee"], [1, "#a69cc9"]], "rgba(230, 225, 255, .45)", false);

    // 远山 + 零星灯光
    drawRidge(FAR, "#5d5c9c", "#42447e", "rgba(205, 195, 255, .22)");
    eachOnLayer(farLights, FAR.p, 10, (l, sx) => {
      const y = ridgeY(FAR, sx) + l.d * H * 0.08;
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(clock * 1.2 + l.tw);
      ctx.fillStyle = "rgba(255, 210, 140, .35)"; ctx.beginPath(); ctx.arc(sx, y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe4a6"; ctx.fillRect(sx - 1, y - 1, 2, 2);
    });
    ctx.globalAlpha = 1;

    // 后坡、前坡，坡上有小房子和树
    drawRidge(HILL_A, "#465488", "#36406f", "rgba(185, 200, 255, .22)");
    drawLayer(HILL_A, itemsA, spr.houseA, spr.treeA);
    drawRidge(HILL_B, "#41657a", "#334a66", "rgba(170, 220, 210, .25)");
    drawLayer(HILL_B, itemsB, spr.houseB, spr.treeB);

    // 脚下的地：上面一点草，下面是淡紫色的月壤
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 8; sx += 8) ctx.lineTo(sx, gy(sx));
    ctx.lineTo(W, H); ctx.closePath();
    let g = ctx.createLinearGradient(0, baseY - 6, 0, H);
    g.addColorStop(0, "#6b9886"); g.addColorStop(0.07, "#7d96a6"); g.addColorStop(0.24, "#9a92c0"); g.addColorStop(0.6, "#7a71ab"); g.addColorStop(1, "#4d4681");
    ctx.fillStyle = g; ctx.fill();

    // 路后面的树和灌木
    eachOnLayer(itemsM, 1, astroH, (it, sx) => blit(spr.treeM[it.tv], sx, gy(sx) + 2, it.s));
    // 路灯
    const lamps = [];
    eachOnLayer(lanterns.map((u) => ({ u })), 1, astroH, (l, sx) => { blit(spr.lantern, sx, gy(sx) + 2); lamps.push(sx); });

    // 小路：她就走在这条奶油色的小路上
    ctx.lineCap = "round";
    pathLine(pathOff); ctx.strokeStyle = "rgba(150, 128, 178, .55)"; ctx.lineWidth = pathOff * 2 + 6; ctx.stroke();
    ctx.strokeStyle = "#e9d3c4"; ctx.lineWidth = pathOff * 2; ctx.stroke();
    pathLine(pathOff * 0.75); ctx.strokeStyle = "rgba(255, 246, 232, .55)"; ctx.lineWidth = pathOff * 0.6; ctx.stroke();
    ctx.fillStyle = "rgba(160, 130, 160, .55)";
    for (const p of pebbles) {
      const sx = W / 2 + wrap(p.u * C - cam);
      if (sx < -5 || sx > W + 5) continue;
      ctx.beginPath(); ctx.ellipse(sx, gy(sx) + pathOff * (0.35 + p.d * 1.3), p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
    // 暖暖的灯光洒在路上
    for (const sx of lamps) pool(sx, gy(sx) + pathOff, astroH * 0.5, pathOff * 1.6, 0.35);
    for (const lm of LANDMARKS) {
      const sx = W / 2 + wrap(lm.x - cam);
      if (sx > -lm.ew && sx < W + lm.ew) pool(sx, gy(sx) + pathOff, lm.ew * 0.6, pathOff * 2, 0.4);
    }

    // 路前面：陨石坑、石头、小草
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 8; sx += 8) ctx.lineTo(sx, gy(sx) + pathOff * 2 + 2);
    ctx.lineTo(W, H); ctx.closePath(); ctx.clip();
    const fy = (sx, d) => { const top = gy(sx) + pathOff * 2 + 8; return top + d * (H - top) * 0.88; };
    for (const c of craters) {
      const sx = W / 2 + wrap(c.u * C - cam);
      if (sx < -100 || sx > W + 100) continue;
      const y = fy(sx, c.d), s = 0.7 + c.d * 0.7, rx = c.r * s, ry = rx * 0.32;
      ctx.fillStyle = `rgba(${118 - c.d * 20}, ${108 - c.d * 18}, ${168 - c.d * 10}, .85)`;
      ctx.beginPath(); ctx.ellipse(sx, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = `rgba(${172 - c.d * 30}, ${162 - c.d * 30}, ${210 - c.d * 20}, .95)`;
      ctx.beginPath(); ctx.ellipse(sx + rx * 0.1, y + ry * 0.3, rx * 0.88, ry * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(59, 47, 94, .45)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(sx, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (const r of rocks) {
      const sx = W / 2 + wrap(r.u * C - cam);
      if (sx < -80 || sx > W + 80) continue;
      const y = fy(sx, r.d), s = 0.7 + r.d * 0.9, rx = r.r * s, ry = rx * 0.72;
      ctx.fillStyle = "rgba(50, 36, 90, .25)";
      ctx.beginPath(); ctx.ellipse(sx + rx * 0.2, y + 2, rx * 1.05, ry * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      g = ctx.createRadialGradient(sx - rx * 0.35, y - ry * 0.9, rx * 0.1, sx, y - ry * 0.4, rx * 1.2);
      g.addColorStop(0, "#d7d0ee"); g.addColorStop(0.6, "#a59cc9"); g.addColorStop(1, "#776ea6");
      ctx.fillStyle = g; ctx.strokeStyle = "rgba(59, 47, 94, .6)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(sx, y - ry * 0.45, rx, ry * 0.75, 0, Math.PI, 0); ctx.quadraticCurveTo(sx + rx, y, sx, y); ctx.quadraticCurveTo(sx - rx, y, sx - rx, y - ry * 0.45);
      ctx.fill(); ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (const t of tufts) {
      const sx = W / 2 + wrap(t.u * C - cam);
      if (sx < -10 || sx > W + 10) continue;
      const y = fy(sx, t.d), s = (6 + t.d * 8) * t.s;
      ctx.strokeStyle = t.d > 0.5 ? "#7fb89c" : "#8dc4a8";
      ctx.beginPath();
      ctx.moveTo(sx - s * 0.5, y - s * 0.9); ctx.lineTo(sx - s * 0.1, y);
      ctx.moveTo(sx, y - s * 1.2); ctx.lineTo(sx, y);
      ctx.moveTo(sx + s * 0.55, y - s * 0.85); ctx.lineTo(sx + s * 0.1, y);
      ctx.stroke();
    }
    ctx.restore();

    // 萤火虫一样的小光点
    for (const f of flies) {
      const sx = W / 2 + wrap(f.u * C - cam * 0.9) + Math.sin(clock * f.sp + f.ph) * 18;
      if (sx < -10 || sx > W + 10) continue;
      const y = gy(sx) - f.h * H * 0.3 + Math.cos(clock * f.sp * 1.3 + f.ph) * 10;
      const a = 0.25 + 0.75 * Math.max(0, Math.sin(clock * 2 * f.sp + f.ph * 3));
      ctx.globalAlpha = a * 0.35; ctx.fillStyle = "#ffe08a";
      ctx.beginPath(); ctx.arc(sx, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a; ctx.fillStyle = "#fff6c8";
      ctx.beginPath(); ctx.arc(sx, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 小人脚下的影子（跳起来时变小变淡）
    const asx = W / 2 + wrap(state.x - cam);
    const shrink = 1 / (1 + state.y / 120);
    ctx.fillStyle = `rgba(80, 55, 110, ${0.3 * shrink})`;
    ctx.beginPath(); ctx.ellipse(asx, gy(asx) + pathOff + 2, astroH * 0.24 * shrink, astroH * 0.045 * shrink, 0, 0, Math.PI * 2); ctx.fill();
  }

  /* ---------- 把东西摆到弯弯的地面上 ---------- */
  function place(el, sx, w, h, lift, tilt, dy = 0) {
    if (sx < -w - 200 || sx > W + w + 200) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "";
    const a = slope(sx) * tilt;
    el.style.transform = `translate(${sx - w / 2}px, ${gy(sx) + dy - h}px) rotate(${a}deg) translateY(${-lift}px)`;
  }
  function layout() {
    for (const lm of LANDMARKS) place(lm.el, W / 2 + wrap(lm.x - state.cam), lm.ew, lm.eh, 0, 0.45, 4);
    place(npc, W / 2 + wrap(npc.x - state.cam), npc.nw, npc.nh, 0, 0.6, pathOff * 0.7);
    const sx = W / 2 + wrap(state.x - state.cam);
    place(astro, sx, state.aw, state.ah, state.y - 3, 1, pathOff + 2);
  }

  /* ---------- 走路 / 跳 ---------- */
  function hop() {
    if (state.y === 0 && !state.open) { state.vy = 380; fadeHint(); }
  }
  function dust() {
    const sx = W / 2 + wrap(state.x - state.cam);
    const y = gy(sx) + pathOff;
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

    // 走到房子跟前停下来，就打开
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

  /* ---------- 打开 / 关闭板块卡片：把藏着的板块搬进卡片里 ---------- */
  // 首页点小物件、村子里走到房子，都用这一个卡片
  let placeholder = null, returnFocus = null;
  function openSection(id, from) {
    const sec = document.getElementById(id);
    if (!sec || !panel.hidden) return false;
    placeholder = document.createComment("card");
    sec.before(placeholder);
    slot.appendChild(sec);
    sec.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
    returnFocus = from || null;
    panel.hidden = false;
    card.scrollTop = 0;
    document.getElementById("mwClose").focus({ preventScroll: true });
    return true;
  }
  function openLm(lm) {
    if (state.open) return;
    lm.cool = true;
    state.dwell = 0;
    keys.clear();
    astro.classList.remove("walking");
    if (openSection(lm.section, lm.el)) state.open = lm;
  }
  function closePanel() {
    if (panel.hidden) return;
    const sec = slot.firstElementChild;
    if (sec && placeholder) placeholder.replaceWith(sec);
    placeholder = null;
    panel.hidden = true;
    state.open = null;
    if (returnFocus) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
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
    frameDt = dt;
    if (!state.open) step(dt);
    draw();
    layout();
    updateEdges();
    requestAnimationFrame(loop);
  }

  // 飞过去时的星光隧道：一圈往外射的光线 + 越来越近的粉色月亮
  if (warp) {
    const cols = ["#ffffff", "#ffd6e7", "#d9ccff", "#bfe0ff"];
    for (let i = 0; i < 64; i++) {
      const s = document.createElement("i");
      s.style.cssText = `--a:${(Math.random() * 360).toFixed(1)}deg;--dl:${(-Math.random() * 0.7).toFixed(2)}s;--c:${cols[i % 4]}`;
      warp.appendChild(s);
    }
  }
  function sparkleTrail() {
    const r = me.getBoundingClientRect();
    const cols = ["#ffd95e", "#ffb3cb", "#c9b5ff", "#fff6c8"];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("span");
      s.className = "fly-spark";
      s.textContent = i % 3 ? "✦" : "★";
      s.style.left = r.left + r.width * (0.15 + Math.random() * 0.7) + "px";
      s.style.top = r.top + r.height * (0.2 + Math.random() * 0.7) + "px";
      s.style.setProperty("--d", (i * 0.045).toFixed(2) + "s");
      s.style.setProperty("--c", cols[i % 4]);
      s.style.setProperty("--x", (Math.random() * 80 - 40).toFixed(0) + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 2200);
    }
  }

  let entering = false;
  function enter() {
    if (state.running || entering) return;
    entering = true;
    me.classList.add("fly");
    if (!reduce) sparkleTrail();
    setTimeout(() => warp.classList.add("on"), reduce ? 0 : 650);
    setTimeout(() => {
      root.hidden = false;
      document.body.classList.add("in-moon");
      resize();
      // 从天上慢慢飘落到小路上
      state.x = 0; state.cam = 0; state.y = reduce ? 0 : astroH * 2.6; state.vy = 0; state.facing = 1;
      state.target = null; state.pending = null; state.moved = false;
      LANDMARKS.forEach((lm) => (lm.cool = false));
      hint.textContent = coarse ? "Tap to walk · tap a house to visit" : "← → to walk · ↑ to hop · or click where you want to go";
      hint.style.opacity = "";
      state.running = true;
      last = performance.now();
      requestAnimationFrame(loop);
      warp.classList.add("out");
      backBtn.focus({ preventScroll: true });
    }, reduce ? 60 : 1750);
    setTimeout(() => { warp.classList.remove("on", "out"); entering = false; }, reduce ? 300 : 3000);
  }

  function exit() {
    if (!state.running) return;
    closePanel();
    flash.classList.add("on");
    setTimeout(() => {
      state.running = false;
      root.hidden = true;
      document.body.classList.remove("in-moon");
      me.classList.remove("fly");
      keys.clear();
      flash.classList.remove("on");
      me.focus({ preventScroll: true });
      window.dispatchEvent(new Event("moon-exit"));
    }, reduce ? 60 : 450);
  }
  backBtn.addEventListener("click", (e) => { e.stopPropagation(); exit(); });
  document.getElementById("mwHop").addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); hop(); });

  /* ---------- 键盘和点击 ---------- */
  const KEYMAP = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
  window.addEventListener("keydown", (e) => {
    const reader = document.getElementById("reader");
    if (reader && !reader.hidden) return;         // 日记阅读弹窗开着时，Esc 只关弹窗
    if (!panel.hidden) {                          // 卡片打开时：Esc 关卡片，方向键用来滚动卡片
      if (e.key === "Escape") { e.preventDefault(); closePanel(); }
      return;
    }
    if (!state.running) return;
    if (e.key === "Escape") { e.preventDefault(); exit(); return; }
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

  document.querySelectorAll(".hero .orbit").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      openSection(a.getAttribute("href").slice(1), a);
    });
  });

  window.MoonWalk = { enter, exit, openSection };
})();
