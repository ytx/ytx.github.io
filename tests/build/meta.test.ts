import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";

const read = (p: string) => fs.readFileSync(path.join("dist", p), "utf8");

test("about pages", () => {
  expect(read("about/index.html")).toContain("<article");
  expect(read("en/about/index.html")).toContain('<html lang="en"');
});
test("rss both languages", () => {
  expect(read("rss.xml")).toContain("<language>ja</language>");
  expect(read("en/rss.xml")).toContain("<language>en</language>");
});
test.skipIf(!fs.existsSync("dist/en/blog/howto/simplepages-howto/index.html"))("en rss lists posts", () =>
  expect(read("en/rss.xml")).toContain("/en/blog/howto/simplepages-howto/"));
test("sitemap has alternates", () => {
  const s = read("sitemap-0.xml");
  expect(s).toContain('hreflang="en"');
  expect(s).toContain("https://ytx.github.io/en/works/green/");
});
test("og tags", () => {
  const h = read("works/green/index.html");
  expect(h).toContain('property="og:title"');
  expect(h).toContain('property="og:image"');
  expect(h).toContain('property="og:image:width" content="1200"');
  expect(h).toContain('name="twitter:image"');
});
test("work pages have share buttons", () => {
  const h = read("works/green/index.html");
  expect(h).toContain("https://twitter.com/intent/tweet?url=https%3A%2F%2Fytx.github.io%2Fworks%2Fgreen%2F&amp;text=Happy+Green+Tiles");
  expect(h).toContain("https://b.hatena.ne.jp/entry/https://ytx.github.io/works/green/");
  expect(read("en/works/green/index.html")).toContain("linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fytx.github.io%2Fen%2Fworks%2Fgreen%2F");
  expect(read("index.html")).not.toContain("twitter.com/intent");
});
test("404 pages", () => {
  expect(read("404.html")).toContain("ページが見つかりません");
  expect(read("en/404/index.html")).toContain("Page not found");
});
