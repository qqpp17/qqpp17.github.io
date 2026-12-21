/* 花花 · 私有文档库语义检索（浏览器端 RAG，transformers.js）
 * 抗幻觉设计：
 *  - 长文检索：把每篇文档切成句子级 chunk 做「小块检索、整篇返回」，命中 chunk 只用于定位，答案取父文档原文，绝不拼接生成
 *  - 混合打分：向量余弦 + 词法覆盖（CJK 二元组 + 拉丁词），减少专有名词/数字漏配
 *  - 置信度：final = w*vec + (1-w)*lex；并算 top1-top2 的 margin；只有高置信且明显领先才判「命中」，否则交给上层澄清/兜底
 *  - 只读原文：对外只返回文档里的 verbatim 文本，不生成新事实
 */
(function (g) {
  'use strict';

  var CFG = g.HUAHUA_RAG_CONFIG || {};
  var CDN = CFG.cdn || 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
  var MODEL = CFG.model || 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
  var DOCS_URL = CFG.docs || '/data/huahua-docs.json';
  var W_VEC = CFG.wVec || 0.72;
  var ACCEPT = CFG.accept || 0.52;   // 判「可信命中」的 final 下限
  var MARGIN = CFG.margin || 0.06;   // top1 需领先 top2 的最小差距
  var LOW = CFG.low || 0.40;         // 低于 accept 但高于此 → 视为模糊，转澄清
  var THRESH = CFG.threshold || 0.28;// 候选召回下限
  var TOPK = CFG.topK || 3;

  var status = 'idle', err = null, loading = null;
  var pipe = null, docs = [], index = [], vecs = [];

  function dot(a, b) { var s = 0, n = Math.min(a.length, b.length); for (var i = 0; i < n; i++) s += a[i] * b[i]; return s; }
  function toArr(t) { if (!t) return []; if (t.data) return Array.from(t.data); if (typeof t === 'number') return [t]; return Array.from(t); }
  async function embedOne(text) { var r = await pipe(String(text || ''), { pooling: 'mean', normalize: true }); return toArr(r); }
  async function embedBatch(ts) { var o = []; for (var i = 0; i < ts.length; i++) o.push(await embedOne(ts[i])); return o; }

  // 词法：CJK 单字+二元组 + 拉丁/数字词
  function tokens(s) {
    s = (s || '').toLowerCase();
    var out = [], m = s.match(/[a-z0-9]+/g);
    if (m) out = out.concat(m);
    var seq = s.match(/[\u4e00-\u9fa5]+/g);
    if (seq) for (var i = 0; i < seq.length; i++) { var seg = seq[i]; for (var j = 0; j < seg.length; j++) { out.push(seg[j]); if (j < seg.length - 1) out.push(seg[j] + seg[j + 1]); } }
    return out;
  }
  function lexical(qArr, dArr) {
    var dset = {}; for (var i = 0; i < dArr.length; i++) dset[dArr[i]] = 1;
    var qset = {}, inter = 0, tot = 0;
    for (var j = 0; j < qArr.length; j++) { var t = qArr[j]; if (!qset[t]) { qset[t] = 1; tot++; if (dset[t]) inter++; } }
    return tot ? inter / tot : 0;
  }

  function buildIndex() {
    index = [];
    for (var di = 0; di < docs.length; di++) {
      var d = docs[di];
      index.push({ di: di, text: d.title + '。' + d.content });
      var prose = ((d.a_zh || '') + ' ' + (d.a_en || ''));
      var sents = prose.split(/[。\n！!？?;]/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 6; });
      for (var k = 0; k < sents.length; k++) index.push({ di: di, text: d.title + ' ' + sents[k] });
    }
    for (var i = 0; i < index.length; i++) index[i].tokens = tokens(index[i].text);
  }

  function cacheKey() { return 'qpp17-huahua-rag::' + MODEL; }
  function signature() { return docs.map(function (d) { return d.id + ':' + d.content + ':' + d.title + ':' + d.a_zh; }).join('|'); }

  async function embedIndex() {
    try {
      var raw = localStorage.getItem(cacheKey());
      if (raw) { var c = JSON.parse(raw); if (c && c.sig === signature() && c.vecs && c.vecs.length === index.length) return c.vecs; }
    } catch (e) {}
    var v = await embedBatch(index.map(function (x) { return x.text; }));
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
        pipe = await pipeline('feature-extraction', MODEL, { quantized: true, progress_callback: function (p) { emit({ status: 'loading', progress: p }); } });
        var r = await fetch(DOCS_URL); docs = await r.json();
        buildIndex();
        vecs = await embedIndex();
        status = 'ready'; err = null; emit({ status: 'ready', docs: docs.length, chunks: index.length });
        return true;
      } catch (e) {
        status = 'error'; err = e; emit({ status: 'error', error: String(e) });
        try { console.warn('[huahua-rag] 语义模型不可用，回退关键词匹配：', e); } catch (_) {}
        return false;
      }
    })();
    return loading;
  }

  // 核心诊断：返回置信度、margin、候选与是否可信命中
  async function diagnose(query) {
    if (status !== 'ready') { var ok = await load(); if (!ok) return null; }
    var qT = tokens(query), qv = await embedOne(query);
    var best = {};
    for (var i = 0; i < index.length; i++) {
      var it = index[i], cos = dot(qv, vecs[i]), lex = lexical(qT, it.tokens);
      var final = W_VEC * cos + (1 - W_VEC) * lex;
      if (!best[it.di] || final > best[it.di].final) best[it.di] = { di: it.di, final: final, cos: cos, lex: lex };
    }
    var arr = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.final - a.final; });
    arr = arr.filter(function (x) { return x.final >= THRESH; });
    var top = arr[0], second = arr[1];
    var margin = top ? (top.final - (second ? second.final : 0)) : 0;
    var candidates = arr.slice(0, TOPK).map(function (x) { return { doc: docs[x.di], title: docs[x.di].title, final: x.final, cos: x.cos, lex: x.lex }; });
    var confident = !!(top && top.final >= ACCEPT && margin >= MARGIN);
    var ambiguous = !!(top && !confident && top.final >= LOW);
    return {
      final: top ? top.final : 0, cos: top ? top.cos : 0, lex: top ? top.lex : 0, margin: margin,
      bestDoc: top ? docs[top.di] : null, candidates: candidates, confident: confident, ambiguous: ambiguous
    };
  }

  // 兼容旧接口：返回可信命中的候选
  async function retrieve(query) {
    var d = await diagnose(query);
    if (!d) return [];
    return d.candidates.map(function (c) { return { doc: c.doc, score: c.final, accept: d.confident && c === d.candidates[0] }; });
  }

  g.HuahuaRAG = {
    load: load, retrieve: retrieve, diagnose: diagnose,
    status: function () { return { status: status, err: err, model: MODEL, docs: docs.length, chunks: index.length }; },
    ACCEPT: ACCEPT, THRESH: THRESH
  };
})(window);
