/* 点阵旋转地球 · Enlighten 风格
   依赖 window.LAND_POINTS（land-points.js） */
(function () {
  var canvas = document.getElementById('globe');
  if (!canvas || !window.LAND_POINTS) return;

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, cx = 0, cy = 0, R = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = H / 2;
    R = Math.min(W, H) * 0.42;
  }
  window.addEventListener('resize', resize);
  resize();

  // 经纬度 → 球面单位向量
  var sph = window.LAND_POINTS.map(function (pt) {
    var la = pt[1] * Math.PI / 180;
    var lo = (pt[0] + 180) * Math.PI / 180;
    return {
      x: Math.cos(la) * Math.cos(lo),
      y: Math.sin(la),
      z: Math.cos(la) * Math.sin(lo)
    };
  });

  var tilt = 0.36;
  var ct = Math.cos(tilt), st = Math.sin(tilt);
  var angle = -0.25;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function project(p, ca, sa) {
    var x1 = p.x * ca - p.z * sa;
    var z1 = p.x * sa + p.z * ca;
    var y2 = p.y * ct - z1 * st;
    var z2 = p.y * st + z1 * ct;
    return { x: cx + x1 * R, y: cy - y2 * R, depth: z2 };
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    var ca = Math.cos(angle), sa = Math.sin(angle);

    // 电蓝径向辉光
    var glow = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 1.05);
    glow.addColorStop(0, 'rgba(36,71,255,0.12)');
    glow.addColorStop(0.55, 'rgba(36,71,255,0.05)');
    glow.addColorStop(1, 'rgba(36,71,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < sph.length; i++) {
      var q = project(sph[i], ca, sa);
      if (q.depth <= 0.02) continue;
      var d = q.depth;
      var light = 42 + d * 46;
      ctx.fillStyle = 'hsla(' + (222 + d * 12) + ',100%,' + light + '%,' + (0.30 + d * 0.70) + ')';
      var size = 0.9 + d * 1.5;
      ctx.fillRect(q.x, q.y, size, size);
    }
    ctx.globalCompositeOperation = 'source-over';

    if (!reduce) angle += 0.0016;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 文字模糊揭示
  var revealed = false;

  function bindHero() {
    var blurWord = document.getElementById('blurWord');
    var revealBtn = document.getElementById('revealBtn');
    if (!blurWord || !revealBtn) return;
    var label = revealBtn.querySelector('.label');

    if (revealed) {
      blurWord.classList.add('revealed');
      if (label) label.textContent = revealBtn.getAttribute('data-revealed-text') || '查看我的项目';
    }

    function reveal() {
      if (revealed) {
        window.location.href = revealBtn.getAttribute('data-href') || '/projects/';
        return;
      }
      revealed = true;
      blurWord.classList.add('revealed');
      if (label) label.textContent = revealBtn.getAttribute('data-revealed-text') || '查看我的项目';
    }

    revealBtn.addEventListener('click', reveal);
    blurWord.addEventListener('click', reveal);
  }

  window.__rebindHero = bindHero;
  bindHero();
})();
