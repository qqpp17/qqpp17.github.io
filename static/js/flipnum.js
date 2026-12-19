/* 翻页数字（split-flap 记分牌），支持从 0 递增翻到目标值，前导零自动隐藏 */
(function (global) {
  'use strict';

  function reduceMotion() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function FlipNumber(el, opts) {
    opts = opts || {};
    this.el = el;
    this.duration = opts.duration == null ? 1500 : opts.duration;
    this.el.classList.add('flipnum');
    this.el.textContent = '';
    this.tiles = [];
    this.len = 0;
    this.raf = 0;
  }

  FlipNumber.prototype._build = function (len) {
    this.el.innerHTML = '';
    this.tiles = [];
    this.len = len;
    for (var i = 0; i < len; i++) {
      var flap = document.createElement('span');
      flap.className = 'flap';
      var strip = document.createElement('span');
      strip.className = 'flap-strip';
      for (var d = 0; d < 10; d++) {
        var cell = document.createElement('span');
        cell.className = 'flap-digit';
        cell.textContent = d;
        strip.appendChild(cell);
      }
      var line = document.createElement('span');
      line.className = 'flap-line';
      flap.appendChild(strip);
      flap.appendChild(line);
      this.el.appendChild(flap);
      this.tiles.push(strip);
    }
  };

  // str 为纯数字串，左补空格到 len 位；空格位隐藏（前导零）
  FlipNumber.prototype._place = function (str) {
    var s = str;
    while (s.length < this.len) s = ' ' + s;
    for (var i = 0; i < this.len; i++) {
      var strip = this.tiles[i];
      var ch = s.charAt(i);
      if (ch === ' ') {
        strip.classList.add('flap-off');
      } else {
        strip.classList.remove('flap-off');
        strip.style.transform = 'translateY(-' + (parseInt(ch, 10) * 10) + '%)';
      }
    }
  };

  FlipNumber.prototype.set = function (target, animate) {
    target = Math.max(0, target | 0);
    var finalStr = String(target);
    this._build(finalStr.length);
    var reduce = reduceMotion();
    if (reduce || animate === false) { this._place(finalStr); return; }

    var self = this, start = null, dur = this.duration;
    global.cancelAnimationFrame(this.raf);
    this._place('0');
    function step(ts) {
      if (start == null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic：先快后慢，像计数器减速归位
      self._place(String(Math.round(target * eased)));
      if (p < 1) self.raf = global.requestAnimationFrame(step);
      else self._place(finalStr);
    }
    this.raf = global.requestAnimationFrame(step);
  };

  global.FlipNumber = FlipNumber;
})(window);
