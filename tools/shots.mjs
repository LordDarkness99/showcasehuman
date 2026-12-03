export default async function run(page) {
  const shots = {};
  async function full(file) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 400) {
      await page.evaluate(v => window.scrollTo(0, v), y);
      await page.waitForTimeout(50);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: file, fullPage: true });
  }
  async function view(file, y, viewport) {
    await page.evaluate(v => window.scrollTo(0, v), y);
    await page.waitForTimeout(700);
    await page.screenshot({ path: file });
  }

  // Desktop hero (above the fold, header transparent)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8241/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await view('/tmp/shot_desktop_hero.png', 0);

  // Desktop full page
  await full('/tmp/shot_desktop_full.png');

  // Tablet
  await page.setViewportSize({ width: 820, height: 1000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await full('/tmp/shot_tablet_full.png');

  // Mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await view('/tmp/shot_mobile_hero.png', 0);
  await full('/tmp/shot_mobile_full.png');

  return shots;
}
