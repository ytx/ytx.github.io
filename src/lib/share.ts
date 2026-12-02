/** 共有先。各サービスの共有用 URL へのリンクだけで作る（SDK は使わない）。 */
export const SHARE_SERVICES = ["x", "facebook", "line", "hatena", "linkedin"] as const;
export type ShareService = (typeof SHARE_SERVICES)[number];

export const SHARE_LABELS: Record<ShareService, string> = {
  x: "X",
  facebook: "Facebook",
  line: "LINE",
  hatena: "はてブ",
  linkedin: "LinkedIn",
};

/** 純粋: ページの URL とタイトルから、各サービスの共有 URL を組み立てる。 */
export function shareUrls(url: string, title: string): Record<ShareService, string> {
  const u = encodeURIComponent(url);
  return {
    x: `https://twitter.com/intent/tweet?${new URLSearchParams({ url, text: title })}`,
    // Facebook / LinkedIn はタイトルや画像を OGP から取るので URL だけ渡す
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    // LINE も OGP のタイトルが出るので text は付けない
    line: `https://social-plugins.line.me/lineit/share?url=${u}`,
    // はてなブックマークは URL をパスにそのまま入れる（エンコードすると認識されない）
    hatena: `https://b.hatena.ne.jp/entry/${url}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
  };
}
