// After the build: make GitHub's 404 page a plain file with no app scripts, and write the sitemap.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
const out = "build/client/";
let plain = readFileSync(out + "404/index.html", "utf8")
  .replace(/<link rel="modulepreload"[^>]*>/g, "")
  .replace(/<script[\s\S]*?<\/script>/g, (s) => (s.includes('localStorage.getItem("lights")') ? s : ""))
  .replace(/<button type="button">Switch to dark<\/button>/, "");
if (!plain.includes("</body>") || !plain.includes('class="koi"')) throw new Error("404.html has no pond");
plain = plain.replace("</body>", '<script src="/koi.js" defer></script></body>');
if (plain.includes("__reactRouter")) throw new Error("404.html still has router scripts");
writeFileSync(out + "404.html", plain);
for (const f of ["404", "404.data", "__spa-fallback.html"]) rmSync(out + f, { recursive: true, force: true });

const prompts = readFileSync(out + "about/index.html", "utf8").split('class="prompt"').length - 1;
if (prompts) { // not written yet, so it stays off the site
  for (const f of ["about", "about.data"]) rmSync(out + f, { recursive: true, force: true });
  console.log(`About page left out: ${prompts} prompts still to fill in (app/content/about.ts)`);
}
const pages = ["", ...(prompts ? [] : ["about/"]), "resume/", "work/the-table/", "work/portland-resonance/", "work/eugene-market-hall/", "work/olive-st-commons/"];
writeFileSync(out + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>https://benbabkes.com/${p}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(out + "robots.txt", "User-agent: *\nAllow: /\nSitemap: https://benbabkes.com/sitemap.xml\n");
console.log("Wrote 404.html, sitemap.xml, robots.txt");
