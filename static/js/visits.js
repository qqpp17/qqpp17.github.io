(function () {
  var bar = document.getElementById('visitBar');
  if (!bar) return;

  var NS = bar.getAttribute('data-ns') || 'qqpp17githubio';
  var K_UV = 'site-visitors';
  var K_PV = 'site-pageviews';
  var API = 'https://abacus.jasoncameron.dev';

  function get(key) {
    return fetch(API + '/get/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('bad status'); return r.json(); })
      .then(function (d) { return Number(d.value || 0); });
  }

  function hit(key) {
    return fetch(API + '/hit/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('bad status'); return r.json(); })
      .then(function (d) { return Number(d.value || 0); });
  }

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

  function run(uv, pv) {
    bar.hidden = false;
    var nums = bar.querySelectorAll('.vnum-uv');
    var pvs = bar.querySelectorAll('.vnum-pv');
    var go = function () {
      nums.forEach(function (el) { animate(el, uv, 1500); });
      pvs.forEach(function (el) { animate(el, pv, 1700); });
      bar.classList.add('is-live');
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
    var uv = res[0], pv = res[1];
    if (!uv && !pv) return;
    run(uv || pv, pv || uv);
  }).catch(function () {
    // 统计服务不可用时安静隐藏，不影响页面
    bar.hidden = true;
  });
})();
