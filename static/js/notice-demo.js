(function () {
  var root = document.getElementById('notice-demo');
  if (!root) return;

  var $ = function (id) { return root.querySelector('#' + id); };
  var out = $('nd-output');
  var copyBtn = $('nd-copy');

  function val(id) {
    var el = $(id);
    return el ? el.value.trim() : '';
  }

  function build() {
    var type = val('nd-type');
    var theme = val('nd-theme');
    var date = val('nd-date');
    var week = val('nd-week');
    var time = val('nd-time');
    var place = val('nd-place');
    var who = val('nd-who');
    var content = val('nd-content');
    var join = val('nd-join');
    var carry = val('nd-carry');
    var note = val('nd-note');

    var lines = [];
    var head = '📢 ' + type + '｜' + theme;
    lines.push(head);
    lines.push('');

    var t = [date, week, time].filter(Boolean).join(' ');
    if (t) lines.push('⏰ 时间：' + t);
    if (place) lines.push('📍 地点：' + place);
    if (who) lines.push('👥 对象：' + who);
    if (content) lines.push('📋 内容：' + content);
    if (carry) lines.push('🎒 携带：' + carry);
    if (join) lines.push('🙋 报名 / 请假：' + join);
    if (note) lines.push('👀 注意：' + note);

    lines.push('');
    lines.push(type === '纪律提醒'
      ? '请本班同学自觉遵守，相互监督。'
      : '请' + (who || '各位同学') + '留意时间地点，按时参加。');

    out.value = lines.join('\n');
  }

  root.addEventListener('input', build);
  root.addEventListener('change', build);

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      out.select();
      out.setSelectionRange(0, out.value.length);
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = '已复制 ✓';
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

  var reset = $('nd-reset');
  if (reset) {
    reset.addEventListener('click', function () {
      var inputs = root.querySelectorAll('input, textarea, select');
      inputs.forEach(function (el) {
        if (el.tagName === 'SELECT') el.selectedIndex = 0;
        else el.value = '';
      });
      build();
    });
  }

  build();
})();
