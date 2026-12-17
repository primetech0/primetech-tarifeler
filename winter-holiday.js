(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "winter-snow";
  canvas.setAttribute("aria-hidden", "true");
  const progress = document.createElement("div");
  progress.className = "winter-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.append(canvas, progress);
  const ctx = canvas.getContext("2d");
  const softFlake = document.createElement("canvas");
  softFlake.width = softFlake.height = 32;
  const brush = softFlake.getContext("2d");
  const glow = brush.createRadialGradient(16, 16, 0, 16, 16, 15);
  glow.addColorStop(0, "rgba(236,247,255,.95)");
  glow.addColorStop(.32, "rgba(226,242,255,.7)");
  glow.addColorStop(1, "rgba(220,240,255,0)");
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 32, 32);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0, height = 0, depth = 0, flakes = [], last = 0, frame = 0;
  function resize() {
    width = innerWidth; height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({length: Math.min(220, Math.round(width / 6))}, () => ({
      x: Math.random() * width, y: Math.random() * height,
      z: Math.random(), phase: Math.random() * 6.28
    }));
    updateScroll();
  }
  function updateScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    depth = Math.min(1, Math.max(0, scrollY / max));
    const visibleDepth = Math.min(1, scrollY / Math.max(700, innerHeight * 1.8));
    document.documentElement.style.setProperty("--winter-depth", (.15 + visibleDepth * .85).toFixed(3));
    progress.style.transform = `scaleX(${depth})`;
  }
  function draw(time) {
    if (reduced.matches || document.hidden) { frame = 0; return; }
    const dt = Math.min(2, (time - (last || time)) / 16.7);
    last = time;
    ctx.clearRect(0, 0, width, height);
    const intensity = .15 + Math.min(1, scrollY / Math.max(700, height * 1.8)) * .85;
    const count = Math.floor(flakes.length * (.18 + intensity * .72));
    for (let i = 0; i < count; i++) {
      const f = flakes[i], z = f.z;
      f.y += (0.28 + z * z * (1.4 + intensity * 1.3)) * dt;
      f.x += (Math.sin(time * .0008 + f.phase) * (.18 + z * .55) - .12 * z) * dt;
      if (f.y > height + 12) { f.y = -12; f.x = Math.random() * width; }
      if (f.x < -12) f.x = width + 10;
      if (f.x > width + 12) f.x = -10;
      const radius = .45 + z * z * (1.5 + intensity * 2.4);
      if (z > .5) {
        ctx.globalAlpha = .35 + z * .48;
        ctx.drawImage(softFlake, f.x - radius * 1.7, f.y - radius * 2, radius * 3.4, radius * 4);
        ctx.globalAlpha = 1;
      } else {
        ctx.beginPath();
        ctx.fillStyle = `rgba(225,241,255,${.15 + z * .55})`;
        ctx.ellipse(f.x, f.y, radius, radius * (1 + z * .38), -.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function resume() {
    if (!frame && !reduced.matches && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); }
    if (reduced.matches) ctx.clearRect(0, 0, width, height);
  }
  addEventListener("resize", resize, {passive: true});
  addEventListener("scroll", updateScroll, {passive: true});
  document.addEventListener("visibilitychange", resume);
  reduced.addEventListener("change", resume);
  resize(); resume();

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-winter-product]");
    if (!button || typeof tariffs === "undefined" || typeof openDetail !== "function") return;
    const index = tariffs.findIndex(item => item.title === button.dataset.winterProduct);
    if (index >= 0) openDetail(index);
  });
  const gifts = document.querySelector("#winter-gifts");
  const sidePromos = document.querySelector(".side-promos");
  if (gifts && sidePromos) gifts.after(sidePromos);
  if (!document.querySelector(".winter-hero")) {
    const header = document.querySelector(".topbar");
    if (header) {
      const banner = document.createElement("div");
      banner.className = "winter-subpage";
      const pageName = location.pathname.includes("magazalarimiz") ? "Mağazalarımız" : "Personellerimiz";
      banner.innerHTML = `<span class="winter-kicker">Primetech · Yeni yıl</span><strong>${pageName}</strong>`;
      header.after(banner);
    }
  }
})();
