(function () {
  var L = {
    zh: {
      h3: '写通知助手 · 在线试用',
      sub: '填写活动信息，实时生成班级通知格式。留空的行会自动省略——这也是 Skill 的规则之一。',
      fType: '通知类型', fTopic: '主题 / 发布单位', fDate: '日期', fWeek: '星期', fTime: '时段',
      fPlace: '地点', fWho: '参加对象', fCarry: '携带用品（选填）', fContent: '核心内容',
      fJoin: '报名 / 请假方式（选填）', fNote: '注意事项（选填）',
      copy: '复制通知', reset: '清空重填', copied: '已复制 ✓',
      time: '时间', place: '地点', who: '对象', content: '内容', carry: '携带', join: '报名 / 请假', note: '注意',
      tailDiscipline: '请本班同学自觉遵守，相互监督。',
      tailNormal: '请{who}留意时间地点，按时参加。',
      whoDefault: '各位同学'
    },
    en: {
      h3: 'Notice Writer · Live Demo',
      sub: 'Fill in the activity info to preview a class notice in real time. Empty fields are dropped — one of the Skill\'s rules.',
      fType: 'Notice type', fTopic: 'Topic / Issuer', fDate: 'Date', fWeek: 'Weekday', fTime: 'Time',
      fPlace: 'Place', fWho: 'Audience', fCarry: 'What to bring (optional)', fContent: 'Key content',
      fJoin: 'Sign-up / leave request (optional)', fNote: 'Notes (optional)',
      copy: 'Copy notice', reset: 'Clear', copied: 'Copied ✓',
      time: 'Time', place: 'Place', who: 'Audience', content: 'Content', carry: 'Bring', join: 'Sign-up / Leave', note: 'Note',
      tailDiscipline: 'All classmates are expected to follow these rules and remind each other.',
      tailNormal: 'Please check the time and place and attend on time, {who}.',
      whoDefault: 'everyone'
    }
  };

  var TYPE_EN = {
    '活动招募': 'Activity Recruitment',
    '志愿招募': 'Volunteer Recruitment',
    '观众招募': 'Audience Recruitment',
    '纪律提醒': 'Discipline Reminder',
    '资料领取': 'Material Pickup',
    '会议通知': 'Meeting Notice',
    '活动预告': 'Event Preview'
  };

  function rootLang(root) {
    if (root.classList.contains('l-en')) return 'en';
    if (root.classList.contains('l-zh')) return 'zh';
    return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
  }

  function init(root) {
    var $ = function (id) { return root.querySelector('#' + id); };
    var out = $('nd-output');
    if (!out) return;
    var copyBtn = $('nd-copy');
    var resetBtn = $('nd-reset');

    function val(id) {
      var el = $(id);
      return el ? el.value.trim() : '';
    }

    function build() {
      var lg = rootLang(root);
      var t = L[lg];
      var sel = $('nd-type');
      var typeRaw = sel ? sel.value : '';
      var type = (lg === 'en' && TYPE_EN[typeRaw]) ? TYPE_EN[typeRaw] : typeRaw;

      var lines = ['📢 ' + type + ' | ' + val('nd-theme'), ''];

      var when = [val('nd-date'), val('nd-week'), val('nd-time')].filter(Boolean).join(' ');
      if (when) lines.push('⏰ ' + t.time + ': ' + when);
      if (val('nd-place')) lines.push('📍 ' + t.place + ': ' + val('nd-place'));
      if (val('nd-who')) lines.push('👥 ' + t.who + ': ' + val('nd-who'));
      if (val('nd-content')) lines.push('📋 ' + t.content + ': ' + val('nd-content'));
      if (val('nd-carry')) lines.push('🎒 ' + t.carry + ': ' + val('nd-carry'));
      if (val('nd-join')) lines.push('🙋 ' + t.join + ': ' + val('nd-join'));
      if (val('nd-note')) lines.push('👀 ' + t.note + ': ' + val('nd-note'));

      lines.push('');
      if (typeRaw === '纪律提醒' || typeRaw === 'Discipline Reminder') {
        lines.push(t.tailDiscipline);
      } else {
        lines.push(t.tailNormal.replace('{who}', val('nd-who') || t.whoDefault));
      }

      out.value = lines.join('\n');
    }

    function applyLabels() {
      var t = L[rootLang(root)];
      var h = root.querySelector('h3'); if (h) h.textContent = t.h3;
      var sub = root.querySelector('.ndemo-sub'); if (sub) sub.textContent = t.sub;
      var fields = root.querySelectorAll('.ndemo-field label');
      var keys = ['fType', 'fTopic', 'fDate', 'fWeek', 'fTime', 'fPlace', 'fWho', 'fCarry', 'fContent', 'fJoin', 'fNote'];
      fields.forEach(function (el, i) { if (keys[i]) el.textContent = t[keys[i]]; });
      if (copyBtn) copyBtn.textContent = t.copy;
      if (resetBtn) resetBtn.textContent = t.reset;
      build();
    }

    root.addEventListener('input', build);
    root.addEventListener('change', build);

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        out.select();
        out.setSelectionRange(0, out.value.length);
        var done = function () {
          var old = L[rootLang(root)].copy;
          var label = L[rootLang(root)].copied;
          copyBtn.textContent = label;
          setTimeout(function () { copyBtn.textContent = old; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(out.value).then(done, function () {
            document.execCommand('copy');
            done();
          });
        } else {
          document.execCommand('copy');
          done();
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        root.querySelectorAll('input, textarea').forEach(function (el) { el.value = ''; });
        build();
      });
    }

    root.__applyLabels = applyLabels;
    applyLabels();
  }

  function initAll() {
    document.querySelectorAll('.ndemo').forEach(init);
  }

  // site-tools 切换语言时（若 demo 不在 .l-zh/.l-en 容器内）也刷新一遍
  window.__noticeDemoLang = initAll;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
