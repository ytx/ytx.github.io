import { expect, test } from "vitest";
import { qrMatrix, qrPath, QR_MARGIN } from "../../src/lib/qr";

const url = "https://ytx.github.io/works/green/";

test("matrix is square and has the finder pattern in the top-left corner", () => {
  const m = qrMatrix(url);
  expect(m.length).toBeGreaterThanOrEqual(21);
  expect(m.every((row) => row.length === m.length)).toBe(true);
  // 位置検出パターン: 外周 7 マスが黒、その内側 1 マスが白、中心 3×3 が黒
  expect(m[0].slice(0, 7)).toEqual(Array(7).fill(true));
  expect(m[1].slice(0, 7)).toEqual([true, false, false, false, false, false, true]);
  expect(m[3][3]).toBe(true);
});
test("different urls give different codes", () => {
  expect(qrMatrix(url)).not.toEqual(qrMatrix("https://ytx.github.io/works/kaji0/"));
});
test("path draws one square per dark cell inside a quiet zone", () => {
  const m = qrMatrix(url);
  const { size, d } = qrPath(m);
  expect(size).toBe(m.length + QR_MARGIN * 2);
  const dark = m.flat().filter(Boolean).length;
  expect(d.match(/M/g)!.length).toBe(dark);
  expect(d.startsWith(`M${QR_MARGIN} ${QR_MARGIN}h1v1h-1z`)).toBe(true);
});
