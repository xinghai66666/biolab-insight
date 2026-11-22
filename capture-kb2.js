/** 重新生成知识库单页截图（截图10 / 11 / 12），用于赛事材料与 PPT */
const { chromium } = require('playwright');
const path = require('path');

const BASE = process.env.DEMO_BASE || 'http://localhost:3721';
const OUT = path.join(__dirname, '..', '报名材料', 'screenshots');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await page.goto(BASE, { waitUntil: 'networkidle' });

  await page.click('.nav-item[data-view="protocol"]');
  await page.waitForSelector('#kbContent .kb-step', { timeout: 8000 });
  // 侧边栏展开会覆盖遮罩，点遮罩收起
  await page.evaluate(() => { const m = document.getElementById('sidebarMask'); if (m && !m.hidden) m.click(); });
  await page.waitForTimeout(400);

  // 截图12：展开实验选择器，展示全部实验（分类 + 数量）
  await page.click('#kbPickerTrigger');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, '截图12_知识库_多实验总览.png') });
  await page.keyboard.press('Escape');
  await page.evaluate(() => { const p = document.getElementById('kbPickerPanel'); if (p) p.hidden = true; });
  await page.waitForTimeout(300);

  // 截图10：NanoDrop 读数解读（质粒小提第 11 步）
  await page.evaluate(() => {
    const steps = document.querySelectorAll('#kbContent .kb-step');
    const target = steps[10];
    if (!target) return;
    target.classList.add('open');
    const t = target.querySelector('.kb-detail-toggle');
    if (t) t.click();
    target.scrollIntoView({ block: 'start' });
    window.scrollBy(0, -90);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, '截图10_知识库_NanoDrop读数解读.png') });

  // 截图11：试剂知识卡（悬停 P1 重悬液）
  await page.evaluate(() => {
    const steps = document.querySelectorAll('#kbContent .kb-step');
    const s = steps[0] || steps[1];
    if (s) { s.classList.add('open'); s.scrollIntoView({ block: 'center' }); }
  });
  await page.waitForTimeout(400);
  const anchor = page.locator('#kbContent .reagent').first();
  if (await anchor.count()) {
    await anchor.scrollIntoViewIfNeeded();
    await anchor.hover();
    await page.waitForTimeout(700);
  }
  await page.screenshot({ path: path.join(OUT, '截图11_知识库_试剂知识卡.png') });

  await browser.close();
  console.log('完成：截图10 / 11 / 12');
})().catch(e => { console.error(e); process.exit(1); });
