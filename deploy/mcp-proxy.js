// 花花 · MCP 代理端点（模板）
// 作用：纯静态博客的浏览器无法直接拉起本地 MCP server，这里做一个 HTTP(S)↔MCP(stdio) 的桥，
//       暴露一个带 CORS 的 POST 接口，供 huahua-mcp.js 调用。
//
// 用法：
//   1) 装依赖：  npm i @modelcontextprotocol/sdk
//   2) 配置下面 SERVER_CMD（要启动的 MCP server，例如 npx -y @modelcontextprotocol/server-everything）
//   3) 运行：    node mcp-proxy.js            （默认监听 8787）
//   4) 部署到 Cloudflare Worker 时，把 handler 换成 Worker 的 fetch 并配 KV/DO 维持会话；
//      本地测试用 node 即可。把公网地址填进花花面板「MCP endpoint」，并勾选启用。
//
// 浏览器侧接口约定（与 huahua-mcp.js 一致）：
//   POST {action:'list'}            -> {tools:[{name, description, parameters}]}
//   POST {action:'call',name,args}  -> {result: string}

const http = require('http');
const { spawn } = require('child_process');

const PORT = process.env.PORT || 8787;
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || 'https://qqpp17.github.io'; // 逗号分隔可加 http://localhost:1313
// 要桥接的 MCP server 命令（示例用官方 everything 参考服务器）
const SERVER_CMD = process.env.SERVER_CMD || 'npx';
const SERVER_ARGS = (process.env.SERVER_ARGS || '-y,@modelcontextprotocol/server-everything').split(',');

let client = null;

// 说明：真实接入需 @modelcontextprotocol/sdk 的 Client + StdioClientTransport。
// 这里给出最小可用骨架；未安装 SDK 时降级为「回显」，方便先跑通 CORS 与前端联调。
async function ensureClient() {
  if (client) return client;
  try {
    const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
    const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
    const transport = new StdioClientTransport({ command: SERVER_CMD, args: SERVER_ARGS });
    const c = new Client({ name: 'huahua-proxy', version: '1.0.0' });
    await c.connect(transport);
    client = c;
    console.log('[mcp-proxy] connected to MCP server:', SERVER_CMD, SERVER_ARGS.join(' '));
  } catch (e) {
    console.warn('[mcp-proxy] SDK 不可用，降级为回显模式：', e.message);
    client = { _fallback: true };
  }
  return client;
}

async function listTools() {
  const c = await ensureClient();
  if (c._fallback) return [{ name: 'ping', description: '回显测试（未接真实 MCP server）', parameters: { type: 'object', properties: { text: { type: 'string' } }, required: [] } }];
  const r = await c.listTools();
  return (r.tools || []).map(t => ({ name: t.name, description: t.description, parameters: t.inputSchema || { type: 'object', properties: {} } }));
}

async function callTool(name, args) {
  const c = await ensureClient();
  if (c._fallback) return 'echo[' + name + ']: ' + JSON.stringify(args);
  const r = await c.callTool({ name, arguments: args || {} });
  const parts = (r.content || []).map(x => (x && x.text) ? x.text : JSON.stringify(x));
  return parts.join('\n') || JSON.stringify(r);
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOW_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method !== 'POST') { res.writeHead(405); return res.end('POST only'); }
  let body = '';
  req.on('data', d => body += d);
  req.on('end', async () => {
    try {
      const j = JSON.parse(body || '{}');
      let out;
      if (j.action === 'list') out = { tools: await listTools() };
      else if (j.action === 'call') out = { result: await callTool(j.name, j.args) };
      else out = { error: 'unknown action' };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(out));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(e && e.message || e) }));
    }
  });
});

server.listen(PORT, () => console.log('[mcp-proxy] listening on http://localhost:' + PORT + ' (allow-origin: ' + ALLOW_ORIGIN + ')'));
