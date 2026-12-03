export default async function run(page, ui) {
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto('http://127.0.0.1:8241/', { waitUntil: 'networkidle' });

  // Scroll through the page so IntersectionObserver reveals everything
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) {
    await page.evaluate(v => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(500);

  const state = await page.evaluate(() => ({
    title: document.title,
    teamCards: document.querySelectorAll('.team-grid .card').length,
    achievements: document.querySelectorAll('.achieve-card').length,
    revealTotal: document.querySelectorAll('.reveal').length,
    revealVisible: document.querySelectorAll('.reveal.is-visible').length,
    broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')),
    imgs: [...document.images].map(i => ({ src: i.getAttribute('src'), w: i.naturalWidth, lazy: i.loading })),
    badgeText: [...document.querySelectorAll('.card__role')].map(b => b.className.replace('card__role ', '')),
    docHeight: document.documentElement.scrollHeight,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    navTop: document.getElementById('primary-nav').getBoundingClientRect().top,
    headerH: document.getElementById('site-header').offsetHeight,
    logoLight: (() => { const el = document.querySelector('.brand__logo--light'); return el ? getComputedStyle(el).display : 'MISSING'; })(),
    logoDark: (() => { const el = document.querySelector('.brand__logo--dark'); return el ? getComputedStyle(el).display : 'MISSING'; })(),
    headerScrolled: document.getElementById('site-header').classList.contains('is-scrolled'),
    probe: ['.card__role', '.brand__logo--light', '.brand__logo--dark', '.card', '.achieve-card'].map(s => s + '=' + document.querySelectorAll(s).length),
    probeBadge: (() => { const b = document.querySelector('.card__role'); return b ? getComputedStyle(b).backgroundColor : 'MISSING'; })(),
    probeCard: (() => { const c = document.querySelector('.card'); return c ? getComputedStyle(c).transform : 'MISSING'; })(),
  }));

  // Test the onerror fallback without touching the real files
  const fallback = await page.evaluate(async () => {
    const img = document.querySelector('.team-grid .card .card__media img');
    const card = img.closest('.card');
    img.setAttribute('src', 'assets/img/does-not-exist.jpg');
    await new Promise(r => setTimeout(r, 400));
    return {
      fallbackEl: !!card.querySelector('.avatar-fallback'),
      fallbackText: card.querySelector('.avatar-fallback')?.textContent.trim(),
      imgGone: !card.querySelector('img'),
    };
  });

  // Hamburger at mobile width
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.click('.nav-toggle');
  await page.waitForTimeout(400);
  const mobile = await page.evaluate(() => {
    const nav = document.getElementById('primary-nav');
    const r = nav.getBoundingClientRect();
    const t = document.querySelector('.nav-toggle').getBoundingClientRect();
    return {
      expanded: document.querySelector('.nav-toggle').getAttribute('aria-expanded'),
      navVisible: getComputedStyle(nav).visibility,
      navTop: Math.round(r.top), navBottom: Math.round(r.bottom),
      toggleTop: Math.round(t.top), toggleBottom: Math.round(t.bottom),
      teamCols: getComputedStyle(document.querySelector('.team-grid')).gridTemplateColumns,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

  return { state, fallback, mobile, errors };
}
