/* =========================================================
   日记、收藏、来信
   ========================================================= */
(function () {
  // 想收信的邮箱，换成你自己的
  const MY_EMAIL = "your-email@example.com";

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 日记 ---------- */
  const postsEl = document.getElementById("posts");
  const filtersEl = document.getElementById("filters");
  const tags = ["All", ...new Set(POSTS.map((p) => p.tag))];
  let current = "All";

  filtersEl.innerHTML = tags.map((t) => `<button type="button" data-tag="${esc(t)}" class="${t === current ? "on" : ""}">${esc(t)}</button>`).join("");
  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    current = b.dataset.tag;
    filtersEl.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    renderPosts();
  });

  function renderPosts() {
    const list = POSTS.map((p, i) => ({ ...p, i })).filter((p) => current === "All" || p.tag === current);
    postsEl.innerHTML = list
      .map(
        (p) => `
      <button type="button" class="post reveal" data-i="${p.i}">
        <div class="post-cover${p.cover ? " photo" : ""}" style="--bg:${p.color}" data-mark="${esc(p.cover ? "" : p.mark || "")}">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.coverPos || "50% 50%")}">` : ""}</div>
        <div class="post-body">
          <div class="post-meta"><span>${esc(p.date)}</span><span class="chip">${esc(p.tag)}</span></div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.excerpt)}</p>
          <span class="more">Read more →</span>
        </div>
      </button>`
      )
      .join("");
    observeReveals();
  }

  // 正文块：文字 / 照片 / 链接
  const safeUrl = (u) => (/^(https?:|mailto:|assets\/)/.test(u) ? u : "#");
  function renderBlock(b) {
    if (typeof b === "string") return `<p>${esc(b)}</p>`;
    if (b.img)
      return `<figure class="reader-photo"><img src="${esc(safeUrl(b.img))}" alt="${esc(b.alt || "")}" loading="lazy">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
    if (b.list) return `<ul class="reader-list">${b.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    if (b.link)
      return `<p><a class="reader-link${/spotify\.com/.test(b.link) ? " spotify" : /youtube\.com|youtu\.be/.test(b.link) ? " youtube" : ""}" href="${esc(safeUrl(b.link))}" target="_blank" rel="noopener">${esc(b.text || b.link)}</a></p>`;
    return "";
  }

  const reader = document.getElementById("reader");
  let lastFocus = null;
  postsEl.addEventListener("click", (e) => {
    const card = e.target.closest(".post");
    if (!card) return;
    const p = POSTS[+card.dataset.i];
    openReader(`${p.date} · ${p.tag}`, p.title, p.body, card);
  });
  function openReader(meta, title, body, from) {
    document.getElementById("readerMeta").textContent = meta;
    document.getElementById("readerTitle").textContent = title;
    document.getElementById("readerBody").innerHTML = body.map(renderBlock).join("");
    lastFocus = from;
    reader.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("readerClose").focus();
  }
  function closeReader() {
    reader.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus();
  }
  document.getElementById("readerClose").addEventListener("click", closeReader);
  reader.addEventListener("click", (e) => { if (e.target === reader) closeReader(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !reader.hidden) closeReader(); });

  /* ---------- 收藏 ---------- */
  const rots = [-3, 2.5, -1.5, 3, -2.5, 1.5];
  const polEl = document.getElementById("polaroids");
  polEl.innerHTML = TREASURES.map((t, i) => {
    const tag = t.body ? "button" : "figure";
    return `
    <${tag} ${t.body ? `type="button" data-t="${i}" ` : ""}class="polaroid reveal${t.body ? " clickable" : ""}" style="--r:${rots[i % rots.length]}deg;${t.tape ? `--tape:${t.tape}` : ""}">
      <div class="pic" style="--bg:${t.bg}">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.title)}">` : t.img ? `<img src="${esc(t.img)}" alt="${esc(t.title)}" style="object-fit:contain;padding:10px">` : `<span>${esc(t.word || "")}</span>`}</div>
      <h4>${esc(t.title)}</h4>
      <p>${esc(t.note)}</p>
      ${t.body ? `<span class="more">Open →</span>` : ""}
    </${tag}>`;
  }).join("");
  // 收藏卡片：有 body 的点开看详情（和日记共用阅读弹窗）
  polEl.addEventListener("click", (e) => {
    const card = e.target.closest(".polaroid.clickable");
    if (!card) return;
    const t = TREASURES[+card.dataset.t];
    openReader("Collection", t.title, t.body, card);
  });

  /* ---------- 来信 ---------- */
  document.getElementById("letterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const body = document.getElementById("letterBody").value.trim();
    const name = document.getElementById("letterName").value.trim() || "a friend passing by";
    const subject = `A letter from ${name}, a visitor to your moon`;
    window.location.href = `mailto:${MY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + "\n\n—— " + name)}`;
  });

  /* ---------- 滑进来的动画 ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12 }
  );
  function observeReveals() {
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => revealObserver.observe(el));
  }

  renderPosts();
  observeReveals();
})();
