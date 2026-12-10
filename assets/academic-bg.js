/* Moving background: a slow "hydrological network".
   Monitoring stations (dots) drift like gauges along a basin and link to
   nearby stations with thin channels; faint contour lines rise and fall
   underneath. Drawn on a fixed canvas behind the page. Static when the
   visitor prefers reduced motion; paused when the tab is hidden. */
(function () {
  var canvas = document.createElement('canvas');
  canvas.className = 'bg-net';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, nodes = [], t = 0, mouse = { x: -9999, y: -9999 };
  var LINK = 140;

  function dark() {
    var th = document.documentElement.getAttribute('data-theme');
    if (th === 'dark') return true;
    if (th === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(110, Math.max(36, W * H / 14000)));
    while (nodes.length < want) nodes.push(make());
    nodes.length = want;
    if (reduce) draw();
  }

  function make() {
    var a = Math.random() * Math.PI * 2, s = 0.08 + Math.random() * 0.22;
    return { x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
             r: 1.2 + Math.random() * 1.8, hub: Math.random() < 0.08 };
  }

  function contours(c) {
    // Three families of gently moving iso-lines, like a terrain model breathing.
    ctx.lineWidth = 1;
    for (var k = 0; k < 3; k++) {
      var cx = W * (0.15 + 0.35 * k) + Math.sin(t * 0.0002 + k) * 40;
      var cy = H * (0.3 + 0.25 * (k % 2)) + Math.cos(t * 0.00025 + k * 2) * 30;
      for (var i = 1; i <= 7; i++) {
        var R = i * 46 + Math.sin(t * 0.0006 + i * 0.7 + k) * 6;
        ctx.beginPath();
        for (var j = 0; j <= 64; j++) {
          var th = j / 64 * Math.PI * 2;
          var wob = 1 + 0.12 * Math.sin(th * 3 + k + t * 0.0003) + 0.06 * Math.sin(th * 5 - t * 0.0002);
          var x = cx + Math.cos(th) * R * wob * 1.25, y = cy + Math.sin(th) * R * wob;
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = c.contour;
        ctx.stroke();
      }
    }
  }

  function draw() {
    var d = dark();
    var c = d
      ? { node: 'rgba(159,182,214,', link: 'rgba(120,160,210,', hub: 'rgba(205,176,122,', contour: 'rgba(159,182,214,0.06)' }
      : { node: 'rgba(31,58,95,',    link: 'rgba(44,110,170,',  hub: 'rgba(156,122,60,',  contour: 'rgba(31,58,95,0.08)' };
    ctx.clearRect(0, 0, W, H);
    contours(c);

    for (var i = 0; i < nodes.length; i++) {
      var p = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) {
        var q = nodes[j], dx = p.x - q.x, dy = p.y - q.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK) {
          ctx.strokeStyle = c.link + (0.3 * (1 - dist / LINK)).toFixed(3) + ')';
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      var mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
      if (md < 180) {
        ctx.strokeStyle = c.hub + (0.35 * (1 - md / 180)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (var n = 0; n < nodes.length; n++) {
      var s = nodes[n];
      ctx.fillStyle = s.hub ? c.hub + '0.75)' : c.node + '0.6)';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.hub ? s.r + 1.4 : s.r, 0, Math.PI * 2); ctx.fill();
      if (s.hub) {
        ctx.strokeStyle = c.hub + '0.25)';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 6 + Math.sin(t * 0.002 + n) * 2, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  function step(now) {
    t = now || 0;
    for (var i = 0; i < nodes.length; i++) {
      var p = nodes[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }
    draw();
    if (!document.hidden) raf = requestAnimationFrame(step);
  }

  var raf = 0;
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(step); }
  });
  new MutationObserver(function () { if (reduce) draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  resize();
  if (!reduce) raf = requestAnimationFrame(step);
})();
