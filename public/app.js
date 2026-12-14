'use strict';

const state = { types: [], records: [], stats: {}, currentType: null };
const STORAGE_MODE = 'server';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const data = await res.json();
  if (!res.ok) {
    const e = new Error(data.error || '请求失败');
    e.status = res.status;
    throw e;
  }
  return data;
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
}

/** 当前表单是否承载着一条历史记录（用于提示"保存会新建而非覆盖"） */
let viewingId = null;
let recordOpenSeq = 0;
function clearViewing() {
  viewingId = null;
  const banner = $('#viewingBanner');
  if (banner) banner.hidden = true;
  const btn = $('#saveBtn');
  if (btn) btn.textContent = '保存并分析';
}
function markViewing(record) {
  viewingId = record.id;
  const banner = $('#viewingBanner');
  const name = $('#viewingTitle');
  if (name) name.textContent = '「' + (record.title || '未命名实验') + '」';
  if (banner) banner.hidden = false;
  const btn = $('#saveBtn');
  if (btn) btn.textContent = '另存为新记录';
}

function switchView(view) {
  const prevActive = document.querySelector('.view.active');
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach(v => v.classList.remove('active'));
  $('#view-' + view).classList.add('active');
  const titles = {
    dashboard: ['实验数据中心', '实验室实验数据的智能总结与问题定位'],
    new: ['实验分析', '录入实验数据，获取结构化总结与问题诊断'],
    records: ['实验记录', '全部历史实验与分析结果'],
    protocol: ['实验知识库', '标准操作步骤 · 作用说明 · 易错点提示'],
    operations: ['实验操作库', '基本实验操作与常用仪器的规范操作图解'],
    cells: ['细胞图鉴', '常用细胞系的形态、培养类型与传代要点'],
    microbes: ['菌种图鉴', '常用细菌与真菌的分类、需氧类型与发酵代谢机制'],
    mechanisms: ['作用机制图鉴', '靶向、免疫、核酸和检测机制的图文解读'],
    qa: ['实验问答', '问实验细节、参数与疑惑，回答均标注知识来源'],
    settings: ['设置', '外观与阅读偏好：字号大小、背景颜色与夜间模式'],
    about: ['说明', '系统能力、数据架构与使用说明']
  };
  $('#viewTitle').textContent = titles[view][0];
  $('#viewSub').textContent = titles[view][1];
  if (view === 'new') clearViewing();
  if (view === 'dashboard') loadDashboard();
  if (view === 'records') loadRecords();
  if (view === 'protocol') loadProtocolList();
  if (view === 'qa') initQa();
  if (view === 'settings') applyUi();
  if (view === 'operations') renderOperations();
  if (view === 'cells') renderCellAtlas();
  if (view === 'microbes') renderMicrobeAtlas();
  if (view === 'mechanisms') renderMechanismAtlas();
  // 切换视图时回到页面顶部，避免沿用上一页的滚动位置
  if (!prevActive || prevActive.id !== 'view-' + view) window.scrollTo(0, 0);
}

// 折叠态在图标后显示短名称，避免只剩图标难以辨认
const NAV_SHORT = { qa: '问答', dashboard: '数据', new: '分析', records: '记录', protocol: '知识', operations: '操作', cells: '细胞', microbes: '菌种', mechanisms: '机制', about: '说明', settings: '设置' };
$$('.nav-item').forEach(b => {
  const short = document.createElement('span');
  short.className = 'nav-short';
  short.textContent = NAV_SHORT[b.dataset.view] || (b.querySelector('.nav-label')?.textContent || '').slice(0, 2);
  b.appendChild(short);
});

/* ===== 侧边栏：收起 / 展开 =====
   - 宽屏：首屏收起；点导航图标或品牌区展开（同时出现遮罩），点遮罩收起；点正文不展开。
   - 半屏/手机（≤900px）：侧边栏固定为窄图标栏，始终收起，点导航只切视图；
     遮罩永不出现，正文不会被压暗。 */
const appEl = $('#app');
const sidebarToggle = $('#sidebarToggle');
const sidebarMask = $('#sidebarMask');
const COMPACT_QUERY = window.matchMedia('(max-width:900px)');
const isCompact = () => COMPACT_QUERY.matches;

function setSidebarCollapsed(collapsed) {
  const isCollapsed = isCompact() ? true : !!collapsed;   // 小屏强制收起
  appEl.classList.toggle('collapsed', isCollapsed);
  sidebarMask.hidden = isCollapsed || isCompact();        // 小屏绝不显示遮罩
  sidebarToggle.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
}

$$('.nav-item').forEach(b => b.addEventListener('click', () => {
  // 宽屏折叠态下点导航图标才展开；小屏下仅切换视图，不展开、不弹遮罩
  if (!isCompact() && appEl.classList.contains('collapsed')) setSidebarCollapsed(false);
  switchView(b.dataset.view);
}));

sidebarToggle.addEventListener('click', e => {
  e.stopPropagation();
  if (isCompact()) return;                                 // 小屏点品牌区不触发展开
  setSidebarCollapsed(!appEl.classList.contains('collapsed'));
});
sidebarToggle.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (isCompact()) return;
    setSidebarCollapsed(!appEl.classList.contains('collapsed'));
  }
});
// 点遮罩收起侧边栏
sidebarMask.addEventListener('click', () => setSidebarCollapsed(true));

// 窗口尺寸跨越小屏阈值时，自动收起并隐藏遮罩
function onViewportChange() {
  if (isCompact()) setSidebarCollapsed(true);
  else sidebarMask.hidden = appEl.classList.contains('collapsed');
}
if (COMPACT_QUERY.addEventListener) COMPACT_QUERY.addEventListener('change', onViewportChange);
else COMPACT_QUERY.addListener(onViewportChange);

setSidebarCollapsed(true);

/* ===== 外观设置：字号 / 背景颜色 / 夜间模式 ===== */
const UI_DEFAULTS = { theme: 'light', bg: 'default', fs: 'md' };
const ui = { ...UI_DEFAULTS };
const rootEl = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function resolvedTheme() {
  return ui.theme === 'auto' ? (darkQuery.matches ? 'dark' : 'light') : ui.theme;
}

function applyUi() {
  rootEl.dataset.theme = resolvedTheme();
  rootEl.dataset.bg = ui.bg;
  rootEl.dataset.fs = ui.fs;
  $$('#setTheme .set-opt').forEach(b => b.classList.toggle('active', b.dataset.themeOpt === ui.theme));
  $$('#setBg .swatch').forEach(b => b.classList.toggle('active', b.dataset.bgOpt === ui.bg));
  $$('#setFs .set-opt').forEach(b => b.classList.toggle('active', b.dataset.fsOpt === ui.fs));
}

const onSystemThemeChange = () => { if (ui.theme === 'auto') applyUi(); };
if (darkQuery.addEventListener) darkQuery.addEventListener('change', onSystemThemeChange);
else if (darkQuery.addListener) darkQuery.addListener(onSystemThemeChange);

$('#setTheme').addEventListener('click', e => {
  const btn = e.target.closest('[data-theme-opt]');
  if (!btn) return;
  ui.theme = btn.dataset.themeOpt;
  applyUi();
});
$('#setBg').addEventListener('click', e => {
  const btn = e.target.closest('[data-bg-opt]');
  if (!btn) return;
  ui.bg = btn.dataset.bgOpt;
  applyUi();
});
$('#setFs').addEventListener('click', e => {
  const btn = e.target.closest('[data-fs-opt]');
  if (!btn) return;
  ui.fs = btn.dataset.fsOpt;
  applyUi();
});
$('#setReset').addEventListener('click', () => {
  Object.assign(ui, UI_DEFAULTS);
  applyUi();
  toast('已恢复默认外观');
});

applyUi();

const riskClass = k => ({ low: 'low', medium: 'medium', high: 'high', critical: 'critical' }[k] || 'low');

/* ===== 通用自定义下拉：替代原生 select，避免系统弹层位置漂移 ===== */
const pickers = new Map();

function enhanceSelect(sel, opts = {}) {
  if (!sel || pickers.has(sel)) return;
  sel.classList.add('picker-native');
  const wrap = document.createElement('div');
  wrap.className = 'picker';
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'picker-trigger';
  trigger.innerHTML = '<span class="picker-label"></span><span class="picker-caret">▾</span>';
  const panel = document.createElement('div');
  panel.className = 'picker-panel';
  panel.hidden = true;
  const withSearch = opts.search !== false;   // 始终提供搜索，选项增减都能用
  panel.innerHTML = (withSearch ? '<input type="text" class="picker-search" placeholder="搜索…" maxlength="40">' : '') + '<div class="picker-list"></div>';
  wrap.appendChild(trigger);
  wrap.appendChild(panel);

  const labelEl = trigger.querySelector('.picker-label');
  const listEl = panel.querySelector('.picker-list');
  const searchEl = panel.querySelector('.picker-search');

  const itemHtml = o => `<button type="button" class="picker-item${o.value === sel.value ? ' active' : ''}" data-value="${esc(o.value)}">${esc(o.textContent)}</button>`;

  function syncLabel() {
    const opt = sel.options[sel.selectedIndex];
    labelEl.textContent = opt ? opt.textContent : '请选择';
    labelEl.classList.toggle('placeholder', !sel.value);
    trigger.title = labelEl.textContent;
  }
  function renderList(filter = '') {
    const kw = String(filter).trim().toLowerCase();
    let html = '';
    for (const node of sel.children) {
      if (node.tagName === 'OPTGROUP') {
        const items = [...node.children].filter(o => !kw || o.textContent.toLowerCase().includes(kw));
        if (!items.length) continue;
        html += `<div class="picker-group">${esc(node.label)}</div>` + items.map(itemHtml).join('');
      } else if (node.tagName === 'OPTION') {
        if (!kw || node.textContent.toLowerCase().includes(kw)) html += itemHtml(node);
      }
    }
    listEl.innerHTML = html || '<div class="picker-empty">没有匹配项</div>';
  }
  function open() {
    for (const [other, inst] of pickers) if (other !== sel) inst.close();
    renderList();
    panel.hidden = false;
    if (searchEl) { searchEl.value = ''; searchEl.focus(); }
  }
  function close() { panel.hidden = true; }

  trigger.addEventListener('click', e => {
    e.stopPropagation();
    panel.hidden ? open() : close();
  });
  if (searchEl) searchEl.addEventListener('input', e => renderList(e.target.value));
  listEl.addEventListener('click', e => {
    const item = e.target.closest('.picker-item');
    if (!item) return;
    sel.value = item.dataset.value;
    syncLabel();
    close();
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  });
  document.addEventListener('click', e => { if (!panel.hidden && !wrap.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
  new MutationObserver(() => { syncLabel(); if (!panel.hidden) renderList(); })
    .observe(sel, { childList: true, subtree: true });

  // 程序设置 value（两级联动、回填历史记录等）时同步标签
  const proto = Object.getPrototypeOf(sel);
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  if (desc && desc.set) {
    Object.defineProperty(sel, 'value', {
      configurable: true,
      get() { return desc.get.call(sel); },
      set(v) { desc.set.call(sel, v); syncLabel(); }
    });
  }

  pickers.set(sel, { open, close, syncLabel, renderList });
  syncLabel();
}

function groupedTypeOptions(types) {
  const groups = new Map();
  types.forEach(t => {
    const c = t.category || '其他';
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(t);
  });
  return [...groups.entries()].map(([cat, list]) =>
    `<optgroup label="${esc(cat)}">${list.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</optgroup>`
  ).join('');
}

function categoryList() {
  return [...new Set(state.types.map(t => t.category || '其他'))];
}

/** 第一级：实验类别 */
function fillCategoryOptions(value = '') {
  const sel = $('#fCategory');
  if (!sel) return;
  sel.innerHTML = '<option value="">全部类别</option>' +
    categoryList().map(c => `<option value="${esc(c)}">${esc(c)}（${state.types.filter(t => (t.category || '其他') === c).length}）</option>`).join('');
  sel.value = value;
}

/** 第二级：实验类型（按类别过滤；未选类别时仍按类别分组展示） */
function fillTypeOptions(category = '', keepValue = '') {
  const sel = $('#fType');
  if (!sel) return;
  if (category) {
    const list = state.types.filter(t => (t.category || '其他') === category);
    sel.innerHTML = '<option value="">请选择实验类型</option>' +
      list.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
  } else {
    sel.innerHTML = '<option value="">请选择实验类型</option>' + groupedTypeOptions(state.types);
  }
  sel.value = keepValue && sel.querySelector(`option[value="${keepValue}"]`) ? keepValue : '';
}

/** 依据类型反选类别（用于打开历史记录） */
function setTypeSelection(typeId) {
  const t = state.types.find(x => x.id === typeId);
  const cat = t ? (t.category || '其他') : '';
  fillCategoryOptions(cat);
  fillTypeOptions(cat, typeId);
}

async function loadTypes() {
  const data = await api('/api/types');
  state.types = data.types;
  fillCategoryOptions('');
  fillTypeOptions('');
  const fsel = $('#filterType');
  fsel.innerHTML = '<option value="">全部类型</option>' + groupedTypeOptions(state.types);
  const hint = $('#typeCountHint');
  if (hint) {
    hint.textContent = `共 ${state.types.length} 类实验 · ${categoryList().length} 个类别`;
  }
  updateTypeHint('');
}

function updateTypeHint(typeId) {
  const el = $('#typeHint');
  if (!el) return;
  const t = state.types.find(x => x.id === typeId);
  el.textContent = t
    ? `${t.category} · ${t.description}`
    : '按类别分组，选择类型后自动加载该实验的关键指标与诊断规则';
}

function metricFieldHtml(m) {
  if (m.type === 'enum') {
    const input = `<select name="m_${m.key}" ${m.note ? 'title="' + esc(m.note) + '"' : ''}><option value="" selected>未记录</option>${m.options.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select>`;
    const expected = m.expected ? `期望 ${m.expected}` : (m.note || '');
    return `<div class="metric-field" data-core="${m.core === false ? 0 : 1}">
      <div class="metric-label"><span>${esc(m.label)}</span></div>
      <div class="metric-range">${esc(expected)}</div>${input}</div>`;
  }
  const hint = m.hideRange ? (m.note || '仅作记录，不设合格阈值') : (m.normal ? `正常 ${m.normal[0]}–${m.normal[1]}` : (m.note || ''));
  return `<div class="metric-field" data-core="${m.core === false ? 0 : 1}">
    <div class="metric-label"><span>${esc(m.label)}${m.unit ? ' (' + esc(m.unit) + ')' : ''}</span></div>
    <div class="metric-range">${esc(hint)} · 多重复用逗号分隔</div>
    <input type="text" name="m_${m.key}" placeholder="${m.core === false ? '可留空' : '单值或 值,值,值'}"></div>`;
}

function renderMetricFields(typeId) {
  const t = state.types.find(x => x.id === typeId);
  const box = $('#metricFields');
  updateTypeHint(typeId);
  if (!t) { box.innerHTML = '<div class="empty">请先选择实验类型</div>'; return; }

  const core = t.metrics.filter(m => m.core !== false);
  const optional = t.metrics.filter(m => m.core === false);

  const optionalHtml = optional.length ? `
    <div class="metric-optional">
      <button type="button" class="metric-optional-toggle" id="optToggle">
        <span class="metric-optional-arrow">▸</span>其他可选指标（${optional.length} 项，按需填写）
      </button>
      <div class="metric-grid metric-optional-body" id="optBody">${optional.map(metricFieldHtml).join('')}</div>
    </div>` : '';

  box.innerHTML = `
    <div class="metric-section-title">该实验的关键指标<span class="metric-section-hint">${core.length} 项 · 建议每次记录</span></div>
    <div class="metric-grid">${core.map(metricFieldHtml).join('')}</div>
    ${optionalHtml}`;

  const toggle = $('#optToggle');
  if (toggle) toggle.addEventListener('click', () => {
    const body = $('#optBody');
    const open = body.classList.toggle('show');
    toggle.classList.toggle('open', open);
    toggle.querySelector('.metric-optional-arrow').textContent = open ? '▾' : '▸';
  });
}

function expandOptionalIfFilled() {
  const body = $('#optBody');
  const toggle = $('#optToggle');
  if (!body || !toggle) return;
  const filled = [...body.querySelectorAll('input')].some(el => String(el.value || '').trim())
    || [...body.querySelectorAll('select')].some(el => String(el.value || '').trim());
  if (filled) {
    body.classList.add('show');
    toggle.classList.add('open');
    toggle.querySelector('.metric-optional-arrow').textContent = '▾';
  }
}

/** 关键指标填写情况：用于提交前的轻校验 */
function coreMetricStats(payload) {
  const t = state.types.find(x => x.id === payload.type);
  if (!t) return { total: 0, filled: 0, missing: [] };
  const core = t.metrics.filter(m => m.core !== false);
  const missing = core.filter(m => payload.metrics[m.key] === undefined).map(m => m.label);
  return { total: core.length, filled: core.length - missing.length, missing };
}

$('#fCategory').addEventListener('change', e => {
  fillTypeOptions(e.target.value);
  renderMetricFields('');
  updateTypeHint('');
});
$('#fType').addEventListener('change', e => {
  const v = e.target.value;
  const t = state.types.find(x => x.id === v);
  const catSel = $('#fCategory');
  // 在「全部类别」下直接选类型时，自动把类别同步过去，避免两级显示不一致
  if (t && catSel && catSel.value !== (t.category || '其他')) {
    fillCategoryOptions(t.category || '其他');
    fillTypeOptions(t.category || '其他', v);
  }
  renderMetricFields(v);
});

function collectForm() {
  const fd = new FormData($('#analysisForm'));
  const type = fd.get('type');
  const t = state.types.find(x => x.id === type);
  const metrics = {};
  const errors = [];
  if (t) {
    for (const m of t.metrics) {
      const raw = String(fd.get('m_' + m.key) || '').trim();
      if (!raw) continue;
      if (m.type === 'enum') { metrics[m.key] = raw; continue; }
      const parts = raw.split(/[,，\s]+/).filter(Boolean);
      const nums = [];
      for (const part of parts) {
        const n = Number(part);
        if (!Number.isFinite(n)) { errors.push(`${m.label} 含非数字内容「${part}」`); continue; }
        if (n < 0) { errors.push(`${m.label} 不能为负数`); continue; }
        nums.push(n);
      }
      if (nums.length) metrics[m.key] = nums.length === 1 ? [nums[0]] : nums;
    }
  }
  return {
    type,
    title: String(fd.get('title') || '').trim(),
    batch: String(fd.get('batch') || '').trim(),
    date: fd.get('date') || new Date().toISOString().slice(0, 10),
    operator: String(fd.get('operator') || '').trim(),
    objective: String(fd.get('objective') || '').trim(),
    observations: String(fd.get('observations') || '').trim(),
    metrics,
    errors
  };
}

$('#previewBtn').addEventListener('click', async () => {
  const payload = collectForm();
  if (!payload.type) return toast('请先选择实验类型');
  if (payload.errors && payload.errors.length) return toast(payload.errors[0]);
  const cs = coreMetricStats(payload);
  if (cs.total && cs.filled === 0) return toast('请至少填写一项关键指标：' + cs.missing.slice(0, 3).join('、'));
  try {
    const { errors, ...body } = payload;
    // 预览历史记录时排除记录本身，避免“当前批次”被纳入自身历史基线，
    // 导致趋势预警消失或结果变化；另存为新记录时不排除。
    if (viewingId) body.excludeId = viewingId;
    const { analysis } = await api('/api/analyze', { method: 'POST', body });
    renderAnalysis(analysis, false);
    $('#analysisResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) { toast(e.message); }
});

$('#analysisForm').addEventListener('submit', async e => {
  e.preventDefault();
  const payload = collectForm();
  if (!payload.type) return toast('请先选择实验类型');
  if (!payload.title) return toast('请填写实验标题');
  if (payload.errors && payload.errors.length) return toast(payload.errors[0]);
  const cs = coreMetricStats(payload);
  if (cs.total && cs.filled === 0) return toast('请至少填写一项关键指标：' + cs.missing.slice(0, 3).join('、'));
  // 防重复提交：连点或回车重复触发会写入两条相同记录
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = '保存中…'; }
  try {
    const { errors, ...body } = payload;
    const { analysis } = await api('/api/experiments', { method: 'POST', body });
    renderAnalysis(analysis, true);
    clearViewing();
    toast(STORAGE_MODE === 'memory'
      ? '已保存到当前页面并生成分析（刷新后恢复内置演示数据）'
      : '已保存到服务端并生成分析');
    $('#analysisResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) { toast(err.message); }
  finally {
    if (btn) {
      btn.disabled = false;
      // clearViewing() 已说明当前没有查看态，不能恢复“另存”这段过期文案
      btn.textContent = viewingId ? '另存为新记录' : '保存并分析';
    }
  }
});

function renderAnalysis(a, saved) {
  const box = $('#analysisResult');
  const s = a.summary;
  const sevLabel = { critical: '严重', high: '高', medium: '中', low: '低' };
  const unknownMetricCount = (a.metricEvaluation || []).filter(x => x.status === 'unknown').length;

  const findingsHtml = a.findings.length ? a.findings.map(f => `
    <div class="finding">
      <div class="finding-top">
        <div><div class="finding-title">${esc(f.title)}</div><div class="finding-cat">${esc(f.category)} · 严重程度：${sevLabel[f.severity]}</div></div>
        <div class="likelihood"><div class="likelihood-val">${f.likelihood}%</div><div class="likelihood-cap">可能性</div></div>
      </div>
      <div class="evidence"><strong>判定依据：</strong>${f.evidence.map(esc).join('；')}</div>
      <div class="cols">
        <div><h4>可能原因</h4><ol>${f.causes.map(c => `<li>${esc(c.text)}</li>`).join('')}</ol></div>
        <div><h4>排查建议</h4><ol>${f.actions.map(x => `<li>${esc(x.text)}</li>`).join('')}</ol></div>
      </div>
    </div>`).join('') : `<div class="empty">未识别到显著异常${unknownMetricCount ? `，但 ${unknownMetricCount} 项指标未记录，请补齐后再判读` : '，结果可用于后续判读'}。</div>`;

  box.innerHTML = `
    <div class="panel">
      <div class="report-head">
        <div><h2>智能分析报告 ${saved ? '<span class="tag">已保存</span>' : '<span class="tag">预览 · 未保存</span>'}</h2>
        <div class="muted">${esc(a.typeName)} · 分析时间 ${esc(a.analyzedAt.replace('T', ' ').slice(0, 19))} · 比对历史 ${a.historyCount} 批</div></div>
        <button class="btn ghost" onclick="window.print()">导出 / 打印报告</button>
      </div>
      <div class="report-grid">
        <div class="score-box">
          <div class="score-num">${a.healthScore}</div>
          <div class="score-cap">健康度评分</div>
          <div style="margin-top:12px"><span class="badge ${riskClass(a.riskLevel.key)}">${esc(a.riskLevel.label)}预警</span></div>
        </div>
        <div>
          <div class="summary-block"><h3>实验目的</h3><p>${esc(s.objective)}</p></div>
          <div class="summary-block"><h3>方法</h3><p>${esc(s.method)}</p></div>
          <div class="summary-block"><h3>结果</h3><p>${esc(s.result)}</p></div>
          <div class="summary-block"><h3>结论</h3><p>${esc(s.conclusion)}</p></div>
          <div class="summary-block"><h3>原始观察</h3><p>${esc(s.observations)}</p></div>
        </div>
      </div>
      <div class="section-title"><span class="n">${a.anomalies.length}</span> 指标异常项</div>
      ${(() => {
        if (a.anomalies.length) {
          return a.anomalies.map(x => `<div class="anom-item"><span class="badge ${x.status === 'critical' ? 'critical' : 'medium'}">${x.status === 'critical' ? '严重' : '偏离'}</span> <strong>${esc(x.label)}</strong> — ${esc(x.note || '')}</div>`).join('');
        }
        const unknown = (a.metricEvaluation || []).filter(x => x.status === 'unknown').length;
        return unknown
          ? `<div class="muted">已记录指标未见明显偏离；${unknown} 项指标未记录，不能据此判定全部正常。</div>`
          : '<div class="muted">各项指标均已记录且处于正常区间。</div>';
      })()}
      ${a.trends.length ? `<div class="section-title"><span class="n">${a.trends.length}</span> 历史趋势漂移</div>${a.trends.map(t => `<div class="trend-item">${esc(t.description)}</div>`).join('')}` : ''}
    </div>
    <div class="panel">
      <div class="section-title" style="margin-top:0"><span class="n">${a.findings.length}</span> 疑似问题定位（按可能性排序）</div>
      ${findingsHtml}
    </div>
    ${a.recommendations.length ? `<div class="panel"><div class="section-title" style="margin-top:0">优先排查建议</div>${a.recommendations.map((r, i) => `<div class="rec-item"><span class="rec-no">${i + 1}.</span><span>${esc(r.text)} <span class="muted">· 来自「${esc(r.from)}」</span></span></div>`).join('')}</div>` : ''}
    <div class="muted" style="text-align:center;margin-top:8px">分析引擎：${esc(a.engine.name)} v${esc(a.engine.version)} · 命中规则 ${a.engine.ruleCount} 条<br>可能性与健康度为规则驱动的启发式估计（非统计概率），阈值取通用参考值，需结合具体工艺校准；本工具为辅助决策，不替代 GMP 放行判定</div>
  `;
  box.style.display = 'block';
}

async function loadDashboard() {
  const data = await api('/api/experiments');
  state.records = data.records; state.stats = data.stats;
  const s = data.stats;
  const cards = $$('#statGrid .stat-value');
  cards[0].textContent = s.total;
  cards[1].textContent = s.criticalCount;
  cards[2].textContent = s.highCount;
  cards[3].textContent = s.avgHealth === null ? '—' : s.avgHealth;

  const recent = $('#recentList');
  if (!data.records.length) {
    recent.innerHTML = '<div class="empty">暂无数据，点击「载入演示数据」体验，或新建一次分析。</div>';
  } else {
    recent.innerHTML = data.records.slice(0, 8).map(r => {
      const a = r.analysis || {};
      const risk = a.riskLevel || { key: 'low', label: '低' };
      return `<div class="recent-item" data-id="${esc(r.id)}">
        <div class="recent-main"><div class="recent-title">${esc(r.title)}</div>
        <div class="recent-meta">${esc(a.typeName || r.type)} · ${esc(r.batch || '无批号')} · ${esc(r.date)} <span class="badge ${riskClass(risk.key)}">${esc(risk.label)}</span></div></div>
        <div class="recent-score">${a.healthScore != null ? a.healthScore : '—'}</div>
      </div>`;
    }).join('');
    $$('.recent-item').forEach(el => el.addEventListener('click', () => openRecord(el.dataset.id)));
  }

  const typeNames = Object.fromEntries(state.types.map(t => [t.id, t.name]));
  const entries = Object.entries(s.byType || {});
  const max = Math.max(1, ...entries.map(e => e[1]));
  $('#typeDist').innerHTML = entries.length ? entries.map(([k, v]) => `<div class="dist-row"><span class="dist-name">${esc(typeNames[k] || k)}</span><div class="dist-bar"><div class="dist-fill" style="width:${v / max * 100}%"></div></div><span class="dist-num">${v}</span></div>`).join('') : '<div class="muted">暂无统计数据</div>';
}

async function loadRecords() {
  const type = $('#filterType').value;
  const data = await api('/api/experiments' + (type ? '?type=' + encodeURIComponent(type) : ''));
  $('#recordCount').textContent = `共 ${data.records.length} 条记录`;
  const list = $('#recordsList');
  if (!data.records.length) { list.innerHTML = '<div class="empty">暂无实验记录</div>'; return; }
  list.innerHTML = data.records.map(r => {
    const a = r.analysis || {}, risk = a.riskLevel || { key: 'low', label: '低' };
    return `<div class="record-item" data-id="${esc(r.id)}">
      <div class="record-top"><div><div class="record-title">${esc(r.title)}</div>
      <div class="record-meta">${esc(a.typeName || r.type)} · 批号 ${esc(r.batch || '—')} · ${esc(r.date)} · 操作人 ${esc(r.operator || '—')} · 疑似问题 ${a.findings ? a.findings.length : 0} 项</div></div>
      <div class="record-side">
        <span class="badge ${riskClass(risk.key)}">${esc(risk.label)}预警 · ${a.healthScore != null ? a.healthScore : '—'}分</span>
        <button class="record-del" type="button" data-del="${esc(r.id)}" title="删除这条记录" aria-label="删除记录 ${esc(r.title)}">×</button>
      </div></div>
    </div>`;
  }).join('');
  $$('.record-item').forEach(el => el.addEventListener('click', e => {
    if (e.target.closest('.record-del')) return;
    openRecord(el.dataset.id);
  }));
  $$('.record-del').forEach(btn => btn.addEventListener('click', async e => {
    e.stopPropagation();
    if (btn.disabled) return;
    if (!confirm('确定删除这条实验记录？删除后不可恢复。')) return;
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '…';
    try {
      await api('/api/experiments/' + encodeURIComponent(btn.dataset.del), { method: 'DELETE' });
      toast('记录已删除');
      loadRecords();
      loadDashboard().catch(() => {});
    } catch (err) {
      toast('删除失败：' + err.message);
      btn.disabled = false;
      btn.textContent = oldText;
    }
  }));
}

async function openRecord(id) {
  const seq = ++recordOpenSeq;
  let record;
  try {
    ({ record } = await api('/api/experiments/' + encodeURIComponent(id)));
  } catch (e) {
    if (seq !== recordOpenSeq) return;
    toast('打开记录失败：' + e.message);
    loadRecords();
    return;
  }
  // 先点击了 B、后返回的 A 已过期：只展示最后一次选择，避免界面“跳回去”
  if (seq !== recordOpenSeq) return;
  switchView('new');
  $('#analysisForm').reset();
  setTypeSelection(record.type);
  renderMetricFields(record.type);
  const fd = $('#analysisForm');
  for (const k of ['title', 'batch', 'date', 'operator', 'objective', 'observations']) {
    const el = fd.querySelector(`[name="${k}"]`); if (el) el.value = record[k] || '';
  }
  const t = state.types.find(x => x.id === record.type);
  if (t) for (const m of t.metrics) {
    const el = fd.querySelector(`[name="m_${m.key}"]`);
    if (!el || record.metrics[m.key] === undefined) continue;
    el.value = m.type === 'enum' ? record.metrics[m.key] : (Array.isArray(record.metrics[m.key]) ? record.metrics[m.key].join(', ') : record.metrics[m.key]);
  }
  expandOptionalIfFilled();
  markViewing(record);
  if (record.analysis) renderAnalysis(record.analysis, true);
  $('#analysisResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('#viewingClear').addEventListener('click', () => {
  $('#analysisForm').reset();
  setTypeSelection('');
  renderMetricFields('');
  clearViewing();
  $('#analysisResult').style.display = 'none';
  $('#analysisResult').innerHTML = '';
});

$('#refreshDash').addEventListener('click', loadDashboard);
$('#refreshRecords').addEventListener('click', loadRecords);
$('#filterType').addEventListener('change', loadRecords);
$('#seedBtn').addEventListener('click', async () => {
  try { const r = await api('/api/seed', { method: 'POST', body: {} }); toast(r.message || `已载入 ${r.total} 条演示数据`); loadDashboard(); }
  catch (e) { toast(e.message); }
});

/* ===== 实验知识库 ===== */
let kbCurrent = null;
let kbPitfallsHidden = false;

const reagentCard = $('#reagentCard');
let reagentByAlias = new Map();
let reagentById = new Map();
let reagentPattern = null;
let activeReagentEl = null;

const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function setReagentData(reagents) {
  reagentByAlias = new Map();
  reagentById = new Map();
  const aliases = [];
  (reagents || []).forEach(r => {
    reagentById.set(r.id, r);
    (r.aliases || [r.name]).forEach(a => {
      if (!a || reagentByAlias.has(a)) return;
      reagentByAlias.set(a, r);
      aliases.push(a);
    });
  });
  aliases.sort((a, b) => b.length - a.length);
  reagentPattern = aliases.length
    ? new RegExp('(' + aliases.map(escapeRegExp).join('|') + ')', 'g')
    : null;
}

function linkReagents(text) {
  const safe = esc(text);
  if (!reagentPattern) return safe;
  reagentPattern.lastIndex = 0;
  return safe.replace(reagentPattern, m => {
    const r = reagentByAlias.get(m);
    if (!r) return m;
    return `<span class="reagent" data-reagent="${esc(r.id)}" tabindex="0" role="button" aria-label="查看试剂知识卡：${esc(r.name)}">${m}</span>`;
  });
}

function hideReagentCard() {
  if (!reagentCard) return;
  reagentCard.hidden = true;
  reagentCard.innerHTML = '';
  activeReagentEl = null;
}

function showReagentCard(anchor) {
  if (!reagentCard) return;
  const r = reagentById.get(anchor.dataset.reagent);
  if (!r) return;
  activeReagentEl = anchor;
  reagentCard.innerHTML = `
    <div class="reagent-card-head">
      <div><div class="reagent-card-name">${esc(r.name)}</div><div class="reagent-card-cat">${esc(r.category)}</div></div>
      <button class="reagent-card-close" type="button" data-close aria-label="关闭试剂知识卡">×</button>
    </div>
    <div class="reagent-card-row"><div class="reagent-card-label">作用</div><div>${esc(r['function'])}</div></div>
    ${r.composition ? `<div class="reagent-card-row"><div class="reagent-card-label">成分</div><div>${esc(r.composition)}</div></div>` : ''}
    ${r.notes ? `<div class="reagent-card-row"><div class="reagent-card-label">注意</div><div>${esc(r.notes)}</div></div>` : ''}
    ${r.storage ? `<div class="reagent-card-row"><div class="reagent-card-label">储存</div><div>${esc(r.storage)}</div></div>` : ''}
    <div class="reagent-card-foot">点击其他区域关闭 · 具体以试剂盒说明书为准</div>`;
  reagentCard.hidden = false;
  positionReagentCard(anchor);
}

function positionReagentCard(anchor) {
  const rect = anchor.getBoundingClientRect();
  const cw = reagentCard.offsetWidth || 320;
  const ch = reagentCard.offsetHeight || 180;
  let left = rect.left + rect.width / 2 - cw / 2;
  let top = rect.bottom + 8;
  if (top + ch > window.innerHeight - 12) top = rect.top - ch - 8;
  left = Math.max(12, Math.min(left, window.innerWidth - cw - 12));
  top = Math.max(12, top);
  reagentCard.style.left = left + 'px';
  reagentCard.style.top = top + 'px';
}

document.addEventListener('mouseover', e => {
  const el = e.target.closest && e.target.closest('.reagent');
  if (el) showReagentCard(el);
});
document.addEventListener('focusin', e => {
  const el = e.target.closest && e.target.closest('.reagent');
  if (el) showReagentCard(el);
});
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-close]')) { hideReagentCard(); return; }
  const el = e.target.closest && e.target.closest('.reagent');
  if (el) { showReagentCard(el); return; }
  if (!(e.target.closest && e.target.closest('#reagentCard'))) hideReagentCard();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hideReagentCard();
});
window.addEventListener('scroll', () => {
  if (!reagentCard || reagentCard.hidden || !activeReagentEl) return;
  const rect = activeReagentEl.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) { hideReagentCard(); return; }
  positionReagentCard(activeReagentEl);
}, true);

/* 实验知识库：自定义实验选择器（面板固定在控件下方，不随原生弹层偏移） */
let kbPickerProtocols = [];
let kbPickerOpen = false;

function renderKbPicker(filter = '') {
  const list = $('#kbPickerList');
  if (!list) return;
  const kw = String(filter).trim().toLowerCase();
  const items = kbPickerProtocols.filter(p =>
    !kw || p.name.toLowerCase().includes(kw) || String(p.short || '').toLowerCase().includes(kw));
  const groups = new Map();
  items.forEach(p => {
    const g = (p.category || '').split(' · ')[0] || '其他';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(p);
  });
  const current = $('#kbProtocolSelect') ? $('#kbProtocolSelect').value : '';
  list.innerHTML = groups.size
    ? [...groups.entries()].map(([g, arr]) =>
        `<div class="kb-picker-group">${esc(g)}</div>` + arr.map(p =>
          `<button type="button" class="kb-picker-item${p.id === current ? ' active' : ''}" data-id="${esc(p.id)}"><span>${esc(p.name)}</span><span class="kb-picker-meta">${p.stepCount} 步 · ${p.pitfallCount} 处易错</span></button>`).join('')
      ).join('')
    : '<div class="kb-picker-empty">没有匹配的实验</div>';
}

function updateKbPickerLabel(id) {
  const p = kbPickerProtocols.find(x => x.id === id);
  const label = $('#kbPickerLabel');
  if (label) label.textContent = p ? `${p.name}（${p.stepCount} 步）` : '选择实验';
}

function setKbPickerOpen(open) {
  const panel = $('#kbPickerPanel');
  if (!panel) return;
  panel.hidden = !open;
  kbPickerOpen = !!open;
  if (open) {
    const search = $('#kbPickerSearch');
    if (search) { search.value = ''; renderKbPicker(); search.focus(); }
  }
}

async function selectProtocol(id) {
  const sel = $('#kbProtocolSelect');
  if (!sel || !id) return;
  sel.value = id;
  updateKbPickerLabel(id);
  setKbPickerOpen(false);
  await renderProtocol(id);
}
window.__selectProtocol = selectProtocol;

async function loadProtocolList() {
  try {
    const { protocols } = await api('/api/protocols');
    const sel = $('#kbProtocolSelect');
    const current = sel.value;
    const totalSteps = protocols.reduce((n, p) => n + p.stepCount, 0);
    const countEl = $('#kbProtocolCount');
    if (countEl) countEl.textContent = `共 ${protocols.length} 个实验 · ${totalSteps} 个步骤`;
    sel.innerHTML = '<option value="">选择实验</option>' +
      protocols.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    kbPickerProtocols = protocols;
    renderKbPicker();
    const nextId = protocols.some(p => p.id === current) ? current : (protocols[0] && protocols[0].id);
    if (nextId) {
      sel.value = nextId;
      updateKbPickerLabel(nextId);
      // 视图切换时已回到顶部，这里不再触发回顶，避免打断「跳转到指定步骤」
      await renderProtocol(nextId, { keepScroll: true });
    }
  } catch (e) { toast('知识库加载失败：' + e.message); }
}

async function renderProtocol(id, opts = {}) {
  try {
    const { protocol } = await api('/api/protocols/' + encodeURIComponent(id));
    kbCurrent = protocol;
    hideReagentCard();
    setReagentData(protocol.reagents || []);
    const ov = protocol.overview;
    const ovRows = [
      ['实验目的', ov.objective || '—', true],
      ['实验原理', ov.principle, true],
      ['适用场景', ov.application, true],
      ['起始材料', ov.input, false],
      ['产物', ov.output, false],
      ['预计耗时', ov.duration, false],
      ['参考产量', ov.yield, false]
    ].map(([label, text, full]) => `<div class="kb-ov-item${full ? ' full' : ''}"><div class="kb-ov-label">${esc(label)}</div><div class="kb-ov-text">${esc(text)}</div></div>`).join('');

    const specs = `<table class="kb-specs"><thead><tr><th>质控指标</th><th>参考范围</th><th>说明</th></tr></thead><tbody>${protocol.keySpecs.map(s => `<tr><td>${esc(s.label)}</td><td class="spec-val">${esc(s.value)}</td><td>${esc(s.note)}</td></tr>`).join('')}</tbody></table>`;

    const levelText = { critical: '高危', high: '高', medium: '中', low: '低' };
    const interpText = { ok: '正常', warn: '注意', bad: '异常', info: '说明' };
    const steps = protocol.steps.map(s => {
      const pitfalls = s.pitfalls.map(p => `<div class="kb-pitfall ${p.level}"><div class="kb-pitfall-head"><span class="kb-pitfall-level">${levelText[p.level] || p.level}</span><span class="kb-pitfall-title">${linkReagents(p.title)}</span></div><div class="kb-pitfall-row"><strong>后果：</strong>${linkReagents(p.consequence)}</div><div class="kb-pitfall-row fix"><strong>规避：</strong>${linkReagents(p.fix)}</div></div>`).join('');
      const substeps = (s.substeps || []).map(x => `<li>${linkReagents(x)}</li>`).join('');
      const params = (s.params || []).map(p => `<div class="kb-param"><div class="kb-param-label">${linkReagents(p.label)}</div><div class="kb-param-value">${linkReagents(p.value)}</div></div>`).join('');
      const checkpoints = (s.checkpoints || []).map(x => `<li>${linkReagents(x)}</li>`).join('');
      const interpRows = s.interpretation ? (s.interpretation.rows || []).map(r => `<tr class="kb-interp-${r.status}"><td class="kb-interp-metric">${esc(r.metric)}</td><td class="kb-interp-range">${esc(r.range)}</td><td><span class="kb-interp-badge">${interpText[r.status] || '说明'}</span>${linkReagents(r.meaning)}</td><td>${linkReagents(r.action)}</td></tr>`).join('') : '';
      const interpretation = s.interpretation ? `<div class="kb-detail-section kb-interp-section">
            <div class="kb-detail-label">${esc(s.interpretation.title || '结果解读')}</div>
            <p class="kb-interp-intro">${esc(s.interpretation.intro || '')}</p>
            ${s.interpretation.order ? `<div class="kb-interp-order"><strong>判读顺序：</strong>${s.interpretation.order.map((x, i) => `<span>${i + 1}. ${esc(x)}</span>`).join('')}</div>` : ''}
            <div class="kb-interp-wrap"><table class="kb-interp"><thead><tr><th>指标</th><th>读数</th><th>解读</th><th>建议处理</th></tr></thead><tbody>${interpRows}</tbody></table></div>
            ${s.interpretation.note ? `<p class="kb-interp-note">${linkReagents(s.interpretation.note)}</p>` : ''}
          </div>` : '';
      return `<div class="kb-step">
        <div class="kb-step-head">
          <span class="kb-step-no">${s.no}</span>
          <div class="kb-step-titles"><div class="kb-step-phase">${esc(s.phase)}</div><div class="kb-step-title">${linkReagents(s.title)}</div></div>
          <span class="kb-step-pitfall-count">${s.pitfalls.length} 处易错</span>
          <span class="kb-chevron">▼</span>
        </div>
        <div class="kb-step-body">
          <div class="kb-op-summary"><div class="kb-op-label">本步操作</div><div class="kb-op-text">${linkReagents(s.summary || s.detail)}</div></div>
          <div class="kb-purpose"><div class="kb-purpose-label">这一步的作用</div><div class="kb-purpose-text">${linkReagents(s.purpose)}</div></div>
          ${interpretation}
          <button class="kb-detail-toggle" type="button">▸ 显示详细步骤</button>
          <div class="kb-detail-body">
            ${s.detail ? `<div class="kb-detail-intro">${linkReagents(s.detail)}</div>` : ''}
            ${substeps ? `<div class="kb-detail-section"><div class="kb-detail-label">详细操作步骤</div><ol class="kb-substeps">${substeps}</ol></div>` : ''}
            ${params ? `<div class="kb-detail-section"><div class="kb-detail-label">关键参数</div><div class="kb-param-grid">${params}</div></div>` : ''}
            ${checkpoints ? `<div class="kb-detail-section"><div class="kb-detail-label">观察与判定</div><ul class="kb-checkpoints">${checkpoints}</ul></div>` : ''}
          </div>
          <div class="kb-pitfalls"><div class="kb-pitfalls-title">易出现失误之处</div>${pitfalls}</div>
        </div>
      </div>`;
    }).join('');

    const refs = `<ul class="kb-refs">${protocol.references.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`;

    $('#kbContent').innerHTML = `
      <div class="panel">
        <div class="panel-head"><h2>${esc(protocol.name)}</h2><span class="muted">${esc(protocol.category)}</span></div>
        <div class="kb-overview">${ovRows}</div>
      </div>
      <div class="panel">
        <div class="panel-head"><h2>关键质控指标</h2></div>
        ${specs}
      </div>
      <div class="panel">
        <div class="panel-head"><h2>标准操作步骤（${protocol.steps.length} 步）</h2><span class="head-hint">点击步骤展开 · 试剂名称可悬停查看知识卡 · 详细步骤默认隐藏 · 易错点已标注</span></div>
        ${steps}
      </div>
      <div class="panel"><div class="panel-head"><h2>参考依据</h2></div>${refs}
        <p class="disclaimer">本知识库为通用参考流程，用于演示与培训；具体体积、离心力与时间以所用试剂盒说明书及实验室 SOP 为准。</p>
      </div>`;

    // 步骤头点击展开/收起
    $$('#kbContent .kb-step-head').forEach(h => h.addEventListener('click', () => h.parentElement.classList.toggle('open')));
    // 细节显示/隐藏
    $$('#kbContent .kb-detail-toggle').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const body = b.nextElementSibling;
      const show = body.classList.toggle('show');
      b.textContent = show ? '▾ 隐藏详细步骤' : '▸ 显示详细步骤';
    }));
    applyPitfallVisibility();
    // 切换实验后回到知识库顶部，避免停留在上一个实验的滚动位置
    if (!opts.keepScroll && $('#view-protocol').classList.contains('active') && window.scrollY > 24) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } catch (e) { toast('知识库渲染失败：' + e.message); }
}

function applyPitfallVisibility() {
  $$('#kbContent .kb-pitfalls').forEach(el => el.classList.toggle('hidden', kbPitfallsHidden));
}

$('#kbPickerTrigger').addEventListener('click', e => { e.stopPropagation(); setKbPickerOpen(!kbPickerOpen); });
$('#kbPickerSearch').addEventListener('input', e => renderKbPicker(e.target.value));
$('#kbPickerList').addEventListener('click', e => {
  const item = e.target.closest('.kb-picker-item');
  if (item) selectProtocol(item.dataset.id);
});
document.addEventListener('click', e => {
  if (kbPickerOpen && !e.target.closest('#kbPicker')) setKbPickerOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && kbPickerOpen) setKbPickerOpen(false);
});
$('#kbExpandAll').addEventListener('click', () => {
  $$('#kbContent .kb-step').forEach(s => s.classList.add('open'));
  $$('#kbContent .kb-detail-body').forEach(b => b.classList.add('show'));
  $$('#kbContent .kb-detail-toggle').forEach(b => b.textContent = '▾ 隐藏详细步骤');
});
$('#kbCollapseAll').addEventListener('click', () => {
  $$('#kbContent .kb-step').forEach(s => s.classList.remove('open'));
  $$('#kbContent .kb-detail-body').forEach(b => b.classList.remove('show'));
  $$('#kbContent .kb-detail-toggle').forEach(b => b.textContent = '▸ 显示详细步骤');
});
$('#kbTogglePitfalls').addEventListener('click', e => {
  kbPitfallsHidden = !kbPitfallsHidden;
  applyPitfallVisibility();
  const btn = e.currentTarget;
  btn.textContent = kbPitfallsHidden ? '显示易错点' : '隐藏易错点';
  btn.classList.toggle('active', kbPitfallsHidden);
  btn.setAttribute('aria-pressed', kbPitfallsHidden ? 'true' : 'false');
  // 易错点在步骤展开后才可见，这里用提示条说明当前状态与数量
  const total = document.querySelectorAll('#kbContent .kb-pitfall').length;
  toast(kbPitfallsHidden
    ? `已隐藏全部易错点（${total} 处），展开步骤后也不再显示`
    : `已显示全部易错点（${total} 处）`);
});

/* ===== 实验问答 ===== */
const qaState = { messages: [], context: null, busy: false, inited: false, quick: [], generation: 0 };

const QA_CONF = { high: '高匹配', medium: '中等匹配', low: '低匹配' };

function qaWelcome() {
  return {
    role: 'bot',
    welcome: true,
    data: {
      headline: '我是实验问答助手',
      intentLabel: '使用说明',
      confidence: 'high',
      blocks: [
        { type: 'lead', text: '实验问答助手', sub: '问实验细节、参数、判定与异常原因，回答都带来源' },
        { type: 'para', title: '怎么问', text: '可直接输入问题，或从下方推荐问题开始。涉及具体步骤时，回答会给出「实验名 · 第 N 步」的来源，点击即可跳到知识库核对。' },
        { type: 'cards', items: [
          { title: '问原理', desc: '这一步为什么这么做、不加会怎样', ask: '无内毒素质粒小提中 P2 裂解液的作用是什么？' },
          { title: '问参数', desc: '加多少、孵育多久、范围是多少', ask: 'Ni-NTA 纯化洗脱咪唑用多少浓度？' },
          { title: '问排查', desc: '指标偏低或异常，可能是什么原因', ask: 'SEC-HPLC 聚集体偏高怎么排查？' }
        ] },
        { type: 'note', text: '仅检索本机实验知识库，不联网、不调用外部大模型；知识库没有覆盖的内容会直接说明，不做猜测。' }
      ],
      sources: [],
      followups: []
    }
  };
}

async function initQa() {
  if (!qaState.inited) {
    qaState.inited = true;
    qaState.messages = [qaWelcome()];
    renderQaThread();
  }
  if (qaState.quick.length) { fillQaScope(); return; }
  try {
    const data = await api('/api/qa/suggestions');
    qaState.quick = data.quick || [];
    qaState.protocols = data.protocols || [];
    fillQaScope();
    const c = data.coverage || {};
    const badge = $('#qaCoverage');
    if (badge && c.protocols) badge.textContent = `可检索 ${c.protocols} 个实验 · ${c.steps} 个步骤 · ${c.reagents} 种试剂`;
    const statP = $('#qaStatProtocols'), statS = $('#qaStatSteps'), statR = $('#qaStatReagents');
    if (statP && c.protocols) statP.textContent = c.protocols;
    if (statS && c.steps) statS.textContent = c.steps;
    if (statR && c.reagents) statR.textContent = c.reagents;
    renderQaQuick();
  } catch (e) {
    const badge = $('#qaCoverage');
    if (badge) badge.textContent = '知识范围加载失败';
  }
}

function fillQaScope() {
  if (!qaState.protocols) return;
  const options = '<option value="">全部实验</option>' +
    qaState.protocols.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  for (const id of ['#qaScope']) {
    const sel = $(id);
    if (sel && sel.options.length <= 1) sel.innerHTML = options;
  }
}

/** 两处范围选择共用一份状态，保持同步 */
function setQaScope(id, notify = true) {
  qaState.context = { ...(qaState.context || {}), protocolId: id };
  for (const selId of ['#qaScope']) {
    const el = $(selId);
    if (el && el.value !== id) el.value = id;
  }
  const name = id ? (qaState.protocols || []).find(p => p.id === id)?.name || '当前实验' : '全部实验';
  const hint = $('#qaScopeHint');
  if (hint) hint.textContent = id
    ? `仅从《${name}》的步骤、质控指标与诊断规则中回答`
    : '回答来自本地知识库检索，可点击来源跳到对应步骤';
  if (notify) toast(`问答范围：${name}`);
}

function renderQaQuick() {
  const box = $('#qaQuick');
  if (!box) return;
  if (!qaState.quick.length) { box.innerHTML = '<span class="qa-quick-empty">暂无推荐问题</span>'; return; }
  box.innerHTML = qaState.quick.map(q => `<button class="qa-chip" type="button" data-ask="${esc(q)}">${esc(q)}</button>`).join('');
}

/** 列表项里的「建议」单独成行，避免长句挤成一段 */
function qaListHtml(items) {
  return (items || []).filter(Boolean).map(x => {
    const text = String(x);
    const m = text.match(/^(.*?)[\s；;|｜,，]+建议[：:]\s*(.*)$/s);
    if (m) {
      return `<li><span class="qa-list-main">${esc(m[1])}</span><span class="qa-list-advice">建议：${esc(m[2])}</span></li>`;
    }
    return `<li><span class="qa-list-main">${esc(text)}</span></li>`;
  }).join('');
}

function qaBlockHtml(b) {
  if (!b) return '';
  if (b.type === 'lead') return `<div class="qa-headline">${esc(b.text)}</div>${b.sub ? `<div class="qa-lead-sub">${esc(b.sub)}</div>` : ''}`;
  if (b.type === 'para') return `<div class="qa-block"><div class="qa-block-title">${esc(b.title)}</div><div class="qa-block-text">${esc(b.text)}</div></div>`;
  if (b.type === 'list') {
    const items = (b.items || []).filter(Boolean);
    if (!items.length) return '';
    return `<div class="qa-block"><div class="qa-block-title">${esc(b.title)}</div><ul class="qa-list">${qaListHtml(items)}</ul></div>`;
  }
  if (b.type === 'cards') {
    const items = (b.items || []).filter(Boolean);
    if (!items.length) return '';
    return `<div class="qa-cards">${items.map(c => `<button class="qa-card" type="button" data-ask="${esc(c.ask || '')}"><div class="qa-card-t">${esc(c.title)}</div><div class="qa-card-d">${esc(c.desc)}</div></button>`).join('')}</div>`;
  }
  if (b.type === 'note') return `<div class="qa-note">${esc(b.text)}</div>`;
  return '';
}

function qaAnswerHtml(data) {
  const sources = (data.sources || []).length
    ? `<div class="qa-sources"><span class="qa-sources-label">来源</span>${data.sources.map(s => `<button class="qa-source" type="button" data-protocol="${esc(s.protocolId || '')}" data-step="${s.stepNo == null ? '' : s.stepNo}">${esc(s.label)}</button>`).join('')}</div>`
    : '';
  const followups = (data.followups || []).length
    ? `<div class="qa-followups">${data.followups.map(f => `<button class="qa-chip" type="button" data-ask="${esc(f)}">${esc(f)}</button>`).join('')}</div>`
    : '';
  return `<div class="qa-answer">
    <div class="qa-answer-head">
      <span class="qa-intent">${esc(data.intentLabel || '综合说明')}</span>
      <span class="qa-conf ${esc(data.confidence || 'medium')}">${esc(QA_CONF[data.confidence] || '中等匹配')}</span>
    </div>
    ${(data.blocks || []).map(qaBlockHtml).join('')}
    ${sources}
    ${followups}
  </div>`;
}

function renderQaThread() {
  const box = $('#qaThread');
  if (!box) return;
  box.innerHTML = qaState.messages.map(m => m.role === 'user'
    ? `<div class="qa-msg user"><div class="qa-bubble">${esc(m.text)}</div></div>`
    : `<div class="qa-msg bot">${qaAnswerHtml(m.data)}</div>`).join('');
  if (qaState.busy) {
    box.insertAdjacentHTML('beforeend', '<div class="qa-msg bot"><div class="qa-answer"><div class="qa-typing"><span></span><span></span><span></span> 正在检索知识库…</div></div></div>');
  }
  box.scrollTop = box.scrollHeight;
  syncQaHero();
}

/** 首页欢迎区：对话开始后收起，清空对话后恢复 */
function syncQaHero() {
  const hero = $('#qaHero');
  if (!hero) return;
  const chatting = qaState.messages.some(m => m.role === 'user');
  hero.classList.toggle('hidden', chatting);
  const layout = document.querySelector('.qa-layout');
  if (layout) layout.classList.toggle('chatting', chatting);
}

async function askQa(question) {
  const q = String(question || '').trim();
  if (!q || qaState.busy) return;
  // 每次提问都有独立代数；清空对话后立即提升代数，让旧响应失效
  const generation = ++qaState.generation;
  // 在回复框的问题里只提到一个实验时，自动把它设为回答范围
  if (!qaState.context?.protocolId) {
    const named = (qaState.protocols || []).filter(p => q.includes(p.name));
    if (named.length === 1) setQaScope(named[0].id, false);
  }
  qaState.busy = true;
  // 首次提问后收起欢迎卡片，让对话更聚焦
  if (qaState.messages[0] && qaState.messages[0].welcome) qaState.messages.shift();
  qaState.messages.push({ role: 'user', text: q });
  renderQaThread();
  const input = $('#qaInput');
  if (input) { input.value = ''; input.style.height = 'auto'; }
  try {
    const data = await api('/api/qa', { method: 'POST', body: { question: q, context: qaState.context || {} } });
    if (generation !== qaState.generation) return;
    qaState.context = data.context || qaState.context;
    qaState.messages.push({ role: 'bot', data });
  } catch (e) {
    if (generation !== qaState.generation) return;
    qaState.messages.push({
      role: 'bot',
      data: {
        headline: '请求失败',
        intentLabel: '错误',
        confidence: 'low',
        blocks: [{ type: 'note', text: e.message }],
        sources: [],
        followups: []
      }
    });
  } finally {
    if (generation === qaState.generation) {
      qaState.busy = false;
      renderQaThread();
    }
  }
}

async function openProtocolStep(protocolId, stepNo) {
  switchView('protocol');
  try {
    await loadProtocolList();
    const sel = $('#kbProtocolSelect');
    if (protocolId && sel.value !== protocolId) {
      sel.value = protocolId;
      await renderProtocol(protocolId, { keepScroll: true });
    }
    if (stepNo) {
      const step = document.querySelectorAll('#kbContent .kb-step')[Number(stepNo) - 1];
      if (step) {
        step.classList.add('open');
        step.scrollIntoView({ behavior: 'smooth', block: 'center' });
        step.classList.add('flash');
        setTimeout(() => step.classList.remove('flash'), 1800);
      }
    }
  } catch (e) { toast('打开知识库失败：' + e.message); }
}

$('#qaThread').addEventListener('click', e => {
  const chip = e.target.closest('[data-ask]');
  if (chip) { askQa(chip.dataset.ask); return; }
  const src = e.target.closest('.qa-source');
  if (src) { openProtocolStep(src.dataset.protocol, src.dataset.step); }
});
$('#qaHero').addEventListener('click', e => {
  const btn = e.target.closest('[data-goto]');
  if (btn) switchView(btn.dataset.goto);
});
$('#qaQuick').addEventListener('click', e => {
  const chip = e.target.closest('[data-ask]');
  if (chip) askQa(chip.dataset.ask);
});
$('#qaSend').addEventListener('click', () => askQa($('#qaInput').value));
$('#qaInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    askQa(e.target.value);
  }
});
$('#qaInput').addEventListener('input', e => {
  e.target.style.height = 'auto';
  e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
});
$('#qaScope').addEventListener('change', e => setQaScope(e.target.value));

$('#qaClear').addEventListener('click', () => {
  qaState.generation++;
  qaState.busy = false;
  qaState.messages = [qaWelcome()];
  qaState.context = null;
  setQaScope('', false);
  renderQaThread();
});

(async function init() {
  try {
    document.querySelector('[name="date"]').value = new Date().toISOString().slice(0, 10);
    // 统一替换原生下拉，避免弹层位置漂移
    ['#fCategory', '#fType', '#filterType', '#qaScope'].forEach(id => enhanceSelect($(id)));
    await loadTypes();
    // 首页为实验问答；数据中心统计在后台预热，切换时无需等待
    switchView('qa');
    loadDashboard().catch(() => {});
  } catch (e) { toast('初始化失败：' + e.message); }
})();

/* ===== 细胞图鉴 =====
 * 按培养方式（贴壁 / 悬浮 / 半贴壁）与用途收录常用细胞系，
 * 每张卡片给出镜下形态与传代时机，点开为完整知识卡。
 */
const cellState = { cells: [], groups: [], group: '', keyword: '', loaded: false };

function adherenceFamily(a) {
  const s = String(a || '');
  if (s.includes('悬浮') && s.includes('贴壁')) return '半贴壁 / 悬浮';
  if (s.includes('悬浮')) return '悬浮';
  return '贴壁';
}
function cellTagClass(family) {
  return family === '悬浮' ? 'susp' : (family === '半贴壁 / 悬浮' ? 'mixed' : 'adh');
}

async function loadCellData() {
  if (cellState.loaded) return;
  const data = await api('/api/cells');
  cellState.cells = data.cells || [];
  cellState.groups = data.groups || ['贴壁', '悬浮', '半贴壁 / 悬浮'];
  cellState.loaded = true;
}

function renderCellFilters() {
  const box = $('#cellFilters');
  if (!box) return;
  const items = [{ label: '全部', value: '' }, ...cellState.groups.map(g => ({ label: g, value: g }))];
  box.innerHTML = items.map(it => {
    const n = it.value ? cellState.cells.filter(c => adherenceFamily(c.adherence) === it.value).length : cellState.cells.length;
    return `<button type="button" class="cell-filter${cellState.group === it.value ? ' active' : ''}" data-group="${esc(it.value)}">${esc(it.label)}<span class="cell-filter-n">${n}</span></button>`;
  }).join('');
}

function cellMatches(c) {
  if (cellState.group && adherenceFamily(c.adherence) !== cellState.group) return false;
  const kw = cellState.keyword.trim().toLowerCase();
  if (!kw) return true;
  const hay = [c.name, c.alias, c.cn, c.species, c.tissue, c.shape, (c.uses || []).join(' '), c.medium]
    .join(' ').toLowerCase();
  return hay.includes(kw);
}

function renderCellGrid() {
  const box = $('#cellGrid');
  if (!box) return;
  const list = cellState.cells.filter(cellMatches);
  const hint = $('#cellCountHint');
  if (hint) {
    hint.textContent = `共 ${cellState.cells.length} 个细胞系` +
      (cellState.group ? ` · ${cellState.group} ${list.length} 个` : '') +
      (cellState.keyword ? ` · 命中 ${list.length} 个` : '');
  }
  if (!list.length) {
    box.innerHTML = '<div class="empty">没有匹配的细胞，换个关键词或切换培养方式试试。</div>';
    return;
  }
  box.innerHTML = list.map(c => {
    const fam = adherenceFamily(c.adherence);
    return `<button type="button" class="cell-card" data-cell="${esc(c.id)}" aria-label="查看 ${esc(c.name)} 细胞知识卡">
      <div class="cell-card-top">
        <span class="cell-card-name">${esc(c.name)}</span>
        <span class="cell-tag ${cellTagClass(fam)}">${esc(fam)}</span>
      </div>
      <div class="cell-card-alias">${esc(c.alias || '')}</div>
      <div class="cell-card-cn">${esc(c.cn)}</div>
      <div class="cell-card-line"><span class="cell-card-label">镜下</span><span>${esc(c.shape)}</span></div>
      <div class="cell-card-line"><span class="cell-card-label">传代</span><span>${esc(c.confluence)} 汇合 · ${esc(c.split)}</span></div>
      <div class="cell-card-foot">
        <span>${esc(c.species.split(' ')[0])} · ${esc(c.bsl)}</span>
        <span class="cell-card-more">知识卡 →</span>
      </div>
    </button>`;
  }).join('');
}

async function renderCellAtlas() {
  const box = $('#cellGrid');
  try {
    await loadCellData();
  } catch (e) {
    if (box) box.innerHTML = `<div class="empty">细胞图鉴载入失败：${esc(e.message)}</div>`;
    return;
  }
  renderCellFilters();
  renderCellGrid();
}

function cellField(label, value) {
  if (!value) return '';
  return `<div class="cell-field"><div class="cell-field-label">${esc(label)}</div><div class="cell-field-value">${esc(value)}</div></div>`;
}

function cellDetailHtml(c) {
  const fam = adherenceFamily(c.adherence);
  const uses = (c.uses || []).map(u => `<span class="cell-use">${esc(u)}</span>`).join('');
  return `<div class="op-modal-card cell-modal-card" role="dialog" aria-modal="true" aria-label="${esc(c.name)} 细胞知识卡">
    <button type="button" class="op-modal-close" data-cell-close aria-label="关闭">×</button>
    <div class="cell-modal-head">
      <div>
        <div class="cell-modal-name">${esc(c.name)}<span class="cell-tag ${cellTagClass(fam)}">${esc(fam)}</span></div>
        <div class="cell-modal-alias">${esc(c.alias || '')}</div>
        <div class="cell-modal-cn">${esc(c.cn)}</div>
      </div>
    </div>
    <div class="cell-modal-body">
      <div class="cell-fields">
        ${cellField('种属', c.species)}
        ${cellField('组织来源', c.tissue)}
        ${cellField('细胞类型', c.kind)}
        ${cellField('镜下形态', c.shape)}
        ${cellField('传代时机', c.confluence + ' 汇合')}
        ${cellField('传代比例', c.split)}
        ${cellField('消化条件', c.enzyme)}
        ${cellField('培养基', c.medium)}
        ${cellField('倍增时间', c.doubling)}
        ${cellField('生物安全', c.bsl)}
      </div>
      <div class="cell-section">形态特性</div>
      <p class="cell-text">${esc(c.features)}</p>
      <div class="cell-section">典型用途</div>
      <div class="cell-uses">${uses}</div>
      <div class="op-tip"><strong>操作注意</strong>${esc(c.notes)}</div>
      <p class="cell-disclaimer">以上为公开细胞库（ATCC / ECACC / DSMZ / 中科院细胞库）说明书与通用培养手册的常规参考值，实际传代比例与消化时间以本实验室 SOP 与该细胞株证明文件为准。</p>
    </div>
  </div>`;
}

function openCellDetail(id) {
  const c = cellState.cells.find(x => x.id === id);
  if (!c) return;
  let modal = document.getElementById('cellModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cellModal';
    modal.className = 'op-modal';
    modal.hidden = true;
    document.body.appendChild(modal);
  }
  modal.innerHTML = '<div class="op-modal-mask" data-cell-close></div>' + cellDetailHtml(c);
  modal.hidden = false;
  document.body.classList.add('op-modal-open');
  modal.querySelector('.op-modal-close')?.focus();

  const close = () => {
    modal.hidden = true;
    document.body.classList.remove('op-modal-open');
    document.removeEventListener('keydown', onKey);
    const card = document.querySelector(`.cell-card[data-cell="${id}"]`);
    if (card) card.focus();
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  modal.addEventListener('click', e => { if (e.target.closest('[data-cell-close]')) close(); });
  document.addEventListener('keydown', onKey);
}

document.addEventListener('click', e => {
  const filter = e.target.closest && e.target.closest('.cell-filter');
  if (filter && !filter.hasAttribute('data-microbe-filter')) {
    cellState.group = filter.dataset.group || '';
    renderCellFilters();
    renderCellGrid();
    return;
  }
  const card = e.target.closest && e.target.closest('.cell-card[data-cell]');
  if (card) openCellDetail(card.dataset.cell);
});

document.addEventListener('keydown', e => {
  const card = e.target.closest && e.target.closest('.cell-card[data-cell]');
  if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openCellDetail(card.dataset.cell); }
});

(() => {
  const search = document.getElementById('cellSearch');
  if (!search) return;
  search.addEventListener('input', () => {
    cellState.keyword = search.value || '';
    renderCellGrid();
  });
})();

/* ===== 菌种图鉴 =====
 * 先按细菌 / 真菌分类，再按专性需氧 / 兼性厌氧 / 专性厌氧筛选；
 * 每张卡片给出形态、需氧类型与发酵 / 代谢机制，点开为完整知识卡。
 */
const microbeState = {
  microbes: [], groups: [], oxygenGroups: [],
  group: '', oxygen: '', keyword: '', loaded: false
};

function microbeTagClass(group) {
  return group === '真菌' ? 'fungi' : 'bacteria';
}

async function loadMicrobeData() {
  if (microbeState.loaded) return;
  const data = await api('/api/microbes');
  microbeState.microbes = data.microbes || [];
  microbeState.groups = data.groups || ['细菌', '真菌'];
  microbeState.oxygenGroups = data.oxygenGroups || ['专性需氧', '兼性厌氧', '专性厌氧'];
  microbeState.loaded = true;
}

function microbeMatches(m, override = {}) {
  const group = override.group !== undefined ? override.group : microbeState.group;
  const oxygen = override.oxygen !== undefined ? override.oxygen : microbeState.oxygen;
  if (group && m.group !== group) return false;
  if (oxygen && m.oxygenGroup !== oxygen) return false;
  const kw = microbeState.keyword.trim().toLowerCase();
  if (!kw) return true;
  const hay = [
    m.name, m.latin, m.group, m.subgroup, m.stain, m.oxygen,
    m.shape, m.features, m.mechanism, m.products, m.medium, (m.uses || []).join(' '), m.notes
  ].join(' ').toLowerCase();
  return hay.includes(kw);
}

function microbeFilterButtons(kind, items, current, count) {
  return items.map(it => `<button type="button" class="cell-filter microbe-filter${current === it.value ? ' active' : ''}" data-microbe-filter="${kind}" data-value="${esc(it.value)}" aria-pressed="${current === it.value}">${esc(it.label)}<span class="cell-filter-n">${count(it.value)}</span></button>`).join('');
}

function renderMicrobeFilters() {
  const groupBox = $('#microbeGroupFilters');
  const oxygenBox = $('#microbeOxygenFilters');
  if (!groupBox || !oxygenBox) return;
  const groupItems = [{ label: '全部', value: '' }, ...microbeState.groups.map(g => ({ label: g, value: g }))];
  const oxygenItems = [{ label: '全部', value: '' }, ...microbeState.oxygenGroups.map(g => ({ label: g, value: g }))];
  groupBox.innerHTML = microbeFilterButtons('group', groupItems, microbeState.group,
    value => microbeState.microbes.filter(m => microbeMatches(m, { group: value })).length);
  oxygenBox.innerHTML = microbeFilterButtons('oxygen', oxygenItems, microbeState.oxygen,
    value => microbeState.microbes.filter(m => microbeMatches(m, { oxygen: value })).length);
}

function renderMicrobeGrid() {
  const box = $('#microbeGrid');
  if (!box) return;
  const list = microbeState.microbes.filter(m => microbeMatches(m));
  const hint = $('#microbeCountHint');
  if (hint) {
    hint.textContent = `共 ${microbeState.microbes.length} 个菌种` +
      (microbeState.group ? ` · ${microbeState.group} ${list.length} 个` : '') +
      (microbeState.oxygen ? ` · ${microbeState.oxygen} ${list.length} 个` : '') +
      (microbeState.keyword ? ` · 命中 ${list.length} 个` : '');
  }
  if (!list.length) {
    box.innerHTML = '<div class="empty">没有匹配的菌种，换个关键词或切换分类 / 需氧类型试试。</div>';
    return;
  }
  box.innerHTML = list.map(m => `<button type="button" class="cell-card microbe-card" data-microbe="${esc(m.id)}" aria-label="查看 ${esc(m.name)} 菌种知识卡">
    <div class="cell-card-top">
      <span class="cell-card-name">${esc(m.name)}</span>
      <span class="cell-tag microbe-tag ${microbeTagClass(m.group)}">${esc(m.group)}</span>
    </div>
    <div class="cell-card-alias microbe-latin">${esc(m.latin)}</div>
    <div class="cell-card-cn">${esc(m.subgroup)}</div>
    <div class="cell-card-line"><span class="cell-card-label">需氧</span><span>${esc(m.oxygen)}</span></div>
    <div class="cell-card-line microbe-card-line"><span class="cell-card-label">机制</span><span>${esc(m.mechanism)}</span></div>
    <div class="cell-card-line"><span class="cell-card-label">产物</span><span>${esc(m.products)}</span></div>
    <div class="cell-card-foot">
      <span>${esc(m.stain)}</span>
      <span class="cell-card-more">知识卡 →</span>
    </div>
  </button>`).join('');
}

async function renderMicrobeAtlas() {
  const box = $('#microbeGrid');
  try {
    await loadMicrobeData();
  } catch (e) {
    if (box) box.innerHTML = `<div class="empty">菌种图鉴载入失败：${esc(e.message)}</div>`;
    return;
  }
  renderMicrobeFilters();
  renderMicrobeGrid();
}

function microbeField(label, value) {
  if (!value) return '';
  return `<div class="cell-field"><div class="cell-field-label">${esc(label)}</div><div class="cell-field-value">${esc(value)}</div></div>`;
}

function microbeDetailHtml(m) {
  const uses = (m.uses || []).map(u => `<span class="cell-use">${esc(u)}</span>`).join('');
  return `<div class="op-modal-card cell-modal-card microbe-modal-card" role="dialog" aria-modal="true" aria-label="${esc(m.name)} 菌种知识卡">
    <button type="button" class="op-modal-close" data-microbe-close aria-label="关闭">×</button>
    <div class="cell-modal-head">
      <div>
        <div class="cell-modal-name">${esc(m.name)}<span class="cell-tag microbe-tag ${microbeTagClass(m.group)}">${esc(m.group)}</span></div>
        <div class="cell-modal-alias microbe-latin">${esc(m.latin)}</div>
        <div class="cell-modal-cn">${esc(m.subgroup)}</div>
      </div>
    </div>
    <div class="cell-modal-body">
      <div class="cell-fields">
        ${microbeField('分类', m.group)}
        ${microbeField('革兰染色 / 细胞类型', m.stain)}
        ${microbeField('需氧类型', m.oxygen)}
        ${microbeField('培养温度', m.temperature)}
        ${microbeField('培养 pH', m.ph)}
        ${microbeField('常用培养基', m.medium)}
        ${microbeField('生物安全', m.bsl)}
        ${microbeField('主要产物', m.products)}
      </div>
      <div class="cell-section">形态与特性</div>
      <p class="cell-text">${esc(m.shape)}。${esc(m.features)}</p>
      <div class="cell-section">发酵 / 代谢机制</div>
      <p class="cell-text">${esc(m.mechanism)}</p>
      <div class="cell-section">典型用途</div>
      <div class="cell-uses">${uses}</div>
      <div class="op-tip"><strong>操作注意</strong>${esc(m.notes)}</div>
      <p class="cell-disclaimer">工业上的“发酵”常泛指微生物培养与转化，可以是有氧过程；生理学上的“发酵”才专指不依赖外源电子受体的厌氧产能途径。菌株差异通常大于种间差异，实际培养条件、生物安全等级和废弃物处理以菌株说明书、本实验室 SOP 与机构风险评估为准。</p>
    </div>
  </div>`;
}

function openMicrobeDetail(id) {
  const m = microbeState.microbes.find(x => x.id === id);
  if (!m) return;
  let modal = document.getElementById('microbeModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'microbeModal';
    modal.className = 'op-modal';
    modal.hidden = true;
    document.body.appendChild(modal);
  }
  modal.innerHTML = '<div class="op-modal-mask" data-microbe-close></div>' + microbeDetailHtml(m);
  modal.hidden = false;
  document.body.classList.add('op-modal-open');
  modal.querySelector('.op-modal-close')?.focus();

  const close = () => {
    modal.hidden = true;
    document.body.classList.remove('op-modal-open');
    document.removeEventListener('keydown', onKey);
    const card = document.querySelector(`.microbe-card[data-microbe="${id}"]`);
    if (card) card.focus();
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  // 使用 onclick 而不是重复 addEventListener，避免多次打开后累积旧关闭函数
  modal.onclick = e => { if (e.target.closest('[data-microbe-close]')) close(); };
  document.addEventListener('keydown', onKey);
}

document.addEventListener('click', e => {
  const filter = e.target.closest && e.target.closest('[data-microbe-filter]');
  if (filter) {
    const value = filter.dataset.value || '';
    if (filter.dataset.microbeFilter === 'group') microbeState.group = value;
    if (filter.dataset.microbeFilter === 'oxygen') microbeState.oxygen = value;
    renderMicrobeFilters();
    renderMicrobeGrid();
    return;
  }
  const card = e.target.closest && e.target.closest('.microbe-card[data-microbe]');
  if (card) openMicrobeDetail(card.dataset.microbe);
});

document.addEventListener('keydown', e => {
  const card = e.target.closest && e.target.closest('.microbe-card[data-microbe]');
  if (card && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    openMicrobeDetail(card.dataset.microbe);
  }
});

(() => {
  const search = document.getElementById('microbeSearch');
  if (!search) return;
  search.addEventListener('input', () => {
    microbeState.keyword = search.value || '';
    renderMicrobeFilters();
    renderMicrobeGrid();
  });
})();

/* ===== 作用机制图鉴 =====
 * 用结构化节点绘制 SVG 机制图：卡片显示缩略图，知识卡显示大图与分步解读。
 */
const mechanismState = { mechanisms: [], groups: [], group: '', keyword: '', loaded: false };
const MECH_COLORS = {
  '靶向治疗': '#2563EB',
  '免疫治疗': '#7C3AED',
  '核酸与基因': '#0D9488',
  '检测原理': '#D97706'
};

function mechanismColor(category) {
  return MECH_COLORS[category] || '#2563EB';
}

function mechIconSvg(type, cx, cy, color) {
  const open = `<g fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`;
  const close = '</g>';
  let body = '';
  if (type === 'ligand') {
    body = `<circle cx="${cx - 6}" cy="${cy}" r="8"/><circle cx="${cx + 10}" cy="${cy - 5}" r="4"/><circle cx="${cx + 10}" cy="${cy + 6}" r="3"/>`;
  } else if (type === 'antibody') {
    body = `<path d="M${cx} ${cy + 14} L${cx} ${cy - 2} L${cx - 11} ${cy - 13} M${cx} ${cy - 2} L${cx + 11} ${cy - 13}"/><circle cx="${cx - 12}" cy="${cy - 14}" r="2.5" fill="${color}"/><circle cx="${cx + 12}" cy="${cy - 14}" r="2.5" fill="${color}"/>`;
  } else if (type === 'receptor') {
    body = `<path d="M${cx - 18} ${cy + 13} H${cx + 18}"/><path d="M${cx - 10} ${cy - 11} V${cy + 1} Q${cx - 10} ${cy + 10} ${cx} ${cy + 10} Q${cx + 10} ${cy + 10} ${cx + 10} ${cy + 1} V${cy - 11}"/>`;
  } else if (type === 'cell') {
    body = `<circle cx="${cx}" cy="${cy}" r="15"/><circle cx="${cx + 2}" cy="${cy + 1}" r="6"/>`;
  } else if (type === 'tcell') {
    body = `<circle cx="${cx}" cy="${cy + 2}" r="14"/><path d="M${cx - 8} ${cy - 11} l-3 -6 M${cx} ${cy - 13} v-7 M${cx + 8} ${cy - 11} l3 -6"/>`;
  } else if (type === 'block') {
    body = `<circle cx="${cx}" cy="${cy}" r="14"/><path d="M${cx - 9} ${cy + 9} L${cx + 9} ${cy - 9}"/>`;
  } else if (type === 'signal') {
    body = `<path d="M${cx + 3} ${cy - 16} L${cx - 9} ${cy + 2} H${cx} L${cx - 3} ${cy + 16} L${cx + 10} ${cy - 4} H${cx + 1} Z" fill="${color}" fill-opacity=".18"/>`;
  } else if (type === 'payload') {
    body = `<path d="M${cx} ${cy - 15} L${cx + 14} ${cy} L${cx} ${cy + 15} L${cx - 14} ${cy} Z" fill="${color}" fill-opacity=".16"/>`;
  } else if (type === 'enzyme') {
    body = `<circle cx="${cx + 2}" cy="${cy}" r="13"/><path d="M${cx - 10} ${cy - 7} l8 7 l-8 7"/>`;
  } else if (type === 'virus') {
    body = `<circle cx="${cx}" cy="${cy}" r="11"/><path d="M${cx} ${cy - 11} v-5 M${cx} ${cy + 11} v5 M${cx - 11} ${cy} h-5 M${cx + 11} ${cy} h5 M${cx - 8} ${cy - 8} l-4 -4 M${cx + 8} ${cy - 8} l4 -4 M${cx - 8} ${cy + 8} l-4 4 M${cx + 8} ${cy + 8} l4 4"/>`;
  } else if (type === 'shield') {
    body = `<path d="M${cx} ${cy - 15} L${cx + 13} ${cy - 9} V${cy + 3} Q${cx + 13} ${cy + 12} ${cx} ${cy + 16} Q${cx - 13} ${cy + 12} ${cx - 13} ${cy + 3} V${cy - 9} Z"/><path d="M${cx - 5} ${cy} l4 4 l7 -8"/>`;
  } else if (type === 'lipid') {
    body = `<circle cx="${cx}" cy="${cy - 5}" r="7"/><path d="M${cx - 4} ${cy + 3} v9 M${cx + 4} ${cy + 3} v9"/>`;
  } else if (type === 'rna') {
    body = `<path d="M${cx - 16} ${cy - 9} Q${cx - 8} ${cy + 1} ${cx} ${cy - 9} T${cx + 16} ${cy - 9}"/><path d="M${cx - 16} ${cy + 7} Q${cx - 8} ${cy + 17} ${cx} ${cy + 7} T${cx + 16} ${cy + 7}"/>`;
  } else if (type === 'dna') {
    body = `<path d="M${cx - 12} ${cy - 15} Q${cx + 12} ${cy - 5} ${cx - 12} ${cy + 5} T${cx - 12} ${cy + 15}"/><path d="M${cx + 12} ${cy - 15} Q${cx - 12} ${cy - 5} ${cx + 12} ${cy + 5} T${cx + 12} ${cy + 15}"/><path d="M${cx - 8} ${cy - 9} h16 M${cx - 7} ${cy} h14 M${cx - 8} ${cy + 9} h16"/>`;
  } else if (type === 'gene') {
    body = `<rect x="${cx - 15}" y="${cy - 11}" width="30" height="22" rx="5"/><path d="M${cx - 8} ${cy - 4} h16 M${cx - 8} ${cy + 4} h10"/>`;
  } else {
    body = `<rect x="${cx - 15}" y="${cy - 12}" width="30" height="22" rx="4"/><path d="M${cx - 9} ${cy + 4} l6 -8 l5 5 l6 -8"/>`;
  }
  return open + body + close;
}

function mechanismDiagram(m, uid) {
  const color = mechanismColor(m.category);
  const nodes = m.nodes || [];
  const W = 920, H = 176, margin = 18, gap = 38, nodeY = 34, nodeH = 118;
  const nodeW = (W - margin * 2 - gap * (nodes.length - 1)) / nodes.length;
  const markerId = 'mech-arrow-' + uid;
  const arrows = nodes.slice(0, -1).map((_, i) => {
    const x1 = margin + i * (nodeW + gap) + nodeW + 7;
    const x2 = margin + (i + 1) * (nodeW + gap) - 7;
    return `<line x1="${x1}" y1="${nodeY + 53}" x2="${x2}" y2="${nodeY + 53}" stroke="${color}" stroke-width="2" marker-end="url(#${markerId})"/>`;
  }).join('');
  const boxes = nodes.map((n, i) => {
    const x = margin + i * (nodeW + gap);
    const cx = x + nodeW / 2;
    return `<g>
      <rect x="${x}" y="${nodeY}" width="${nodeW}" height="${nodeH}" rx="12" fill="var(--surface-alt)" stroke="${color}" stroke-opacity=".42"/>
      ${mechIconSvg(n.icon, cx, nodeY + 40, color)}
      <text x="${cx}" y="${nodeY + 78}" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="600">${esc(n.title)}</text>
      <text x="${cx}" y="${nodeY + 99}" text-anchor="middle" fill="var(--muted)" font-size="11">${esc(n.caption)}</text>
    </g>`;
  }).join('');
  return `<svg class="mech-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.name)}机制示意图">
    <defs><marker id="${markerId}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="${color}"/></marker></defs>
    ${arrows}${boxes}
  </svg>`;
}

async function loadMechanismData() {
  if (mechanismState.loaded) return;
  const data = await api('/api/mechanisms');
  mechanismState.mechanisms = data.mechanisms || [];
  mechanismState.groups = data.groups || [];
  mechanismState.loaded = true;
}

function mechanismMatches(m, group) {
  const g = group !== undefined ? group : mechanismState.group;
  if (g && m.category !== g) return false;
  const kw = mechanismState.keyword.trim().toLowerCase();
  if (!kw) return true;
  const hay = [
    m.name, m.alias, m.category, m.target, m.summary, m.outcome,
    (m.uses || []).join(' '),
    (m.nodes || []).map(n => n.title + ' ' + n.caption).join(' '),
    (m.steps || []).map(s => s.title + ' ' + s.detail).join(' ')
  ].join(' ').toLowerCase();
  return hay.includes(kw);
}

function renderMechanismFilters() {
  const box = $('#mechanismFilters');
  if (!box) return;
  const items = [{ label: '全部', value: '' }, ...mechanismState.groups.map(g => ({ label: g, value: g }))];
  box.innerHTML = items.map(it => {
    const n = mechanismState.mechanisms.filter(m => mechanismMatches(m, it.value)).length;
    return `<button type="button" class="mech-filter${mechanismState.group === it.value ? ' active' : ''}" data-mech-group="${esc(it.value)}" aria-pressed="${mechanismState.group === it.value}">${esc(it.label)}<span class="mech-filter-n">${n}</span></button>`;
  }).join('');
}

function renderMechanismGrid() {
  const box = $('#mechanismGrid');
  if (!box) return;
  const list = mechanismState.mechanisms.filter(m => mechanismMatches(m));
  const hint = $('#mechanismCountHint');
  if (hint) {
    hint.textContent = `共 ${mechanismState.mechanisms.length} 个机制` +
      (mechanismState.group ? ` · ${mechanismState.group} ${list.length} 个` : '') +
      (mechanismState.keyword ? ` · 命中 ${list.length} 个` : '');
  }
  if (!list.length) {
    box.innerHTML = '<div class="empty">没有匹配的机制，换个关键词或分类试试。</div>';
    return;
  }
  box.innerHTML = list.map(m => `<button type="button" class="mech-card" data-mechanism="${esc(m.id)}" aria-label="查看 ${esc(m.name)} 作用机制">
    <div class="mech-card-head">
      <span class="mech-card-name">${esc(m.name)}</span>
      <span class="mech-tag" style="--mech-color:${mechanismColor(m.category)}">${esc(m.category)}</span>
    </div>
    <div class="mech-card-alias">${esc(m.alias)}</div>
    <p class="mech-summary">${esc(m.summary)}</p>
    <div class="mech-figure">${mechanismDiagram(m, m.id + '-card')}</div>
    <div class="mech-scroll-hint">左右滑动查看完整机制图 →</div>
    <div class="mech-card-foot"><span>作用对象：${esc(m.target)}</span><span class="mech-more">图文解读 →</span></div>
  </button>`).join('');
}

async function renderMechanismAtlas() {
  const box = $('#mechanismGrid');
  try {
    await loadMechanismData();
  } catch (e) {
    if (box) box.innerHTML = `<div class="empty">作用机制图鉴载入失败：${esc(e.message)}</div>`;
    return;
  }
  renderMechanismFilters();
  renderMechanismGrid();
}

function mechanismDetailHtml(m) {
  const steps = (m.steps || []).map((s, i) => `<li class="mech-step"><div class="mech-step-no">${i + 1}</div><div><div class="mech-step-title">${esc(s.title)}</div><div class="mech-step-detail">${esc(s.detail)}</div></div></li>`).join('');
  const uses = (m.uses || []).map(u => `<span class="cell-use">${esc(u)}</span>`).join('');
  const field = (label, value) => `<div class="cell-field"><div class="cell-field-label">${esc(label)}</div><div class="cell-field-value">${esc(value)}</div></div>`;
  return `<div class="op-modal-card cell-modal-card mech-modal-card" role="dialog" aria-modal="true" aria-label="${esc(m.name)} 作用机制">
    <button type="button" class="op-modal-close" data-mech-close aria-label="关闭">×</button>
    <div class="cell-modal-head">
      <div>
        <div class="cell-modal-name">${esc(m.name)}<span class="mech-tag" style="--mech-color:${mechanismColor(m.category)}">${esc(m.category)}</span></div>
        <div class="cell-modal-alias">${esc(m.alias)}</div>
        <div class="cell-modal-cn">${esc(m.summary)}</div>
      </div>
    </div>
    <div class="cell-modal-body">
      <div class="mech-modal-figure">${mechanismDiagram(m, m.id + '-modal')}</div>
      <div class="mech-scroll-hint">左右滑动查看完整机制图 →</div>
      <div class="mech-modal-layout">
        <div>
          <div class="cell-section" style="margin-top:6px">分步机制</div>
          <ol class="mech-steps">${steps}</ol>
        </div>
        <aside class="mech-aside">
          <div class="cell-fields">
            ${field('作用对象', m.target)}
            ${field('作用结果', m.outcome)}
          </div>
          <div class="cell-section">典型应用</div>
          <div class="cell-uses">${uses}</div>
          <div class="op-tip"><strong>注意事项</strong>${esc(m.notes)}</div>
        </aside>
      </div>
      <p class="cell-disclaimer">示意图仅表达机制的先后关系和主要参与者，不表示真实空间比例、分子数量或结构细节；具体药物、试剂与检测流程以说明书、验证记录和本实验室 SOP 为准。</p>
    </div>
  </div>`;
}

function openMechanismDetail(id) {
  const m = mechanismState.mechanisms.find(x => x.id === id);
  if (!m) return;
  let modal = document.getElementById('mechanismModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'mechanismModal';
    modal.className = 'op-modal';
    modal.hidden = true;
    document.body.appendChild(modal);
  }
  modal.innerHTML = '<div class="op-modal-mask" data-mech-close></div>' + mechanismDetailHtml(m);
  modal.hidden = false;
  document.body.classList.add('op-modal-open');
  modal.querySelector('.op-modal-close')?.focus();
  const close = () => {
    modal.hidden = true;
    document.body.classList.remove('op-modal-open');
    document.removeEventListener('keydown', onKey);
    const card = document.querySelector(`.mech-card[data-mechanism="${id}"]`);
    if (card) card.focus();
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  modal.onclick = e => { if (e.target.closest('[data-mech-close]')) close(); };
  document.addEventListener('keydown', onKey);
}

document.addEventListener('click', e => {
  const filter = e.target.closest && e.target.closest('[data-mech-group]');
  if (filter) {
    mechanismState.group = filter.dataset.mechGroup || '';
    renderMechanismFilters();
    renderMechanismGrid();
    return;
  }
  const card = e.target.closest && e.target.closest('.mech-card[data-mechanism]');
  if (card) openMechanismDetail(card.dataset.mechanism);
});

document.addEventListener('keydown', e => {
  const card = e.target.closest && e.target.closest('.mech-card[data-mechanism]');
  if (card && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    openMechanismDetail(card.dataset.mechanism);
  }
});

(() => {
  const search = document.getElementById('mechanismSearch');
  if (!search) return;
  search.addEventListener('input', () => {
    mechanismState.keyword = search.value || '';
    renderMechanismFilters();
    renderMechanismGrid();
  });
})();
