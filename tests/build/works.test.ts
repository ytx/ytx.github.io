import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";

const read = (p: string) => fs.readFileSync(path.join("dist", p), "utf8");

test("works index lists parents only", () => {
  const h = read("works/index.html");
  expect(h).toContain("/works/simplepages/");
  expect(h).not.toContain("/works/l-timer/");
});
test("parent work shows children", () => {
  const h = read("works/simplepages/index.html");
  expect(h).toContain("/works/l-timer/");
  expect(h).toContain("使ってみる");
});
test("green and KAJI pages link to their note magazines", () => {
  const g = read("works/green/index.html");
  expect(g).toContain("<h1");
  expect(g).toContain("Happy Green Tiles");
  expect(g).toContain("https://note.com/ytx/m/mf2b659b6b740");
  expect(read("works/kaji0/index.html")).toContain("https://note.com/ytx/m/mbff238b62080");
  expect(read("en/works/kaji0/index.html")).toContain("https://note.com/ytx/m/mbff238b62080");
  expect(read("works/simplepages/index.html")).not.toContain("note.com");
});
test("green and KAJI pages link to the App Store", () => {
  expect(read("works/green/index.html")).toContain("https://apps.apple.com/jp/app/apple-store/id6833692541?pt=129781324&amp;ct=github2026&amp;mt=8");
  expect(read("en/works/kaji0/index.html")).toContain("https://apps.apple.com/jp/app/apple-store/id6836195024?pt=129781324&amp;ct=github2026&amp;mt=8");
  expect(read("works/simplepages/index.html")).not.toContain("apps.apple.com");
});
test("store badges: green and KAJI have both, other works have none", () => {
  const g = read("works/green/index.html");
  expect(g).toContain("https://play.google.com/store/apps/details?id=jp.selekt.green&amp;pcampaignid=web_share");
  expect(g).toContain('alt="App Store からダウンロード"');
  expect(g).toContain('alt="Google Play で手に入れよう"');
  expect(read("en/works/green/index.html")).toContain('alt="Get it on Google Play"');
  // ボタンの順: サイトを見る → note のマガジン → App Store → Google Play
  const order = ["サイトを見る", "note.com/ytx/m/", "apps.apple.com", "play.google.com"].map((x) => g.indexOf(x));
  expect(order.every((n) => n > 0)).toBe(true);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  const k = read("works/kaji0/index.html");
  expect(k).toContain('alt="App Store からダウンロード"');
  expect(k).toContain("https://play.google.com/store/apps/details?id=jp.selekt.kajio");
  expect(read("works/simplepages/index.html")).not.toContain("play.google.com");
});
test.skipIf(!fs.existsSync("dist/blog/howto/simplepages-howto/index.html"))("parent work lists how-to posts", () =>
  expect(read("works/simplepages/index.html")).toContain("/blog/howto/simplepages-howto/"));
test("child work has breadcrumb to parent", () =>
  expect(read("works/l-timer/index.html")).toContain('href="/works/simplepages/"'));
test("web work uses visit label", () =>
  expect(read("works/green/index.html")).toContain("サイトを見る"));
test("en work page", () => {
  const h = read("en/works/green/index.html");
  expect(h).toContain("Visit site");
  expect(h).toContain('hreflang="ja" href="https://ytx.github.io/works/green/"');
});
test("download work uses download label and keeps source link", () => {
  const h = read("works/memo3/index.html");
  expect(h).toContain("ダウンロード");
  expect(h).toContain('href="https://xpenguin.biz/memo3/"');
  expect(h).toContain("ソースコード");
});
test("source work links to GitHub once", () => {
  const h = read("works/webarchive-server/index.html");
  expect(h).toContain("GitHub で見る");
  expect(h).not.toContain(">ソースコード<");
});
test("contact work has an encoded mail link and closed badge", () => {
  const h = read("works/km-hub/index.html");
  expect(h).toContain("お問い合わせ");
  expect(h).toContain("data-mail=");
  expect(read("works/index.html")).toContain("コード非公開");
});
test("no page or script exposes the contact address", () => {
  const files = fs.readdirSync("dist", { recursive: true, encoding: "utf8" }).filter((f) => /\.(html|js|xml)$/.test(f));
  const address = ["info", "xpenguin.biz"].join("@");
  for (const f of files) {
    const s = read(f);
    expect(s, f).not.toContain(address);
    expect(s, f).not.toContain("mailto:info");
  }
});
test("work without thumbnail still has a card image", () =>
  expect(read("works/index.html")).toMatch(/href="\/works\/sound-pi\/"[\s\S]*?<img/));
