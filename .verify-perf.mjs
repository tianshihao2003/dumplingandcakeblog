import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message.split("\n")[0]));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text().slice(0, 200)); });
await page.goto("http://localhost:4321/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(6000);

// 1) 首屏翻面：滚一下，确认仍锁在顶部并完成翻面
const before = await page.evaluate(() => {
  const c = document.querySelector("[data-hero-cover]") || document.querySelector(".home-hero__cover");
  return { scrollY: scrollY, cover: c ? getComputedStyle(c).opacity : "no-cover" };
});
await page.mouse.move(720, 450);
await page.mouse.wheel(0, 120);
await page.waitForTimeout(1500);
const after = await page.evaluate(() => {
  const c = document.querySelector("[data-hero-cover]") || document.querySelector(".home-hero__cover");
  return { scrollY: scrollY, cover: c ? getComputedStyle(c).opacity : "no-cover", bodyClass: document.body.className.slice(0, 80) };
});
console.log("cover flip:", JSON.stringify({ before, after }));

const cdp = await ctx.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
for (const start of [0, 1500, 3000, 5000, 8000]) {
  await page.evaluate((y) => scrollTo(0, y), start);
  await page.waitForTimeout(700);
  const r = await page.evaluate(async () => {
    const deltas = [];
    let last = performance.now();
    const end = last + 2200;
    function tick(now) { deltas.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
    let y = scrollY;
    while (performance.now() < end) { y = Math.min(document.documentElement.scrollHeight - innerHeight, y + 12); scrollTo(0, y); await new Promise((r) => setTimeout(r, 16)); }
    await new Promise((r) => setTimeout(r, 100));
    return {
      fps: +(1000 / (deltas.reduce((a, b) => a + b, 0) / deltas.length)).toFixed(1),
      max: +Math.max(...deltas).toFixed(0),
      jank: deltas.filter((d) => d > 33).length,
    };
  });
  console.log("start", start, JSON.stringify(r));
}
console.log("errors:", errors.slice(0, 6));
await browser.close();
