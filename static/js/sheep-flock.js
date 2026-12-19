/* 羊群跑动 + 拖拽模块（迁移自 calltoidea 风格 demo，改造为可挂载、主题感知、生命周期可控） */
(function (global) {
  'use strict';

  var DEFAULTS = {
    frameCount: 8,
    fw: 96,            // 单羊可视宽（缩小以适配页脚条带）
    fh: 68,            // 单羊可视高
    frameInterval: 40,
    groundPad: 10,     // 羊脚距条带底部
    speedBase: 1.6,
    speedRange: 2.4,
    spawnDelayMin: 0.9,
    spawnDelayMax: 1.8,
    maxSheep: 8,
    hitLeft: 20,
    hitRight: 80,
    hitBottom: 60,
    grabOffsetX: 40,
    grabOffsetY: 4,
    colors: { body: '#fdfaf2', line: 'rgba(0,0,0,0)', leg: '#3a3a3a', face: '#3a3a3a', eye: '#ffffff' }
  };

  var LEG_X = [34, 44, 58, 68];
  var LEG_Y1 = 36;
  var LEG_Y2 = 57;
  var RUN_FRAMES = [
    [-28,  22, -18,  30],
    [ -8,  38, -34,  12],
    [ 18,  12,  -8,  36],
    [ 38, -18,  26,  -4],
    [ 12, -34,  38, -18],
    [-18, -12,  12, -34],
    [-34,  22, -24,  20],
    [ -4,  38, -38,  -6]
  ];
  var GRAB_FRAME = [2, -2, 2, -2];

  function svgMarkup(c) {
    var legs = '';
    for (var i = 0; i < LEG_X.length; i++) {
      legs += '<line data-leg="' + i + '" x1="' + LEG_X[i] + '" y1="' + LEG_Y1 +
        '" x2="' + LEG_X[i] + '" y2="' + LEG_Y2 +
        '" stroke="' + c.leg + '" stroke-width="3.2" stroke-linecap="round"/>';
    }
    var sw = c.line && c.line !== 'rgba(0,0,0,0)' ? ' stroke="' + c.line + '" stroke-width="1.4"' : '';
    var body =
      '<g fill="' + c.body + '"' + sw + '>' +
        '<circle cx="40" cy="24" r="13"/>' +
        '<circle cx="54" cy="18" r="12"/>' +
        '<circle cx="67" cy="23" r="11"/>' +
        '<circle cx="34" cy="33" r="11"/>' +
        '<circle cx="48" cy="35" r="13"/>' +
        '<circle cx="63" cy="34" r="11"/>' +
        '<circle cx="77" cy="29" r="8"/>' +
      '</g>' +
      '<ellipse cx="22" cy="31" rx="9" ry="6.5" fill="' + c.face + '"' + sw + ' transform="rotate(-10 22 31)"/>' +
      '<circle cx="16" cy="29" r="1.5" fill="' + c.eye + '"/>' +
      '<ellipse cx="29" cy="25" rx="4" ry="2" fill="' + c.face + '" transform="rotate(-22 29 25)"/>' +
      '<circle cx="82" cy="21" r="3.6" fill="' + c.body + '"' + sw + '/>';
    return '<svg viewBox="0 0 96 68" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g data-body>' + body + '<g data-legs>' + legs + '</g></g></svg>';
  }

  function mount(container, opts) {
    var cfg = {};
    for (var k in DEFAULTS) cfg[k] = DEFAULTS[k];
    for (var o in (opts || {})) {
      if (o === 'colors') { cfg.colors = Object.assign({}, DEFAULTS.colors, opts.colors); }
      else cfg[o] = opts[o];
    }

    var flock = [];
    var running = false;
    var spawnTimer = null;
    var activeSheep = null;
    var loopTimer = null;

    function Sheep() {
      this.el = document.createElement('div');
      this.el.className = 'sheep';
      this.el.style.width = cfg.fw + 'px';
      this.el.style.height = cfg.fh + 'px';
      this.el.innerHTML = svgMarkup(cfg.colors);
      this.legs = this.el.querySelectorAll('[data-leg]');
      this.body = this.el.querySelector('[data-body]');
      this.cur = 0; this.tx = 0; this.ty = 0; this.targetY = 0;
      this.speed = 2; this.show = false; this.pressed = false;
    }

    Sheep.prototype.applyPose = function () {
      var angles = this.pressed ? GRAB_FRAME : RUN_FRAMES[this.cur];
      for (var i = 0; i < this.legs.length; i++) {
        this.legs[i].setAttribute('transform', 'rotate(' + angles[i] + ' ' + LEG_X[i] + ' ' + LEG_Y1 + ')');
      }
      var lift = this.pressed ? -8 : Math.sin(this.cur * Math.PI / 4) * 1.6;
      this.body.setAttribute('transform', 'translate(0 ' + lift + ')');
    };
    Sheep.prototype.setPos = function () {
      this.el.style.transform = 'translate3d(' + this.tx + 'px,' + this.ty + 'px,0)';
    };
    Sheep.prototype.groundY = function () {
      return container.clientHeight - cfg.fh - cfg.groundPad;
    };
    Sheep.prototype.reset = function () {
      this.cur = 0; this.show = true; this.pressed = false;
      this.speed = cfg.speedBase + (Math.random() * cfg.speedRange);
      this.tx = container.clientWidth + 20;
      this.targetY = this.groundY();
      this.ty = this.targetY;
      this.el.style.zIndex = Math.round(this.speed * 10);
      this.applyPose(); this.setPos();
      if (!this.el.parentNode) container.appendChild(this.el);
    };
    Sheep.prototype.hitTest = function (x, y) {
      if (!this.show) return false;
      if (x > this.tx + cfg.hitLeft && x < this.tx + cfg.hitRight && y > this.ty && y < this.ty + cfg.hitBottom) {
        this.pressed = true; this.applyPose(); return true;
      }
      return false;
    };
    Sheep.prototype.drag = function (x, y) {
      if (!this.pressed) return;
      this.tx = x - cfg.grabOffsetX; this.ty = y - cfg.grabOffsetY; this.setPos();
    };
    Sheep.prototype.up = function () {
      if (!this.pressed) return;
      this.pressed = false; this.targetY = this.groundY(); this.applyPose();
    };
    Sheep.prototype.loop = function () {
      if (!this.show) return;
      this.cur = (this.cur + 1) % cfg.frameCount;
      this.applyPose();
      if (this.pressed) return;
      this.tx -= this.speed;
      if (this.tx < -(cfg.fw + 40)) {
        this.show = false;
        if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
        return;
      }
      if (this.ty !== this.targetY) {
        this.ty += 0.32 * (this.targetY - this.ty); this.ty |= 0;
        if (this.ty < this.targetY + 3 && this.ty > this.targetY - 3) this.ty = this.targetY;
      }
      this.setPos();
    };
    Sheep.prototype.resize = function () {
      if (this.pressed) return;
      this.ty = this.targetY = this.groundY(); this.setPos();
    };
    Sheep.prototype.dispose = function () {
      this.show = false; this.pressed = false;
      if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
    };
    Sheep.prototype.recolor = function () {
      this.el.innerHTML = svgMarkup(cfg.colors);
      this.legs = this.el.querySelectorAll('[data-leg]');
      this.body = this.el.querySelector('[data-body]');
      this.applyPose();
    };

    function spawn() {
      var live = 0;
      for (var i = 0; i < flock.length; i++) if (flock[i].show) live++;
      if (live >= cfg.maxSheep) return;
      var free = null;
      for (var j = 0; j < flock.length; j++) if (!flock[j].show) { free = flock[j]; break; }
      if (!free) { free = new Sheep(); flock.push(free); }
      free.reset();
    }
    function scheduleSpawn() {
      spawnTimer = setTimeout(function () {
        if (!running) return;
        spawn(); scheduleSpawn();
      }, (cfg.spawnDelayMin + Math.random() * (cfg.spawnDelayMax - cfg.spawnDelayMin)) * 1000);
    }
    function tick() {
      if (!running) return;
      for (var i = 0; i < flock.length; i++) flock[i].loop();
    }

    function localPoint(e) {
      var rect = container.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function onDown(e) {
      if (!running) return;
      var p = localPoint(e);
      for (var i = flock.length - 1; i >= 0; i--) {
        if (flock[i].hitTest(p.x, p.y)) {
          activeSheep = flock[i];
          container.classList.add('dragging');
          if (container.setPointerCapture) { try { container.setPointerCapture(e.pointerId); } catch (err) {} }
          break;
        }
      }
    }
    function onMove(e) { if (!activeSheep) return; var p = localPoint(e); activeSheep.drag(p.x, p.y); }
    function onUp() {
      if (!activeSheep) return;
      activeSheep.up(); activeSheep = null; container.classList.remove('dragging');
    }
    function onResize() { for (var i = 0; i < flock.length; i++) flock[i].resize(); }

    container.addEventListener('pointerdown', onDown);
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);
    global.addEventListener('resize', onResize);

    var api = {
      start: function () {
        if (running) return;
        running = true;
        onResize(); spawn(); spawn(); spawn();
        scheduleSpawn();
        loopTimer = setInterval(tick, cfg.frameInterval);
      },
      pause: function () { running = false; clearTimeout(spawnTimer); clearInterval(loopTimer); onUp(); },
      resize: onResize,
      recolor: function (newColors) {
        if (newColors) cfg.colors = Object.assign({}, cfg.colors, newColors);
        for (var i = 0; i < flock.length; i++) flock[i].recolor();
      },
      dispose: function () {
        api.pause();
        for (var i = 0; i < flock.length; i++) flock[i].dispose();
        flock = [];
        container.removeEventListener('pointerdown', onDown);
        container.removeEventListener('pointermove', onMove);
        container.removeEventListener('pointerup', onUp);
        container.removeEventListener('pointercancel', onUp);
        global.removeEventListener('resize', onResize);
      }
    };
    return api;
  }

  global.SheepFlock = { mount: mount, defaults: DEFAULTS };
})(window);
