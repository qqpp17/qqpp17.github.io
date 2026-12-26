/* =========================================================
   小花驾驶乐园 · 账号与积分层（演示级，数据存 localStorage）
   角色：用户（签到/问答/驾驶积分）· 管理员（后台数据+日志）
   ========================================================= */
(function () {
  "use strict";

  /* 授权锁：main.js 检测到该标记将忽略“任意键开始” */
  window.__folioLocked = true;

  var DB_U = "folio3d_" + "users" + "_v1";
  var DB_L = "folio3d_" + "logs" + "_v1";
  var DB_S = "folio3d_" + "sessi" + "on_v1";
  var ENTRY_COST = 10;

  /* ---------- 存储 ---------- */
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }
  function users() { return load(DB_U, {}); }
  function log(event, detail) {
    var logs = load(DB_L, []);
    logs.unshift({ ts: new Date().toLocaleString("zh-CN", { hour12: false }), user: session() || "guest", event: event, detail: detail || "" });
    if (logs.length > 300) logs.length = 300;
    save(DB_L, logs);
  }
  function session() { return load(DB_S, null); }
  function currentUser() { var u = users(); return u[session()] || null; }
  function updateUser(patch) {
    var all = users(); var name = session(); if (!name || !all[name]) return;
    Object.assign(all[name], patch); save(DB_U, all);
  }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  /* 种子管理员 */
  (function seedAdmin() {
    var all = users();
    if (!all.admin) {
      all.admin = { pass: "admin123", admin: true, points: 0, checkinDate: "", runs: 0, bestPoints: 0, createdAt: new Date().toLocaleString("zh-CN", { hour12: false }) };
      save(DB_U, all);
    }
  })();

  /* ---------- 样式 ---------- */
  var css = document.createElement("style");
  css.textContent = [
    ".fx-overlay{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;",
    "background:radial-gradient(1200px 700px at 70% -10%,#ffe3d3 0%,transparent 60%),linear-gradient(160deg,#fdf6f0 0%,#eef3fb 100%);font-family:inherit}",
    ".fx-card{background:#fff;border:1px solid #e6e9f0;border-radius:16px;box-shadow:0 24px 70px -20px rgba(20,30,60,.25);padding:26px 28px;width:min(420px,92vw);max-height:86vh;overflow:auto;box-sizing:border-box}",
    ".fx-kicker{font-size:11px;font-weight:800;letter-spacing:.24em;color:#ff6b3d}",
    ".fx-title{margin:8px 0 4px;font-size:24px;font-weight:900;color:#232a34}",
    ".fx-sub{margin:0 0 18px;font-size:13px;color:#667184}",
    ".fx-input{display:block;width:100%;box-sizing:border-box;margin-bottom:10px;padding:10px 12px;border:1px solid #dfe3ec;border-radius:10px;font-size:14px;background:#f8f9fb;color:#232a34}",
    ".fx-input:focus{outline:2px solid rgba(255,107,61,.35);border-color:#ff6b3d;background:#fff}",
    ".fx-btn{display:inline-block;border:0;border-radius:10px;padding:10px 16px;font-size:14px;font-weight:700;cursor:pointer;background:#ff6b3d;color:#fff;margin:4px 6px 0 0;transition:transform .12s ease,filter .12s ease}",
    ".fx-btn:hover{filter:brightness(1.06)}.fx-btn:active{transform:scale(.96)}",
    ".fx-btn.ghost{background:#f1f3f8;color:#4d5462}",
    ".fx-btn:disabled{opacity:.45;cursor:not-allowed}",
    ".fx-row{display:flex;justify-content:space-between;font-size:14px;color:#4d5462;padding:7px 0;border-bottom:1px dashed #e6e9f0}",
    ".fx-row b{color:#232a34}",
    ".fx-points{font-size:30px;font-weight:900;color:#ff6b3d}",
    ".fx-note{margin-top:14px;font-size:11px;color:#9aa3b2;line-height:1.6}",
    ".fx-opt{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border:1px solid #dfe3ec;border-radius:10px;background:#f8f9fb;font-size:13.5px;cursor:pointer;color:#232a34}",
    ".fx-opt:hover{border-color:#ff6b3d;background:#fff5f0}",
    ".fx-opt.right{border-color:#22c55e;background:#f0fdf4}.fx-opt.wrong{border-color:#ef4444;background:#fef2f2}",
    ".fx-quiz-q{font-size:15px;font-weight:700;color:#232a34;margin:14px 0 4px;line-height:1.5}",
    ".fx-table{width:100%;border-collapse:collapse;font-size:12px}",
    ".fx-table th,.fx-table td{border:1px solid #e6e9f0;padding:5px 7px;text-align:left;color:#4d5462}",
    ".fx-table th{background:#f8f9fb;color:#232a34}",
    ".fx-logs{max-height:220px;overflow:auto;font-size:11px;line-height:1.7;color:#667184}",
    "#hud-points{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:90;display:none;background:rgba(255,255,255,.9);border:1px solid #e6e9f0;border-radius:999px;padding:6px 16px;font-size:13px;font-weight:700;color:#232a34;box-shadow:0 8px 24px -12px rgba(20,30,60,.3)}",
    "#hud-points b{color:#ff6b3d}",
    ".fx-badge{display:inline-block;font-size:11px;font-weight:700;color:#2457f5;background:#eef3ff;border-radius:999px;padding:2px 9px;margin-left:6px}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- 题库（关于潘华珍的作品集） ---------- */
  var QUIZ = [
    { q: "小花健康智能体的决策链一共有几个阶段？", opts: ["4 个", "6 个", "8 个", "10 个"], a: 1 },
    { q: "这个 3D 驾驶作品集是用什么技术实现的？", opts: ["Unity 导出", "React + Three Fiber", "原生 HTML + Three.js", "Cocos 引擎"], a: 2 },
    { q: "潘华珍的专业方向是？", opts: ["网络工程 · AI 应用开发", "临床医学", "数字媒体艺术", "信息安全"], a: 0 },
    { q: "恶意流量识别系统能识别以下哪种攻击？", opts: ["SQL 注入", "SYN Flood", "钓鱼邮件", "暴力破解 WiFi"], a: 1 },
    { q: "颐康项目里「小花」的答复是通过什么方式逐阶段推送到前端的？", opts: ["轮询接口", "SSE 流式推送", "WebSocket 广播", "短信"], a: 1 }
  ];

  /* ---------- DOM 工具 ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function overlay(inner) {
    var ov = el("div", "fx-overlay"); ov.appendChild(inner); document.body.appendChild(ov); return ov;
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- HUD 积分条 ---------- */
  var hud = el("div"); hud.id = "hud-points"; document.body.appendChild(hud);
  function refreshHud() {
    var u = currentUser();
    if (!u) { hud.style.display = "none"; return; }
    hud.style.display = "block";
    hud.innerHTML = "👤 " + esc(u.admin ? "管理员" : session()) + " · 积分 <b>" + u.points + "</b>";
  }

  /* ---------- 登录 / 注册 ---------- */
  function showAuth(msg) {
    var card = el("div", "fx-card");
    card.innerHTML = '<div class="fx-kicker">PORTFOLIO · 2026 · 小花驾驶乐园</div>' +
      '<h2 class="fx-title">潘华珍的世界</h2>' +
      '<p class="fx-sub">登录后签到、答问答赚积分，积分可进入 3D 驾驶世界' + (msg ? '　<b style="color:#b91c1c">' + esc(msg) + "</b>" : "") + "</p>" +
      '<input class="fx-input" id="fx-user" placeholder="用户名（管理员请输入 admin）" maxlength="16">' +
      '<input class="fx-input" id="fx-pass" type="password" placeholder="密码" maxlength="24">' +
      '<div><button class="fx-btn" id="fx-login">登 录</button><button class="fx-btn ghost" id="fx-reg">注 册</button></div>' +
      '<p class="fx-note">演示系统：数据仅保存在本机浏览器 localStorage，无真实后端。管理员体验账号 admin / admin123。</p>';
    var ov = overlay(card);
    function done() { ov.remove(); showLobby(); }
    card.querySelector("#fx-login").onclick = function () {
      var name = card.querySelector("#fx-user").value.trim();
      var pass = card.querySelector("#fx-pass").value;
      var all = users();
      if (!name || !pass) { showAuthError(card, "请填写用户名和密码"); return; }
      if (!all[name] || all[name].pass !== pass) { showAuthError(card, "用户名或密码错误"); return; }
      save(DB_S, name); log("login", "登录成功"); refreshHud(); done();
    };
    card.querySelector("#fx-reg").onclick = function () {
      var name = card.querySelector("#fx-user").value.trim();
      var pass = card.querySelector("#fx-pass").value;
      if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]{2,16}$/.test(name)) { showAuthError(card, "用户名 2-16 位字母/数字/下划线/中文"); return; }
      if (pass.length < 4) { showAuthError(card, "密码至少 4 位"); return; }
      var all = users();
      if (all[name]) { showAuthError(card, "用户名已存在，请直接登录"); return; }
      all[name] = { pass: pass, admin: false, points: 30, checkinDate: "", runs: 0, bestPoints: 0, createdAt: new Date().toLocaleString("zh-CN", { hour12: false }) };
      save(DB_U, all); save(DB_S, name);
      log("register", "新用户注册，赠送 30 积分"); refreshHud(); done();
    };
  }
  function showAuthError(card, msg) {
    var tip = card.querySelector(".fx-sub");
    tip.innerHTML = '<b style="color:#b91c1c">' + esc(msg) + "</b>";
  }

  /* ---------- 大厅 ---------- */
  function showLobby() {
    var u = currentUser(); if (!u) { showAuth(); return; }
    var card = el("div", "fx-card");
    var checked = u.checkinDate === today();
    card.innerHTML = '<div class="fx-kicker">PORTFOLIO · 2026</div>' +
      '<h2 class="fx-title">你好，' + esc(session()) + (u.admin ? '<span class="fx-badge">管理员</span>' : "") + "</h2>" +
      '<p class="fx-sub">当前积分 <span class="fx-points">' + u.points + "</span></p>" +
      '<div class="fx-row"><span>今日签到' + (checked ? "（已完成）" : "") + "</span><button class=\"fx-btn\" id=\"fx-checkin\"" + (checked ? " disabled" : "") + ">" + (checked ? "已签到" : "签到 +10") + "</button></div>" +
      '<div class="fx-row"><span>知识问答（每题 +5）</span><button class="fx-btn" id="fx-quiz">去答题</button></div>' +
      '<div class="fx-row"><span>进入 3D 驾驶世界（门票 ' + ENTRY_COST + " 积分）</span><button class=\"fx-btn\" id=\"fx-play\"" + (u.points < ENTRY_COST ? " disabled" : "") + ">开 玩</button></div>" +
      (u.admin ? '<div class="fx-row"><span>后台数据 · 用户与日志</span><button class="fx-btn ghost" id="fx-admin">管理后台</button></div>' : "") +
      '<div class="fx-row"><span>历史最佳单局</span><b>' + (u.bestPoints || 0) + " 分 · 共 " + (u.runs || 0) + " 局</b></div>" +
      '<p class="fx-note">玩法：越野 8 秒或冲到世界边界即本局结束；单局按里程/拱门/展板/路障折算积分返还。</p>' +
      '<button class="fx-btn ghost" id="fx-logout" style="margin-top:10px">退出登录</button>';
    var ov = overlay(card);
    card.querySelector("#fx-checkin").onclick = function () {
      var cu = currentUser(); if (!cu || cu.checkinDate === today()) return;
      cu = Object.assign({}, cu, { points: cu.points + 10, checkinDate: today() });
      updateUser({ points: cu.points, checkinDate: cu.checkinDate });
      log("checkin", "签到 +10，余额 " + cu.points);
      ov.remove(); refreshHud(); showLobby();
    };
    card.querySelector("#fx-quiz").onclick = function () { ov.remove(); showQuiz(); };
    card.querySelector("#fx-play").onclick = function () {
      var cu = currentUser(); if (!cu || cu.points < ENTRY_COST) return;
      updateUser({ points: cu.points - ENTRY_COST, runs: (cu.runs || 0) + 1 });
      log("start-run", "进入驾驶，扣 " + ENTRY_COST + " 积分，余额 " + (cu.points - ENTRY_COST));
      refreshHud();
      ov.remove();
      window.__folioLocked = false;
      if (window.__folio && window.__folio.startRun) window.__folio.startRun();
    };
    if (u.admin) card.querySelector("#fx-admin").onclick = function () { ov.remove(); showAdmin(); };
    card.querySelector("#fx-logout").onclick = function () {
      log("logout", "退出登录"); try { localStorage.removeItem(DB_S); } catch (e) {}
      ov.remove(); showAuth();
    };
  }

  /* ---------- 知识问答 ---------- */
  function showQuiz() {
    var card = el("div", "fx-card");
    var idx = 0, right = 0;
    function render() {
      if (idx >= QUIZ.length) {
        var gain = right * 5;
        updateUser({ points: (currentUser().points || 0) + gain });
        log("quiz", "答对 " + right + "/" + QUIZ.length + "，+" + gain);
        card.innerHTML = '<div class="fx-kicker">知识问答 · 结果</div><h2 class="fx-title">答对 ' + right + " / " + QUIZ.length + '</h2><p class="fx-sub">获得积分 <span class="fx-points">+' + gain + "</span></p>" +
          '<button class="fx-btn" id="fx-back">返回大厅</button>';
        card.querySelector("#fx-back").onclick = function () { card.parentElement.remove(); refreshHud(); showLobby(); };
        return;
      }
      var q = QUIZ[idx];
      card.innerHTML = '<div class="fx-kicker">知识问答 · 第 ' + (idx + 1) + " / " + QUIZ.length + ' 题（答对 +5）</h2><h2 class="fx-quiz-q">' + esc(q.q) + "</h2>";
      q.opts.forEach(function (opt, i) {
        var b = el("button", "fx-opt", esc(opt));
        b.onclick = function () {
          if (i === q.a) { right++; b.classList.add("right"); }
          else { b.classList.add("wrong"); card.querySelectorAll(".fx-opt")[q.a].classList.add("right"); }
          card.querySelectorAll(".fx-opt").forEach(function (x) { x.disabled = true; });
          setTimeout(function () { idx++; render(); }, 700);
        };
        card.appendChild(b);
      });
    }
    overlay(card); render();
  }

  /* ---------- 管理后台 ---------- */
  function showAdmin() {
    var card = el("div", "fx-card");
    card.style.width = "min(720px,94vw)";
    var all = users(); var logs = load(DB_L, []);
    var rows = Object.keys(all).map(function (name) {
      var u = all[name];
      return "<tr><td>" + esc(name) + (u.admin ? " ★" : "") + "</td><td>" + u.points + "</td><td>" + (u.checkinDate === today() ? "✓" : "—") + "</td><td>" + (u.runs || 0) + "</td><td>" + (u.bestPoints || 0) + "</td><td>" + esc(u.createdAt || "") + "</td></tr>";
    }).join("");
    var logRows = logs.map(function (l) { return "<div>[" + l.ts + "] <b>" + esc(l.user) + "</b> " + esc(l.event) + (l.detail ? " · " + esc(l.detail) : "") + "</div>"; }).join("");
    card.innerHTML = '<div class="fx-kicker">ADMIN CONSOLE · 管理员后台</div><h2 class="fx-title">用户数据与行为日志</h2>' +
      '<table class="fx-table"><tr><th>用户</th><th>积分</th><th>今日签到</th><th>局数</th><th>最佳</th><th>注册时间</th></tr>' + rows + "</table>" +
      '<h2 class="fx-quiz-q">最近日志（' + logs.length + " 条）</h2><div class=\"fx-logs\">" + (logRows || "<div>暂无日志</div>") + "</div>" +
      '<div style="margin-top:14px"><button class="fx-btn" id="fx-close">返回大厅</button><button class="fx-btn ghost" id="fx-clear">清空日志</button></div>';
    overlay(card);
    card.querySelector("#fx-close").onclick = function () { card.parentElement.remove(); showLobby(); };
    card.querySelector("#fx-clear").onclick = function () { save(DB_L, []); log("admin", "清空日志"); card.parentElement.remove(); showAdmin(); };
  }

  /* ---------- 局结束弹窗 ---------- */
  window.addEventListener("folio:gameover", function (ev) {
    window.__folioLocked = true;
    var s = ev.detail;
    var u = currentUser();
    if (u) {
      updateUser({ points: u.points + s.points, bestPoints: Math.max(u.bestPoints || 0, s.points) });
      log("gameover", s.reason + " · +" + s.points + " 分（里程" + s.distance + "m/拱门" + s.arches + "/展板" + s.boards + "/路障" + s.knocked + "）");
    }
    var card = el("div", "fx-card");
    card.innerHTML = '<div class="fx-kicker">RUN FINISHED</div><h2 class="fx-title">本局结束 · ' + esc(s.reason) + "</h2>" +
      '<div class="fx-row"><span>行驶里程</span><b>' + s.distance + " m</b></div>" +
      '<div class="fx-row"><span>穿过拱门 / 查看展板 / 撞倒路障</span><b>' + s.arches + " / " + s.boards + " / " + s.knocked + "</b></div>" +
      '<div class="fx-row"><span>本局获得积分</span><b style="color:#ff6b3d">+' + s.points + "</b></div>" +
      '<div class="fx-row"><span>当前余额</span><b>' + (currentUser() ? currentUser().points : 0) + "</b></div>" +
      '<button class="fx-btn" id="fx-again">再来一局（-' + ENTRY_COST + "）</button><button class=\"fx-btn ghost\" id=\"fx-lobby\">回到大厅</button>";
    overlay(card);
    var again = card.querySelector("#fx-again");
    var cu = currentUser();
    if (!cu || cu.points < ENTRY_COST) again.disabled = true;
    again.onclick = function () {
      updateUser({ points: cu.points - ENTRY_COST, runs: (cu.runs || 0) + 1 });
      log("start-run", "再来一局，扣 " + ENTRY_COST);
      refreshHud(); card.parentElement.remove();
      window.__folioLocked = false;
      if (window.__folio && window.__folio.startRun) window.__folio.startRun();
    };
    card.querySelector("#fx-lobby").onclick = function () { location.reload(); };
    refreshHud();
  });

  /* ---------- 启动 ---------- */
  refreshHud();
  if (session() && currentUser()) showLobby(); else showAuth();
})();
