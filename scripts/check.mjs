// Opens every page at phone, tablet and desktop sizes and reports anything broken.
// Run `npm run preview` in one window, then `npm run check`. Add a folder name to also save pictures there.
import { existsSync, writeFileSync } from "node:fs";
import { openBrowser, wait } from "./browser.mjs";
const site = "http://localhost:4273", shots = process.argv[2];
const pages = ["/", ...(existsSync("build/client/about") ? ["/about/"] : []), "/resume/", "/work/the-table/", "/work/portland-resonance/", "/work/eugene-market-hall/", "/work/olive-st-commons/", "/nope"];
const b = await openBrowser();
let bad = 0;
for (const [w, h, mode] of [[320, 640, "light"], [390, 844, "dark"], [391, 844, "light"], [844, 390, "light"], [768, 1024, "light"], [1280, 800, "light"], [1281, 800, "dark"], [1920, 1080, "dark"]]) {
  await b.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 800 });
  await b.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: mode }] });
  for (const page of pages) {
    b.errors.length = 0;
    await b.go(site + page);
    const r = await b.run(`(async () => {
      const imgs = [...document.querySelectorAll("main img")].filter(i => !i.closest("dialog"));
      for (const i of imgs) { i.loading = "eager"; await i.decode().catch(() => {}); }
      const small = [...document.querySelectorAll("header a, footer a, footer button, .chain, .button")].filter(e => e.getBoundingClientRect().height < 43.5).map(e => e.textContent || e.className);
      return { wide: Math.round(Math.max(0, ...[...document.body.querySelectorAll("*")].filter(e => !e.closest(".scroll, dialog, .slot-rail")).map(e => e.getBoundingClientRect().right - innerWidth))), broken: imgs.filter(i => !i.naturalWidth).map(i => i.src), noAlt: imgs.filter(i => !i.hasAttribute("alt")).length, h1: document.querySelectorAll("h1").length, small, tall: document.documentElement.scrollHeight };
    })()`);
    const problems = [r.wide > 0 && `${r.wide}px too wide`, r.broken.length && "broken images: " + r.broken, r.noAlt && "images with no alt text", r.h1 !== 1 && `${r.h1} main headings`, r.small.length && "small targets: " + r.small, b.errors.length && b.errors.join("; ")].filter(Boolean);
    if (problems.length) { bad++; console.log(w, page, problems.join(" | ")); }
    if (shots) {
      await b.run("document.querySelector('.header').style.position = 'static'"); await wait(1300);
      const { data } = await b.send("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: r.tall, scale: 1 } });
      writeFileSync(`${shots}/${w}${page.replaceAll("/", "_")}.jpg`, Buffer.from(data, "base64"));
    }
  }
}
await b.close();
console.log(bad ? `${bad} pages need a look` : "Every page is clean at every size");
