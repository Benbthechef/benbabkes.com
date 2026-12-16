// Prints the resume page to public/Ben-Babkes-Resume.pdf, so the page and the PDF never disagree.
// Run `npm run preview` in one window, then `npm run resume` in another, then build again.
import { writeFileSync } from "node:fs";
import { openBrowser } from "./browser.mjs";
const b = await openBrowser();
await b.go("http://localhost:4273/resume/");
// Links must point at the real site, not the preview.
await b.run(`document.querySelectorAll('a[href^="/"]').forEach(a => a.href = "https://benbabkes.com" + a.getAttribute("href"))`);
const { data } = await b.send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true, generateTaggedPDF: true });
writeFileSync("public/Ben-Babkes-Resume.pdf", Buffer.from(data, "base64"));
await b.close();
console.log("Wrote public/Ben-Babkes-Resume.pdf");
