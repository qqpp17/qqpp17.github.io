/**
 * 自建站访客计数 Worker（Cloudflare Workers + KV）
 * ------------------------------------------------------------------
 * 用途：替代第三方 abacus，计数完全归你自己。
 *
 * 部署步骤：
 * 1. 打开 https://dash.cloudflare.com → Workers & Pages → Create Worker，命名如 blog-counter
 * 2. Storage & Databases → 新建 KV namespace，命名（binding）必须为 COUNTER
 * 3. 在 Worker 的 Settings → Bindings 里把该 KV 绑定为变量名 COUNTER
 * 4. 把本文件内容粘贴进 Worker 代码编辑器，Deploy
 * 5. 回到博客：把 layouts/_default/baseof.html 里 #visitBar 的 data-api 改成
 *      data-api="https://blog-counter.<你的子域>.workers.dev"
 *    接口约定与 abacus 一致：
 *      GET /get/<ns>/<key>  -> {"value": N}   （只读）
 *      GET /hit/<ns>/<key>  -> {"value": N}   （+1 后返回）
 *
 * 注意：KV 是最终一致的，高并发下可能少算个别计数，对个人博客足够。
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean); // [action, ns, key]

    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*',
      'Content-Type': 'application/json; charset=utf-8',
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    if (!env.COUNTER) {
      return new Response(JSON.stringify({ error: 'KV binding COUNTER missing' }), { status: 500, headers: cors });
    }

    const [action, ns, key] = parts;
    if ((action !== 'get' && action !== 'hit') || !ns || !key) {
      return new Response(JSON.stringify({ error: 'use /get/:ns/:key or /hit/:ns/:key' }), { status: 400, headers: cors });
    }

    const id = `${ns}:${key}`;
    let value = parseInt((await env.COUNTER.get(id)) || '0', 10);
    if (Number.isNaN(value)) value = 0;

    if (action === 'hit') {
      value += 1;
      await env.COUNTER.put(id, String(value));
    }

    return new Response(JSON.stringify({ value }), { headers: cors });
  },
};
