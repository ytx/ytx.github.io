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
  // green は 1717×916 の専用画像を、切り抜かず縦横比を保って幅 1200 に縮める
  expect(h).toContain('property="og:image:width" content="1200"');
  expect(h).toContain('property="og:image:height" content="640"');
  // 同じ画像をページ本文のサムネイルの上にも出す
  expect(h).toMatch(/<img[^>]*class="promo-img[^>]*>[\s\S]*<img[^>]*class="hero-img/);
  const s = read("works/simplepages/index.html");
  expect(s).toContain('property="og:image:width" content="1200"');
  expect(s).toContain('property="og:image:height" content="630"');
  expect(h).toContain('name="twitter:image"');
});
test("work pages have share buttons", () => {
  const h = read("works/green/index.html");
  expect(h).toContain("https://twitter.com/intent/tweet?url=https%3A%2F%2Fytx.github.io%2Fworks%2Fgreen%2F&amp;text=Happy+Green+Tiles");
  expect(h).not.toContain("b.hatena.ne.jp");
  expect(h).not.toContain("linkedin.com");
  expect(h).toContain('data-share="native"');
  expect(h).toContain('data-url="https://ytx.github.io/works/green/"');
  expect(read("en/works/green/index.html")).toContain("social-plugins.line.me/lineit/share?url=https%3A%2F%2Fytx.github.io%2Fen%2Fworks%2Fgreen%2F");
  expect(read("index.html")).not.toContain("twitter.com/intent");
});
test("work pages have a QR code dialog for their own url", () => {
  const h = read("works/green/index.html");
  expect(h).toContain("data-qr-open");
  // QR のボタンは共有ボタンと同じ並び（同じ ul）の最後に置く
  const list = h.slice(h.indexOf('data-share="x"'), h.indexOf("</ul>", h.indexOf('data-share="x"')));
  expect(list).toContain('data-share="native"');
  expect(list).toContain("data-qr-open");
  expect(h).toMatch(/<dialog[^>]*data-qr-dialog/);
  expect(h).toContain(">https://ytx.github.io/works/green/</p>");
  const code = (p: string) => read(p).match(/<path d="(M[^"]+)" fill="#000"/)![1];
  expect(code("works/green/index.html")).not.toBe(code("works/kaji0/index.html"));
  expect(code("works/green/index.html")).not.toBe(code("en/works/green/index.html"));
});
test("home and about use the default og image at its real size", () => {
  for (const p of ["index.html", "about/index.html", "en/index.html"]) {
    const h = read(p);
    expect(h).toContain('property="og:image" content="https://ytx.github.io/og-default.png"');
    expect(h).toContain('property="og:image:height" content="629"');
  }
});
test("404 pages", () => {
  expect(read("404.html")).toContain("ページが見つかりません");
  expect(read("en/404/index.html")).toContain("Page not found");
});

// フォントは文字の範囲ごとに分割されているので、先読みせず、使う文字の分だけ読み込ませる
test("fonts are not preloaded and only the used weights are defined", () => {
  const h = read("works/green/index.html");
  expect(h).not.toContain('rel="preload"');
  expect(h).toContain("font-weight:400");
  expect(h).toContain("font-weight:700");
  expect(h).not.toContain("font-weight:500");
});
// 代替フォントに大きな size-adjust が付くと、Web フォントの読み込み前に英数字のタイトルが一瞬 2 倍以上の大きさで出る
test("fallback fonts are not scaled up before the web font loads", () => {
  for (const p of ["index.html", "works/green/index.html"]) {
    const sizes = [...read(p).matchAll(/size-adjust:\s*([\d.]+)%/g)].map((m) => Number(m[1]));
    expect(sizes.filter((n) => n > 120)).toEqual([]);
  }
});
