(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // theme
  $("#theme").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.getAttribute("data-theme") === "dark" ||
      (!root.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // header, progress, parallax
  const head = $("#head"), bar = $("#progress"), root = document.documentElement;
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    head.classList.toggle("scrolled", y > 24);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (!reduced && y < innerHeight * 1.2) root.style.setProperty("--sy", -y + "px");
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (fine && !reduced) {
    addEventListener("mousemove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      root.style.setProperty("--px", nx * -30 + "px");
      root.style.setProperty("--py", ny * -20 + "px");
    });
  }

  // mobile menu
  const burger = $("#burger");
  burger.addEventListener("click", () => {
    const open = head.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => { head.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

  // active nav
  const links = $$("#nav a");
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  // reveal + counters
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); io.unobserve(e.target);
    $$("[data-count]", e.target).forEach(count);
  }), { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => io.observe(el));
  function count(el) {
    const to = +el.dataset.count, plus = "plus" in el.dataset;
    if (reduced) { el.textContent = to + (plus ? "+" : ""); return; }
    const t0 = performance.now(), dur = 1400;
    (function f(t) {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + (p === 1 && plus ? "+" : "");
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  // work accordion
  $$(".work-head").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true";
    $$(".work-head").forEach((x) => x.setAttribute("aria-expanded", "false"));
    b.setAttribute("aria-expanded", String(!open));
  }));
  $(".work-head").setAttribute("aria-expanded", "true");

  // card spotlight
  $$(".card").forEach((c) => c.addEventListener("mousemove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  if (!fine) return;

  // magnetic buttons
  $$(".magnetic").forEach((b) => {
    b.addEventListener("mousemove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener("mouseleave", () => (b.style.transform = ""));
  });

  // cursor ring + firefly trail
  const dot = $("#dot"), cv = $("#sparks"), ctx = cv.getContext("2d");
  let dpr = Math.min(devicePixelRatio || 1, 2), mx = -100, my = -100, rx = -100, ry = -100, lx = null, ly = null;
  const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
  size(); addEventListener("resize", size);
  const parts = [];
  const colors = () => document.documentElement.getAttribute("data-theme") === "dark" ||
    (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches)
    ? ["212,165,116", "156,175,136", "236,231,216"] : ["156,95,54", "67,91,63", "240,178,122"];
  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY; dot.style.opacity = 1;
    if (!reduced && lx !== null) {
      const n = Math.min(3, Math.ceil(Math.hypot(mx - lx, my - ly) / 12)), c = colors();
      for (let i = 0; i < n; i++) parts.push({ x: mx, y: my, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2 - .25,
        life: 1, dec: .012 + Math.random() * .016, r: 1.5 + Math.random() * 2.6, col: c[(Math.random() * c.length) | 0] });
    }
    lx = mx; ly = my;
  });
  addEventListener("mousedown", () => {
    if (reduced) return; const c = colors();
    for (let i = 0; i < 22; i++) { const a = Math.random() * 6.283, s = 1 + Math.random() * 3.5;
      parts.push({ x: mx, y: my, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, dec: .02, r: 2 + Math.random() * 2.4, col: c[(Math.random() * c.length) | 0] }); }
  });
  document.addEventListener("mouseover", (e) => dot.classList.toggle("hot", !!e.target.closest("a,button")));
  (function loop() {
    requestAnimationFrame(loop);
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    dot.style.transform = `translate(${rx}px,${ry}px)`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy *= .97; p.life -= p.dec;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(${p.col},${p.life * .75})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + .3, 0, 6.283); ctx.fill();
    }
    if (parts.length > 350) parts.splice(0, parts.length - 350);
  })();
})();
