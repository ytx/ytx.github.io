import { expect, test } from "vitest";
import { SHARE_SERVICES, shareUrls } from "../../src/lib/share";

const url = "https://ytx.github.io/works/kaji0/";
const s = shareUrls(url, "KAJI⭕️ & more");

test("covers every service", () => {
  expect(Object.keys(s)).toEqual([...SHARE_SERVICES]);
});
test("x gets the encoded url and title", () => {
  const q = new URL(s.x).searchParams;
  expect(s.x.startsWith("https://twitter.com/intent/tweet?")).toBe(true);
  expect(q.get("url")).toBe(url);
  expect(q.get("text")).toBe("KAJI⭕️ & more");
});
test("facebook and line get only the encoded url", () => {
  const e = "https%3A%2F%2Fytx.github.io%2Fworks%2Fkaji0%2F";
  expect(s.facebook).toBe(`https://www.facebook.com/sharer/sharer.php?u=${e}`);
  expect(s.line).toBe(`https://social-plugins.line.me/lineit/share?url=${e}`);
});
