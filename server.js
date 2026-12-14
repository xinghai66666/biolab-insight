/**
 * BioLab Insight · 后端服务
 * 仅使用 Node.js 内置模块，无第三方运行时依赖。
 * 监听 PORT 环境变量（默认 3000），绑定 0.0.0.0，便于云端部署。
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const KB = require('./lib/knowledge-base');
const PROTOCOL_KB = require('./lib/protocol-knowledge');
const QA = require('./lib/qa-engine');
const analyzer = require('./lib/analyzer');
const store = require('./lib/store');
const CELL_ATLAS = require('./lib/cell-atlas');
const MICROBE_ATLAS = require('./lib/microbe-atlas');
const MECHANISM_ATLAS = require('./lib/mechanism-atlas');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

/**
 * 统一响应。
 * 注意：这里刻意不返回 Access-Control-Allow-Origin。本服务与前端同源部署，
 * 若放开为 *，任意第三方页面都能跨站读取记录列表并调用 DELETE 清空数据（CSRF）。
 */
function send(res, status, data, type) {
  res.writeHead(status, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'same-origin'
  });
  res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let tooLarge = false;
    const LIMIT = 2 * 1024 * 1024;
    // 必须显式按 utf8 解码：直接 += chunk 时，多字节汉字可能被 chunk 边界截断，
    // 造成 JSON 解析失败（小概率、难复现）
    req.setEncoding('utf8');
    req.on('data', c => {
      if (tooLarge) return;                // 超限后继续排空请求体，保证能正常返回 400
      body += c;
      if (body.length > LIMIT) { tooLarge = true; body = ''; }
    });
    req.on('end', () => {
      if (tooLarge) return reject(new Error('请求体过大'));
      try {
        const parsed = body ? JSON.parse(body) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new Error('JSON 顶层必须是对象'));
        }
        resolve(parsed);
      } catch (e) {
        if (e && e.message === 'JSON 顶层必须是对象') return reject(e);
        reject(new Error('JSON 解析失败'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let rel;
  try {
    rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  } catch (e) {
    return send(res, 400, { error: '请求路径编码不合法' });
  }
  // 含 NUL 字节的路径在部分平台会截断文件名，直接拒绝
  if (rel.includes('\0')) return send(res, 400, { error: '请求路径不合法' });
  const full = path.join(PUBLIC_DIR, rel);
  if (!full.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, { error: 'Forbidden' });
  fs.readFile(full, (err, data) => {
    if (err) {
      // 浏览器默认会请求 /favicon.ico，直接回落到 png 图标，避免 404
      if (pathname === '/favicon.ico') return serveFile(res, path.join(PUBLIC_DIR, 'favicon.png'));
      // 无扩展名的路径（路由式地址、反向代理拼接出的路径）回落到首页，
      // 否则分享域名/预览面板访问时会直接看到 Not found
      if (!path.extname(pathname)) return serveFile(res, path.join(PUBLIC_DIR, 'index.html'));
      return send(res, 404, { error: 'Not found' });
    }
    send(res, 200, data, MIME[path.extname(full).toLowerCase()] || 'application/octet-stream');
  });
}

function serveFile(res, full) {
  fs.readFile(full, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found' });
    send(res, 200, data, MIME[path.extname(full).toLowerCase()] || 'application/octet-stream');
  });
}

/** 单字段长度上限，避免超长字符串撑大存储与列表渲染 */
const FIELD_LIMITS = { title: 120, batch: 40, operator: 40, objective: 600, observations: 4000 };

/**
 * 校验并清洗实验指标：
 * - 空串 / null / undefined / 布尔 一律视为「未填写」直接丢弃。
 *   否则 Number('') === 0、Number(null) === 0 会把"没填"当成 0 参与诊断，
 *   凭空产生「指标严重偏低」的假警报。
 * - 数值型必须为有限非负数，单指标重复值不超过 20 个。
 * - 枚举型必须落在该指标声明的选项内。
 * 返回 { error } 或 { metrics }（只含该实验类型声明的指标，杜绝任意字段写入）。
 */
function sanitizeMetrics(type, metrics) {
  const def = KB.getExperimentType(type);
  if (!def) return { error: '无效的实验类型' };
  const out = {};
  if (!metrics || typeof metrics !== 'object' || Array.isArray(metrics)) return { metrics: out };

  for (const m of def.metrics) {
    if (!(m.key in metrics)) continue;
    const raw = metrics[m.key];
    if (raw === null || raw === undefined) continue;

    if (m.type === 'enum') {
      const s = String(raw).trim();
      if (!s) continue;
      const options = m.options || [];
      if (options.length && !options.includes(s)) {
        return { error: `${m.label} 只能填写：${options.join(' / ')}` };
      }
      out[m.key] = s;
      continue;
    }

    const arr = Array.isArray(raw) ? raw : [raw];
    if (arr.length > 20) return { error: `${m.label} 重复值过多（最多 20 个）` };
    const nums = [];
    for (const v of arr) {
      if (v === null || v === undefined) continue;
      if (typeof v === 'boolean') return { error: `${m.label} 不是有效数值` };
      if (typeof v === 'string' && !v.trim()) continue;
      const n = Number(v);
      if (!Number.isFinite(n)) return { error: `${m.label} 不是有效数值` };
      if (n < 0) return { error: `${m.label} 不能为负数（当前 ${n}）` };
      nums.push(n);
    }
    if (nums.length) out[m.key] = nums;
  }
  return { metrics: out };
}

/** 校验并截断通用文本字段，返回错误文案或 null */
function checkFields(body) {
  for (const [key, max] of Object.entries(FIELD_LIMITS)) {
    const v = body[key];
    if (v == null) continue;
    if (typeof v !== 'string') return `${key} 格式不正确`;
    if (v.length > max) return `「${key}」超出长度上限（${max} 字）`;
  }
  if (body.date != null) {
    if (typeof body.date !== 'string') return '日期格式不正确';
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(body.date) &&
      !Number.isNaN(Date.parse(body.date + 'T00:00:00Z')) &&
      new Date(body.date + 'T00:00:00Z').toISOString().slice(0, 10) === body.date;
    if (!valid) return '日期须为有效的 YYYY-MM-DD 日期';
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch (_) {
    return send(res, 400, { error: '请求地址不合法' });
  }
  const p = url.pathname;

  if (req.method === 'OPTIONS') return send(res, 204, '');

  // 写接口只接受同源 JSON 请求。没有 CORS 响应头并不能阻止 no-cors/text/plain
  // 的“简单请求”到达服务端，因此必须同时限制 Content-Type 与来源。
  if (req.method === 'POST' && p.startsWith('/api/')) {
    if (req.headers['sec-fetch-site'] === 'cross-site') {
      return send(res, 403, { error: '拒绝跨站请求' });
    }
    const origin = req.headers.origin;
    if (origin) {
      let originHost = '';
      try { originHost = new URL(origin).host; } catch (_) {}
      if (!originHost || originHost !== req.headers.host) {
        return send(res, 403, { error: '请求来源与服务地址不一致' });
      }
    }
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!/^application\/json(?:\s*;|$)/.test(contentType)) {
      return send(res, 415, { error: '写接口仅接受 application/json' });
    }
  }

  try {
    // ---------- API ----------
    if (p === '/api/health' && req.method === 'GET') {
      return send(res, 200, { ok: true, service: 'BioLab Insight', time: new Date().toISOString() });
    }

    if (p === '/api/types' && req.method === 'GET') {
      return send(res, 200, { types: KB.listExperimentTypes() });
    }

    if (p === '/api/protocols' && req.method === 'GET') {
      return send(res, 200, { protocols: PROTOCOL_KB.listProtocols() });
    }

    if (p.startsWith('/api/protocols/') && req.method === 'GET') {
      const id = decodeURIComponent(p.split('/').pop());
      const protocol = PROTOCOL_KB.getProtocol(id);
      if (!protocol) return send(res, 404, { error: '知识库条目不存在' });
      return send(res, 200, { protocol });
    }

    if (p === '/api/qa/suggestions' && req.method === 'GET') {
      return send(res, 200, QA.suggestions());
    }

    // 细胞图鉴：常用细胞系的形态、培养类型、传代时机与操作要点
    if (p === '/api/cells' && req.method === 'GET') {
      return send(res, 200, { cells: CELL_ATLAS.CELLS, groups: CELL_ATLAS.ADHERENCE_GROUPS });
    }

    if (p === '/api/cells/meta' && req.method === 'GET') {
      return send(res, 200, { total: CELL_ATLAS.CELLS.length, groups: CELL_ATLAS.ADHERENCE_GROUPS });
    }

    if (p.startsWith('/api/cells/') && req.method === 'GET') {
      const id = decodeURIComponent(p.split('/').pop());
      const cell = CELL_ATLAS.CELLS.find(x => x.id === id);
      if (!cell) return send(res, 404, { error: '未收录该细胞' });
      return send(res, 200, { cell });
    }

    // 菌种图鉴：按细菌/真菌分类，提供需氧类型与发酵代谢机制
    if (p === '/api/microbes' && req.method === 'GET') {
      return send(res, 200, {
        microbes: MICROBE_ATLAS.MICROBES,
        groups: MICROBE_ATLAS.MICROBE_GROUPS,
        oxygenGroups: MICROBE_ATLAS.OXYGEN_GROUPS
      });
    }

    if (p === '/api/microbes/meta' && req.method === 'GET') {
      return send(res, 200, {
        total: MICROBE_ATLAS.MICROBES.length,
        groups: MICROBE_ATLAS.MICROBE_GROUPS,
        oxygenGroups: MICROBE_ATLAS.OXYGEN_GROUPS
      });
    }

    if (p.startsWith('/api/microbes/') && req.method === 'GET') {
      const id = decodeURIComponent(p.split('/').pop());
      const microbe = MICROBE_ATLAS.MICROBES.find(x => x.id === id);
      if (!microbe) return send(res, 404, { error: '未收录该菌种' });
      return send(res, 200, { microbe });
    }

    // 作用机制图鉴：机制图节点、分步解读与典型应用
    if (p === '/api/mechanisms' && req.method === 'GET') {
      return send(res, 200, {
        mechanisms: MECHANISM_ATLAS.MECHANISMS,
        groups: MECHANISM_ATLAS.MECHANISM_GROUPS
      });
    }

    if (p === '/api/mechanisms/meta' && req.method === 'GET') {
      return send(res, 200, {
        total: MECHANISM_ATLAS.MECHANISMS.length,
        groups: MECHANISM_ATLAS.MECHANISM_GROUPS
      });
    }

    if (p.startsWith('/api/mechanisms/') && req.method === 'GET') {
      const id = decodeURIComponent(p.split('/').pop());
      const mechanism = MECHANISM_ATLAS.MECHANISMS.find(x => x.id === id);
      if (!mechanism) return send(res, 404, { error: '未收录该作用机制' });
      return send(res, 200, { mechanism });
    }

    if (p === '/api/qa' && req.method === 'POST') {
      const body = await readBody(req);
      const question = String(body.question || '').trim();
      if (!question) return send(res, 400, { error: '问题不能为空' });
      if (question.length > 200) return send(res, 400, { error: '问题过长（上限 200 字）' });
      return send(res, 200, QA.ask(question, { context: body.context || {} }));
    }

    if (p === '/api/experiments' && req.method === 'GET') {
      const type = url.searchParams.get('type') || '';
      return send(res, 200, { records: store.list(type), stats: store.stats() });
    }

    if (p === '/api/experiments' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body.type || !KB.getExperimentType(body.type)) {
        return send(res, 400, { error: '无效的实验类型' });
      }
      if (!String(body.title || '').trim()) {
        return send(res, 400, { error: '请填写实验标题' });
      }
      const fieldErr = checkFields(body);
      if (fieldErr) return send(res, 400, { error: fieldErr });
      const { metrics, error: metricErr } = sanitizeMetrics(body.type, body.metrics);
      if (metricErr) return send(res, 400, { error: metricErr });
      const payload = { ...body, metrics, title: String(body.title).trim() };
      const analysis = analyzer.analyze(payload, store.history(body.type, null));
      const rec = store.create({ ...payload, analysis });
      return send(res, 201, { record: rec, analysis });
    }

    if (p.startsWith('/api/experiments/') && req.method === 'GET') {
      const id = p.split('/').pop();
      const rec = store.get(id);
      if (!rec) return send(res, 404, { error: '记录不存在' });
      return send(res, 200, { record: rec });
    }

    if (p.startsWith('/api/experiments/') && req.method === 'DELETE') {
      const id = p.split('/').pop();
      const ok = store.remove(id);
      return send(res, ok ? 200 : 404, { ok });
    }

    if (p === '/api/analyze' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body.type || !KB.getExperimentType(body.type)) {
        return send(res, 400, { error: '无效的实验类型' });
      }
      const fieldErr = checkFields(body);
      if (fieldErr) return send(res, 400, { error: fieldErr });
      const { metrics, error: metricErr } = sanitizeMetrics(body.type, body.metrics);
      if (metricErr) return send(res, 400, { error: metricErr });
      const history = store.history(body.type, body.excludeId || null);
      const analysis = analyzer.analyze({ ...body, metrics }, history);
      return send(res, 200, { analysis });
    }

    if (p === '/api/stats' && req.method === 'GET') {
      return send(res, 200, store.stats());
    }

    if (p === '/api/seed' && req.method === 'POST') {
      const count = store.stats().total;
      if (count > 0) return send(res, 200, { ok: true, message: '已有数据，跳过初始化', total: count });
      const samples = require('./lib/seed-data');
      for (const s of samples) {
        const analysis = analyzer.analyze(s, store.history(s.type, null));
        store.create({ ...s, analysis });
      }
      return send(res, 201, { ok: true, total: store.stats().total });
    }

    if (p.startsWith('/api/')) return send(res, 404, { error: '接口不存在' });

    // ---------- 静态资源 ----------
    return serveStatic(req, res, p);
  } catch (e) {
    // 已知的请求类错误（请求体过大、JSON 解析失败）回 400；
    // 其余异常只写服务端日志，不把内部堆栈/路径回显给客户端
    if (e && (e.message === '请求体过大' || e.message === 'JSON 解析失败' || e.message === 'JSON 顶层必须是对象')) {
      return send(res, 400, { error: e.message });
    }
    if (e instanceof URIError) return send(res, 400, { error: '请求路径编码不合法' });
    console.error('[server] 未处理异常:', e);
    return send(res, 500, { error: '服务器内部错误，请稍后重试' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`BioLab Insight running at http://0.0.0.0:${PORT}`);
});
