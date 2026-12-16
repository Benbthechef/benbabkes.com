export const email = "benjamin@babkes.com";
export const url = "https://benbabkes.com";
export function pageMeta(title: string, description: string, path: string, og = "the-table") {
  return [
    { title }, { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url + path },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { property: "og:url", content: url + path },
    { property: "og:image", content: `${url}/og/${og}.jpg` }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
