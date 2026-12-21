/* 花花 · MCP 客户端（可插拔，默认关闭）
 * 纯静态站无法自己拉起本地 MCP server；这里只连接你另外运行的「HTTP/SSE MCP 代理端点」。
 * 约定代理接口（见 deploy/mcp-proxy.js 模板）：
 *   POST {endpoint}  body={action:'list'}                 -> {tools:[{name,description,parameters}]}
 *   POST {endpoint}  body={action:'call',name,args}       -> {result: string}
 * 未配置端点 / 连接失败 → status='off'/'error'，花花自动不带 MCP 工具，不影响其它功能。
 */
(function (g) {
  'use strict';
  var DEF = g.HUAHUA_MCP_CONFIG || {};
  var KE = 'huahua-mcp-endpoint', KO = 'huahua-mcp-on';
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function sj(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var cfg = { endpoint: (ls(KE, DEF.endpoint || '') || '').replace(/\/+$/, ''), enabled: ls(KO, DEF.enabled ? '1' : '0') === '1' };
  var state = { status: 'off', tools: [], error: null };
  var listeners = [];
  function emit() { for (var i = 0; i < listeners.length; i++) { try { listeners[i](snapshot()); } catch (e) {} } }
  function snapshot() { return { enabled: cfg.enabled, status: state.status, count: state.tools.length, error: state.error, endpoint: cfg.endpoint }; }

  function post(body) {
    var ctrl = new AbortController(); var timer = setTimeout(function () { ctrl.abort(); }, 15000);
    return fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal })
      .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function (e) { clearTimeout(timer); throw e; });
  }

  function connect() {
    if (!cfg.enabled || !cfg.endpoint) { state.status = 'off'; state.tools = []; emit(); return Promise.resolve(false); }
    state.status = 'connecting'; emit();
    return post({ action: 'list' })
      .then(function (j) { state.tools = (j && j.tools) || []; state.status = 'connected'; state.error = null; emit(); return true; })
      .catch(function (e) { state.status = 'error'; state.error = String(e && e.message || e); emit(); return false; });
  }
  function callTool(name, args) {
    return post({ action: 'call', name: name, args: args || {} }).then(function (j) { return (j && j.result != null) ? String(j.result) : ''; });
  }
  // 转成 Ollama tools 定义，名字加 mcp__ 前缀避免与内置工具冲突
  function getToolDefs() {
    if (state.status !== 'connected') return [];
    return state.tools.map(function (t) {
      return { type: 'function', function: { name: 'mcp__' + t.name, description: '[MCP] ' + (t.description || t.name), parameters: t.parameters || { type: 'object', properties: {} } } };
    });
  }
  function isMcpTool(name) { return typeof name === 'string' && name.indexOf('mcp__') === 0; }

  function setEndpoint(u) { cfg.endpoint = (u || '').trim().replace(/\/+$/, ''); sj(KE, cfg.endpoint); state.status = 'off'; state.tools = []; emit(); if (cfg.enabled) connect(); }
  function setEnabled(on) { cfg.enabled = !!on; sj(KO, on ? '1' : '0'); emit(); if (on) connect(); else { state.status = 'off'; state.tools = []; emit(); } }
  function subscribe(fn) { listeners.push(fn); }

  g.HuahuaMCP = {
    snapshot: snapshot, status: snapshot,
    isEnabled: function () { return cfg.enabled; }, endpoint: function () { return cfg.endpoint; },
    setEnabled: setEnabled, setEndpoint: setEndpoint,
    connect: connect, callTool: callTool, getToolDefs: getToolDefs, isMcpTool: isMcpTool, subscribe: subscribe
  };
  if (cfg.enabled) connect();
})(window);
