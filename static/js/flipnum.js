/* 翻页数字（split-flap 记分牌效果），零依赖，主题感知 */
(function (global) {
  'use strict';

  function reduceMotion() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function FlipNumber(el, opts) {
    this.el = el;
    opts = opts || {};
    this.stagger = opts.stagger == null ? 60 : opts.stagger; // 每位错峰(ms)
    this.duration = opts.duration == null ? 620 : opts.duration;
    this.el.classList.add('flipnum');
    this.el.textContent = '';
    this.tiles = [];
    this._built = -1;
  }

  FlipNumber.prototype._build = function (str) {
    this.el.innerHTML = '';
    this.tiles = [];
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch >= '0' && ch <= '9') {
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
        this.tiles.push({ digit: true, strip: strip, cur: 0 });
      } else {
        var sep = document.createElement('span');
        sep.className = 'flap-sep';
        sep.textContent = ch;
        this.el.appendChild(sep);
        this.tiles.push({ digit: false });
      }
    }
    this._built = str.length;
  };

  FlipNumber.prototype.set = function (n) {
    var str = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (str.length !== this._built) this._build(str);
    var reduce = reduceMotion();
    var di = 0;
    for (var i = 0; i < this.tiles.length; i++) {
      var t = this.tiles[i];
      if (!t.digit) continue;
      var d = parseInt(str.charAt(i), 10);
      if (reduce) {
        t.strip.style.transition = 'none';
      } else {
        t.strip.style.transitionDuration = this.duration + 'ms';
        t.strip.style.transitionDelay = (this.tiles.length - 1 - i) * this.stagger + 'ms';
      }
      t.strip.style.transform = 'translateY(-' + (d * 10) + '%)';
      t.cur = d;
      di++;
    }
  };

  global.FlipNumber = FlipNumber;
})(window);
