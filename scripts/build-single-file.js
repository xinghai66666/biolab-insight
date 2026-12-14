'use strict';

/* 把 BioLab Insight 打包成一个可离线打开的单文件 HTML。
   做法：内联 CSS / JS / 图片 / 知识库数据，并把后端 API 换成内存实现。 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const OUT = path.resolve(ROOT, '..', 'BioLab Insight-Demo-单文件版.html');

const read = p => fs.readFileSync(p, 'utf8');
const b64 = p => 'data:' + mime(p) + ';base64,' + fs.readFileSync(p).toString('base64');
function mime(p) {
  const e = path.extname(p).toLowerCase();
  return e === '.png' ? 'image/png' : e === '.jpg' || e === '.jpeg' ? 'image/jpeg' : e === '.svg' ? 'image/svg+xml' : 'application/octet-stream';
}

/* ---------- 1. 数据 ---------- */
const KB = require(path.join(ROOT, 'lib/knowledge-base'));
const { PROTOCOLS } = require(path.join(ROOT, 'lib/protocol-knowledge'));
const { REAGENTS } = require(path.join(ROOT, 'lib/reagent-glossary'));
const { CELLS, ADHERENCE_GROUPS } = require(path.join(ROOT, 'lib/cell-atlas'));
const { MICROBES, MICROBE_GROUPS, OXYGEN_GROUPS } = require(path.join(ROOT, 'lib/microbe-atlas'));
const { MECHANISMS, MECHANISM_GROUPS } = require(path.join(ROOT, 'lib/mechanism-atlas'));
const seedAnalyzer = require(path.join(ROOT, 'lib/analyzer'));
const seedSamples = require(path.join(ROOT, 'lib/seed-data'));

/* 单文件版必须使用固定演示数据，而不是当前运行数据库：
 * 1) 防止用户的新增/临时记录被无提示打包进要分发的 HTML；
 * 2) 避免记录文本中的 </script> 在内联脚本上下文中提前闭合脚本。
 */
const seedRecords = [];
const RECORDS = seedSamples.map((s, i) => {
  const rec = {
    ...s,
    id: 'demo_' + String(i + 1).padStart(3, '0'),
    createdAt: new Date(Date.UTC(2026, 10, 20, 8, 0, 0) + i * 60 * 1000).toISOString()
  };
  rec.analysis = seedAnalyzer.analyze(rec, seedRecords.filter(r => r.type === rec.type).slice(-10));
  seedRecords.push(rec);
  return rec;
});

const DATA = {
  KB: {
    EXPERIMENT_TYPES: KB.EXPERIMENT_TYPES,
    GENERAL_RULES: KB.GENERAL_RULES,
    SEVERITY_WEIGHT: KB.SEVERITY_WEIGHT
  },
  PROTOCOLS,
  REAGENTS,
  CELLS,
  ADHERENCE_GROUPS,
  MICROBES,
  MICROBE_GROUPS,
  OXYGEN_GROUPS,
  MECHANISMS,
  MECHANISM_GROUPS,
  RECORDS
};

/* ---------- 2. 规则引擎（把 CommonJS 转成浏览器内联脚本） ---------- */
function browserizeAnalyzer(src) {
  src = src.replace("const KB = require('./knowledge-base');",
    "const KB = { EXPERIMENT_TYPES: SINGLE_DATA.KB.EXPERIMENT_TYPES, GENERAL_RULES: SINGLE_DATA.KB.GENERAL_RULES, SEVERITY_WEIGHT: SINGLE_DATA.KB.SEVERITY_WEIGHT };");
  src = src.replace(/module\.exports\s*=\s*[^;]+;/,
    'return { analyze, evaluateMetric, cv, mean, stdev, round };');
  return 'const ANALYZER = (function () {\n' + src + '\n})();';
}

function browserizeQa(src) {
  src = src.replace("const PROTOCOL_KB = require('./protocol-knowledge');", `
const PROTOCOL_KB = {
  PROTOCOLS: SINGLE_DATA.PROTOCOLS,
  listProtocols() {
    return SINGLE_DATA.PROTOCOLS.map(p => ({ id: p.id, name: p.name, category: p.category, short: p.short,
      stepCount: p.steps.length, pitfallCount: p.steps.reduce((n, s) => n + s.pitfalls.length, 0) }));
  },
  getProtocol(id) {
    const p = SINGLE_DATA.PROTOCOLS.find(x => x.id === id);
    return p ? { ...p, reagents: SINGLE_DATA.REAGENTS } : null;
  }
};`);
  src = src.replace("const { REAGENTS } = require('./reagent-glossary');", 'const REAGENTS = SINGLE_DATA.REAGENTS;');
  src = src.replace("const KB = require('./knowledge-base');", 'const KB = SINGLE_DATA.KB;');
  src = src.replace(/module\.exports\s*=\s*[^;]+;/, 'return { ask, suggestions };');
  return 'const QA_ENGINE = (function () {\n' + src + '\n})();';
}

/* JSON.stringify 不转义 <：记录里的 </script> 会提前闭合内联脚本。
 * 内联到 <script> 时把 HTML 敏感字符和旧 JS 行分隔符全部转义。 */
function inlineJson(value) {
  const out = JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  if (out.includes('</')) throw new Error('内联 JSON 序列化校验失败：仍存在 HTML 结束标签');
  return out;
}

const engineScript = `
/* ===== 内嵌数据（由 scripts/build-single-file.js 生成） ===== */
const SINGLE_DATA = ${inlineJson(DATA)};

/* ===== 内嵌分析引擎 ===== */
${browserizeAnalyzer(read(path.join(ROOT, 'lib/analyzer.js')))}
const analyzeRecord = ANALYZER.analyze;

/* ===== 内嵌问答引擎 ===== */
${browserizeQa(read(path.join(ROOT, 'lib/qa-engine.js')))}
`;

/* ---------- 3. 用内存 API 替换 fetch ---------- */
const appSrc = read(path.join(PUB, 'app.js'))
  .replace("const STORAGE_MODE = 'server';", "const STORAGE_MODE = 'memory';");
const apiStart = appSrc.indexOf('async function api(');
const apiEnd = appSrc.indexOf('\nfunction toast(');
if (apiStart < 0 || apiEnd < 0) throw new Error('无法定位 app.js 的 api() 函数');

const localApi = `async function api(path, opts = {}) {
  const method = (opts.method || 'GET').toUpperCase();
  const body = opts.body || {};
  const [pathname, queryString] = path.split('?');
  const params = new URLSearchParams(queryString || '');
  const db = SINGLE_STORE;
  const fail = (status, error) => { const e = new Error(error); e.status = status; throw e; };
  const clone = o => JSON.parse(JSON.stringify(o));

  const FIELD_LIMITS = { title: 120, batch: 40, operator: 40, objective: 600, observations: 4000 };
  function checkFields(payload) {
    for (const [key, max] of Object.entries(FIELD_LIMITS)) {
      const v = payload[key];
      if (v == null) continue;
      if (typeof v !== 'string') fail(400, key + ' 格式不正确');
      if (v.length > max) fail(400, '「' + key + '」超出长度上限（' + max + ' 字）');
    }
    if (payload.date != null) {
      if (typeof payload.date !== 'string') fail(400, '日期格式不正确');
      const valid = /^\\d{4}-\\d{2}-\\d{2}$/.test(payload.date) &&
        !Number.isNaN(Date.parse(payload.date + 'T00:00:00Z')) &&
        new Date(payload.date + 'T00:00:00Z').toISOString().slice(0, 10) === payload.date;
      if (!valid) fail(400, '日期须为有效的 YYYY-MM-DD 日期');
    }
  }

  function summary(r) {
    if (!r) return null;
    return { ...r, analysis: r.analysis ? {
      healthScore: r.analysis.healthScore,
      riskLevel: r.analysis.riskLevel,
      typeName: r.analysis.typeName,
      findings: (r.analysis.findings || []).map(f => ({ title: f.title, likelihood: f.likelihood, severity: f.severity }))
    } : null };
  }
  function stats() {
    const byType = {}; let critical = 0, high = 0;
    for (const r of db.records) {
      byType[r.type] = (byType[r.type] || 0) + 1;
      const k = r.analysis && r.analysis.riskLevel && r.analysis.riskLevel.key;
      if (k === 'critical') critical++;
      if (k === 'high') high++;
    }
    const scores = db.records.map(r => r.analysis && r.analysis.healthScore).filter(s => typeof s === 'number');
    return { total: db.records.length, byType, criticalCount: critical, highCount: high,
      avgHealth: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null };
  }
  function history(type, excludeId, limit = 10) {
    return db.records.filter(r => r.type === type && r.id !== excludeId)
      .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || ''))).slice(-limit);
  }
  function newId() { return 'exp_' + Date.now().toString(36) + '_' + Math.random().toString(16).slice(2, 10); }

  // 与服务端 sanitizeMetrics 保持一致：空串/null 视为未填，负数/非数字直接拒绝，
  // 只保留该实验类型声明过的指标，避免两版对同一输入给出不同结论
  function cleanMetrics(type, metrics) {
    const def = SINGLE_DATA.KB.EXPERIMENT_TYPES[type];
    const out = {};
    if (!metrics || typeof metrics !== 'object' || Array.isArray(metrics)) return out;
    for (const m of def.metrics) {
      if (!(m.key in metrics)) continue;
      const raw = metrics[m.key];
      if (raw === null || raw === undefined) continue;
      if (m.type === 'enum') {
        const sv = String(raw).trim();
        if (!sv) continue;
        const options = m.options || [];
        if (options.length && !options.includes(sv)) throw new Error(m.label + ' 只能填写：' + options.join(' / '));
        out[m.key] = sv;
        continue;
      }
      const arr = Array.isArray(raw) ? raw : [raw];
      if (arr.length > 20) throw new Error('指标「' + m.label + '」重复值过多（最多 20 个）');
      const nums = [];
      for (const v of arr) {
        if (v === null || v === undefined) continue;
        if (typeof v === 'boolean') throw new Error('指标「' + m.label + '」不是有效数值');
        if (typeof v === 'string' && !v.trim()) continue;
        const n = Number(v);
        if (!Number.isFinite(n)) throw new Error('指标「' + m.label + '」不是有效数值');
        if (n < 0) throw new Error('指标「' + m.label + '」不能为负数');
        nums.push(n);
      }
      if (nums.length) out[m.key] = nums;
    }
    return out;
  }

  // 模拟网络延迟，保持与线上版本一致的加载体验
  await new Promise(r => setTimeout(r, 30));

  if (pathname === '/api/types' && method === 'GET') {
    return { types: SINGLE_DATA.KB_TYPES_LIST };
  }
  if (pathname === '/api/protocols' && method === 'GET') {
    return { protocols: SINGLE_DATA.PROTOCOL_LIST };
  }
  if (pathname.startsWith('/api/protocols/') && method === 'GET') {
    const id = decodeURIComponent(pathname.split('/').pop());
    const p = SINGLE_DATA.PROTOCOLS.find(x => x.id === id);
    if (!p) fail(404, '知识库条目不存在');
    return { protocol: { ...clone(p), reagents: SINGLE_DATA.REAGENTS } };
  }
  if (pathname === '/api/cells' && method === 'GET') {
    return { cells: SINGLE_DATA.CELLS, groups: SINGLE_DATA.ADHERENCE_GROUPS };
  }
  if (pathname === '/api/cells/meta' && method === 'GET') {
    return { total: SINGLE_DATA.CELLS.length, groups: SINGLE_DATA.ADHERENCE_GROUPS };
  }
  if (pathname.startsWith('/api/cells/') && method === 'GET') {
    const cid = decodeURIComponent(pathname.split('/').pop());
    const cell = SINGLE_DATA.CELLS.find(x => x.id === cid);
    if (!cell) fail(404, '未收录该细胞');
    return { cell };
  }
  if (pathname === '/api/microbes' && method === 'GET') {
    return {
      microbes: SINGLE_DATA.MICROBES,
      groups: SINGLE_DATA.MICROBE_GROUPS,
      oxygenGroups: SINGLE_DATA.OXYGEN_GROUPS
    };
  }
  if (pathname === '/api/microbes/meta' && method === 'GET') {
    return {
      total: SINGLE_DATA.MICROBES.length,
      groups: SINGLE_DATA.MICROBE_GROUPS,
      oxygenGroups: SINGLE_DATA.OXYGEN_GROUPS
    };
  }
  if (pathname.startsWith('/api/microbes/') && method === 'GET') {
    const mid = decodeURIComponent(pathname.split('/').pop());
    const microbe = SINGLE_DATA.MICROBES.find(x => x.id === mid);
    if (!microbe) fail(404, '未收录该菌种');
    return { microbe };
  }
  if (pathname === '/api/mechanisms' && method === 'GET') {
    return { mechanisms: SINGLE_DATA.MECHANISMS, groups: SINGLE_DATA.MECHANISM_GROUPS };
  }
  if (pathname === '/api/mechanisms/meta' && method === 'GET') {
    return { total: SINGLE_DATA.MECHANISMS.length, groups: SINGLE_DATA.MECHANISM_GROUPS };
  }
  if (pathname.startsWith('/api/mechanisms/') && method === 'GET') {
    const mid = decodeURIComponent(pathname.split('/').pop());
    const mechanism = SINGLE_DATA.MECHANISMS.find(x => x.id === mid);
    if (!mechanism) fail(404, '未收录该作用机制');
    return { mechanism };
  }
  if (pathname === '/api/qa/suggestions' && method === 'GET') {
    return QA_ENGINE.suggestions();
  }
  if (pathname === '/api/qa' && method === 'POST') {
    const q = String(body.question || '').trim();
    if (!q) fail(400, '问题不能为空');
    if (q.length > 200) fail(400, '问题过长（上限 200 字）');
    return QA_ENGINE.ask(q, { context: body.context || {} });
  }
  if (pathname === '/api/experiments' && method === 'GET') {
    const type = params.get('type') || '';
    const list = db.records.slice().filter(r => !type || r.type === type)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).map(summary);
    return { records: list, stats: stats() };
  }
  if (pathname === '/api/experiments' && method === 'POST') {
    if (!body.type || !Object.prototype.hasOwnProperty.call(SINGLE_DATA.KB.EXPERIMENT_TYPES, body.type)) fail(400, '无效的实验类型');
    if (!String(body.title || '').trim()) fail(400, '请填写实验标题');
    checkFields(body);
    let metrics;
    try { metrics = cleanMetrics(body.type, body.metrics); } catch (e) { fail(400, e.message); }
    const clean = { ...body, metrics, title: String(body.title).trim() };
    const analysis = analyzeRecord(clean, history(body.type, null));
    const rec = { id: newId(), type: clean.type, title: clean.title, batch: clean.batch || '',
      date: clean.date || new Date().toISOString().slice(0, 10), operator: clean.operator || '',
      objective: clean.objective || '', metrics: metrics || {}, observations: clean.observations || '',
      createdAt: new Date().toISOString(), analysis };
    db.records.unshift(rec);
    return { record: summary(rec), analysis };
  }
  if (pathname.startsWith('/api/experiments/') && method === 'GET') {
    const id = pathname.split('/').pop();
    const rec = db.records.find(r => r.id === id);
    if (!rec) fail(404, '记录不存在');
    return { record: clone(rec) };
  }
  if (pathname.startsWith('/api/experiments/') && method === 'DELETE') {
    const id = pathname.split('/').pop();
    const i = db.records.findIndex(r => r.id === id);
    if (i < 0) fail(404, '记录不存在');
    db.records.splice(i, 1);
    return { ok: true };
  }
  if (pathname === '/api/analyze' && method === 'POST') {
    if (!body.type || !Object.prototype.hasOwnProperty.call(SINGLE_DATA.KB.EXPERIMENT_TYPES, body.type)) fail(400, '无效的实验类型');
    checkFields(body);
    let metrics;
    try { metrics = cleanMetrics(body.type, body.metrics); } catch (e) { fail(400, e.message); }
    return { analysis: analyzeRecord({ ...body, metrics }, history(body.type, body.excludeId || null)) };
  }
  if (pathname === '/api/stats' && method === 'GET') return stats();
  if (pathname === '/api/seed' && method === 'POST') {
    if (db.records.length === 0) db.records = clone(SINGLE_DATA.RECORDS);
    return { ok: true, message: '已恢复内置演示数据', total: db.records.length };
  }
  fail(404, '单文件版不支持该接口：' + pathname);
}`;

const storeScript = `
/* 单文件版：内存数据存储（不写浏览器存储，刷新即恢复内置演示数据） */
const SINGLE_STORE = { records: JSON.parse(JSON.stringify(SINGLE_DATA.RECORDS)) };
SINGLE_DATA.KB_TYPES_LIST = (function () {
  const kb = SINGLE_DATA.KB.EXPERIMENT_TYPES;
  return Object.keys(kb).map(id => ({ id, ...kb[id] }));
})();
SINGLE_DATA.PROTOCOL_LIST = SINGLE_DATA.PROTOCOLS.map(p => ({
  id: p.id, name: p.name, category: p.category, short: p.short,
  stepCount: p.steps.length, pitfallCount: p.steps.reduce((n, s) => n + s.pitfalls.length, 0)
}));
`;

const appFinal = storeScript + '\n' + appSrc.slice(0, apiStart) + localApi + appSrc.slice(apiEnd);

/* ---------- 4. 内联资源 ---------- */
let html = read(path.join(PUB, 'index.html'));
const css = read(path.join(PUB, 'styles.css'));
html = html.replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + css + '\n</style>');
const faviconUri = b64(path.join(PUB, 'favicon.png'));
html = html.replace('<link rel="icon" type="image/png" href="favicon.png">',
  () => '<link rel="icon" type="image/png" href="' + faviconUri + '">');
const logoUri = b64(path.join(PUB, 'brand-logo.png'));
html = html.replace('src="brand-logo.png"', () => 'src="' + logoUri + '"');

html = html.replace('<div class="storage-badge">数据存储：服务端文件持久化</div>',
  '<div class="storage-badge">数据存储：当前页面内存（刷新恢复演示数据）</div>');
html = html.replace('<li>实验数据与记录：服务端持久化，健康度评分与四级预警，支持同类型历史批次趋势对比、报告打印／导出与记录删除</li>',
  '<li>实验数据与记录：保存在当前页面内存，刷新后恢复内置演示数据；支持健康度评分与四级预警、同类型历史批次趋势对比、报告打印／导出与记录删除</li>');
html = html.replace('<p>后端采用 Node.js 原生模块构建 REST API，全部业务数据保存在服务端数据文件中（原子写入），浏览器端不保存任何业务数据。分析引擎为',
  '<p>本单文件版不需要后端服务：CSS、脚本、知识库、试剂与演示记录全部内嵌在当前 HTML 中，业务数据仅保存在当前页面内存，刷新后恢复内置演示数据。分析引擎为');

let ops = read(path.join(PUB, 'operations.js'));
ops = ops.replace(/images\/op-[a-z-]+\.jpg/g, m => b64(path.join(PUB, m)));

html = html.replace('<script src="operations.js"></script>',
  () => '<script>\n' + ops + '\n</script>\n<script>\n' + engineScript + '\n</script>');
html = html.replace('<script src="app.js"></script>', () => '<script>\n' + appFinal + '\n</script>');

html = html.replace('<p class="muted">版本 1.1',
  '<p class="muted">单文件离线版：CSS、脚本、知识库数据、配图全部内嵌，双击即可打开；不需要服务器与网络，刷新后恢复内置演示数据。</p>\n        <p class="muted">版本 1.1');

fs.writeFileSync(OUT, html, 'utf8');
console.log('已生成：' + OUT);
console.log('大小：' + (fs.statSync(OUT).size / 1024 / 1024).toFixed(2) + ' MB');
