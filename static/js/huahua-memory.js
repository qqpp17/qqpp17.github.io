/* 花花 · 记忆层
 * - 短期：会话历史存 sessionStorage（同一标签页刷新不丢），只喂给本地大模型
 * - 长期：通过 remember/recall 把事实存 localStorage（本机可见、可一键清空，不上传）
 * 纯前端、零依赖。
 */
(function (g) {
  'use strict';
  var SK = 'huahua-history', FK = 'huahua-facts';
  function jget(k, d) { try { var v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function lget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var history = jget(SK, []);
  var facts = lget(FK, []);

  function getHistory() { return history.slice(); }
  function push(role, content) { history.push({ role: role, content: String(content == null ? '' : content) }); if (history.length > 20) history = history.slice(-20); jset(SK, history); }
  function pushTurn(q, a) { if (!q) return; push('user', q); push('assistant', a); }
  function clearHistory() { history = []; jset(SK, history); }

  function remember(note) {
    note = String(note || '').trim().slice(0, 200);
    if (!note) return false;
    if (facts.indexOf(note) === -1) { facts.push(note); if (facts.length > 50) facts = facts.slice(-50); lset(FK, facts); }
    return true;
  }
  function recall(kw) {
    if (!kw) return facts.slice();
    var k = String(kw).toLowerCase();
    return facts.filter(function (f) { return f.toLowerCase().indexOf(k) !== -1; });
  }
  function clearFacts() { facts = []; lset(FK, facts); }

  g.HuahuaMemory = {
    getHistory: getHistory,
    historyLen: function () { return history.length; },
    pushTurn: pushTurn, clearHistory: clearHistory,
    remember: remember, recall: recall,
    facts: function () { return facts.slice(); },
    factsLen: function () { return facts.length; },
    clearFacts: clearFacts
  };
})(window);
