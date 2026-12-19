(function () {
  var bar = document.getElementById('visitBar');
  if (!bar) return;

  // data-api 可指向自建服务（如 Cloudflare Worker），默认用免密钥的 abacus
  var API = (bar.getAttribute('data-api') || 'https://abacus.jasoncameron.dev').replace(/\/+$/, '');
  var NS = bar.getAttribute('data-ns') || 'qqpp17githubio';
  var K_UV = 'site-visitors';
  var K_PV = 'site-pageviews';

  function request(path) {
    return fetch(API + path, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('bad status ' + r.status); return r.json(); })
      .then(function (d) { return Number(d.value || 0); });
  }

  // 失败自动重试一次（应对偶发网络抖动 / 冷启动）
  function withRetry(path, attempts) {
    attempts = attempts || 2;
    return request(path).catch(function (err) {
      if (attempts <= 1) throw err;
      return new Promise(function (resolve) { setTimeout(resolve, 450); })
        .then(function () { return request(path); });
    });
  }

  function get(key) { return withRetry('/get/' + NS + '/' + key); }
  function hit(key) { return withRetry('/hit/' + NS + '/' + key); }

  // 加载态：先显示脉动的占位符，避免闪 0 或整块突然消失
  bar.hidden = false;
  bar.classList.add('is-loading');
  bar.querySelectorAll('.vnum').forEach(function (el) { el.textContent = '···'; });

  // 每位访客只计一次（本地记住），每次加载都计浏览量
  var seen = false;
  try { seen = !!localStorage.getItem('qpp17-visited'); } catch (e) {}
  var uvPromise = seen ? get(K_UV) : hit(K_UV);
  if (!seen) { try { localStorage.setItem('qpp17-visited', '1'); } catch (e) {} }
  var pvPromise = hit(K_PV);

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function animate(el, target, duration) {
    if (!el) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !duration) { el.textContent = fmt(target); return; }
    var start = null;
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      el.textContent = fmt(target);
      el.classList.add('vnum-done');
    }
    function step(ts) {
      if (finished) return;
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
      else finish();
    }
    requestAnimationFrame(step);
    // 保险：rAF 被节流时也能落定最终值
    setTimeout(finish, duration + 300);
  }

  var sheepApi = null;
  function sheepColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(n, d) { var x = cs.getPropertyValue(n).trim(); return x || d; }
    return {
      body: v('--sheep-body', '#fdfaf2'),
      line: v('--sheep-line', 'rgba(0,0,0,0)'),
      leg: v('--sheep-leg', '#3a3a3a'),
      face: v('--sheep-face', '#3a3a3a'),
      eye: v('--sheep-eye', '#ffffff')
    };
  }
  function initSheep() {
    var band = document.getElementById('visitSheep');
    if (!band || !window.SheepFlock) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sheepApi = window.SheepFlock.mount(band, {
      colors: sheepColors(),
      maxSheep: band.clientWidth > 720 ? 8 : 5
    });
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!sheepApi) return;
          if (en.isIntersecting) sheepApi.start(); else sheepApi.pause();
        });
      }, { threshold: 0.1 });
      vio.observe(band);
    } else {
      sheepApi.start();
    }
    // 主题切换时即时重染羊群配色
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () { if (sheepApi) sheepApi.recolor(sheepColors()); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
  }

  function reveal(uv, pv) {
    bar.classList.remove('is-loading');
    var nums = bar.querySelectorAll('.vnum-uv');
    var pvs = bar.querySelectorAll('.vnum-pv');
    var go = function () {
      nums.forEach(function (el) { animate(el, uv, 1500); });
      pvs.forEach(function (el) { animate(el, pv, 1700); });
      bar.classList.add('is-live');
      initSheep();
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { go(); io.disconnect(); }
        });
      }, { threshold: 0.2 });
      io.observe(bar);
    } else {
      go();
    }
  }

  Promise.all([uvPromise, pvPromise]).then(function (res) {
    var uv = res[0] || 0, pv = res[1] || 0;
    if (!uv && !pv) { bar.hidden = true; return; }
    reveal(uv || pv, pv || uv);
  }).catch(function () {
    // 重试后仍不可用：安静收起，不影响页面
    bar.hidden = true;
  });
})();
