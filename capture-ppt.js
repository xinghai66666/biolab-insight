/** 生成 PPT 专用的 16:10 视口截图（不改动文档用的长截图） */
const { chromium } = require('playwright');
const path = require('path');

const BASE = process.env.DEMO_BASE || 'http://localhost:3721';
const OUT = path.join(__dirname, '..', '报名材料', 'pptx', '项目说明PPT', 'assets');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const closeMask = async () => {
    await page.evaluate(() => { const m = document.getElementById('sidebarMask'); if (m && !m.hidden) m.click(); });
    await page.waitForTimeout(250);
  };

  // 数据中心首屏
  await page.click('.nav-item[data-view="dashboard"]');
  await closeMask();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'dashboard.png') });

  // 实验录入首屏
  await page.click('.nav-item[data-view="new"]');
  await closeMask();
  await page.evaluate(() => {
    const el = document.querySelector('#fCategory');
    if (el) { el.value = ''; el.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const el = document.querySelector('#fType');
    if (el) { el.value = 'cell_culture'; el.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  await page.fill('[name="title"]', 'CHO 种子细胞扩增 - 批次 C-2601');
  await page.fill('[name="batch"]', 'C-2601');
  await page.fill('input[name="m_viability"]', '78, 80, 77');
  await page.fill('input[name="m_vcd"]', '1.6');
  await page.fill('input[name="m_doublingTime"]', '31');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'input_form.png') });

  // 操作库卡片区首屏
  await page.click('.nav-item[data-view="operations"]');
  await closeMask();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'operations.png') });

  await browser.close();
  console.log('PPT 专用截图完成：dashboard / input_form / operations');
})().catch(e => { console.error(e); process.exit(1); });
