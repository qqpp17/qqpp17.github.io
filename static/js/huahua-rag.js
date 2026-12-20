/* 花花 · 私有文档库语义检索（浏览器端 RAG，transformers.js）
 * - 首次用时才从 CDN 动态加载 transformers.js 与 embedding 模型，之后走浏览器缓存
 * - 文档向量计算一次并缓存进 localStorage（按模型 + 语料签名失效）
 * - 余弦相似度取 topK，低于阈值判为「未命中」
 * - 加载失败（离线/被墙/不支持）时静默降级，站点回退到关键词匹配
 * - 不上传任何用户输入
 */
(function (g) {
  'use strict';

  var CFG = g.HUAHUA_RAG_CONFIG || {};
  var CDN = CFG.cdn || 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
  var MODEL = CFG.model || 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
  var DOCS_URL = CFG.docs || '/data/huahua-docs.json';
  var TOPK = CFG.topK || 3;
  var THRESH = CFG.threshold || 0.30;   // 候选召回下限
  var ACCEPT = CFG.accept || 0.42;      // 判定「命中私有库」的相似度下限

  var status = 'idle'; // idle | loading | ready | error
  var err = null;
  var loading = null;
  var pipe = null;
  var docs = [];
  var vecs = [];

  function dot(a, b) { var s = 0, n = Math.min(a.length, b.length); for (var i = 0; i < n; i++) s += a[i] * b[i]; return s; }

  function toArr(t) {
    if (!t) return [];
    if (t.data) return Array.from(t.data);
    if (typeof t === 'number') return [t];
    return Array.from(t);
  }

  async function embedOne(text) {
    var r = await pipe(String(text || ''), { pooling: 'mean', normalize: true });
    return toArr(r);
  }

  async function embedBatch(texts) {
    var out = [];
    for (var i = 0; i < texts.length; i++) out.push(await embedOne(texts[i]));
    return out;
  }

  function cacheKey() { return 'qpp17-huahua-rag::' + MODEL; }
  function signature() { return docs.map(function (d) { return d.id + ':' + d.content + ':' + d.title; }).join('|'); }

  async function embedDocs() {
    try {
      var raw = localStorage.getItem(cacheKey());
      if (raw) {
        var c = JSON.parse(raw);
        if (c && c.sig === signature() && c.vecs && c.vecs.length === docs.length) return c.vecs;
      }
    } catch (e) {}
    var texts = docs.map(function (d) { return d.title + '。' + d.content + '。' + (d.a_zh || '').slice(0, 80); });
    var v = await embedBatch(texts);
    try { localStorage.setItem(cacheKey(), JSON.stringify({ sig: signature(), vecs: v })); } catch (e) {}
    return v;
  }

  function emit(detail) { try { g.dispatchEvent(new CustomEvent('huahua:rag', { detail: detail })); } catch (e) {} }

  async function load() {
    if (status === 'ready') return true;
    if (loading) return loading;
    loading = (async function () {
      try {
        status = 'loading'; emit({ status: 'loading' });
        var mod = await import(CDN);
        var pipeline = mod.pipeline, env = mod.env;
        if (env) { env.allowLocalModels = false; env.useBrowserCache = true; }
        pipe = await pipeline('feature-extraction', MODEL, {
          quantized: true,
          progress_callback: function (p) { emit({ status: 'loading', progress: p }); }
        });
        var r = await fetch(DOCS_URL);
        docs = await r.json();
        vecs = await embedDocs();
        status = 'ready'; err = null; emit({ status: 'ready', docs: docs.length });
        return true;
      } catch (e) {
        status = 'error'; err = e; emit({ status: 'error', error: String(e) });
        try { console.warn('[huahua-rag] 语义模型不可用，回退关键词匹配：', e); } catch (_) {}
        return false;
      }
    })();
    return loading;
  }

  // 返回按相似度降序的候选 [{doc, score, accept}]
  async function retrieve(query) {
    if (status !== 'ready') { var ok = await load(); if (!ok) return []; }
    var qv = await embedOne(query);
    var scored = [];
    for (var i = 0; i < docs.length; i++) scored.push({ doc: docs[i], score: dot(qv, vecs[i]) });
    scored.sort(function (a, b) { return b.score - a.score; });
    var top = scored.slice(0, TOPK);
    return top.map(function (x) { return { doc: x.doc, score: x.score, accept: x.score >= ACCEPT }; })
              .filter(function (x) { return x.score >= THRESH; });
  }

  g.HuahuaRAG = {
    load: load,
    retrieve: retrieve,
    status: function () { return { status: status, err: err, model: MODEL, docs: docs.length }; },
    ACCEPT: ACCEPT, THRESH: THRESH
  };
})(window);
