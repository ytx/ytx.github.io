import qrcode from "qrcode-generator";

/** QR コードの周りに必要な余白（規格で 4 マス）。 */
export const QR_MARGIN = 4;

/** 純粋: 文字列から QR コードのマス目を作る。true が黒。 */
export function qrMatrix(text: string): boolean[][] {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => qr.isDark(row, col)));
}

/** 純粋: マス目を SVG の path にする。1 マスを 1 として、余白込みの一辺を size で返す。 */
export function qrPath(matrix: boolean[][]): { size: number; d: string } {
  let d = "";
  matrix.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) d += `M${x + QR_MARGIN} ${y + QR_MARGIN}h1v1h-1z`;
    }),
  );
  return { size: matrix.length + QR_MARGIN * 2, d };
}
