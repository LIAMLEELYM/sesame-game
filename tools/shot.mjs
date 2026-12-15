// Screenshot harness: node tools/shot.mjs <name> "<query>" [width] [height] [frames]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const [name = 'shot', query = '', w = '1280', h = '720', frames = '3'] = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:5173/';
fs.mkdirSync('shots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  protocolTimeout: 600000,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
  const logs = [];
  let fatalErr = null;
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', e => { fatalErr = e; logs.push(`[pageerror] ${e.stack || e.message}`); });
  const t0 = Date.now();
  await page.goto(base + '?' + query, { waitUntil: 'load', timeout: 300000 });
  if (fatalErr) throw fatalErr;
  await page.waitForFunction(n => window.__game && window.__game.frames >= n, { timeout: 300000, polling: 400 }, +frames);
  await page.screenshot({ path: `shots/${name}.png` });
  const info = await page.evaluate(() => {
    const r = window.__game.renderer.info.render;
    return { calls: r.calls, tris: r.triangles, pr: window.__game.renderer.getPixelRatio() };
  });
  console.log(`shots/${name}.png in ${((Date.now() - t0) / 1000).toFixed(1)}s`, JSON.stringify(info));
  if (logs.length) console.log(logs.slice(0, 15).join('\n'));
} finally {
  await browser.close();
}
