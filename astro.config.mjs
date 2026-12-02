import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://ytx.github.io",
  trailingSlash: "always",
  i18n: { locales: ["ja", "en"], defaultLocale: "ja" },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "ja", locales: { ja: "ja", en: "en" } },
    }),
  ],
  fonts: [
    {
      name: "Zen Maru Gothic",
      cssVariable: "--font-zen-maru",
      provider: fontProviders.google(),
      // 使う太さだけにする（太さごとに 119 個のファイルと定義が増える）
      weights: [400, 700],
      styles: ["normal"],
      fallbacks: ["Hiragino Maru Gothic ProN", "Hiragino Sans", "Noto Sans JP", "sans-serif"],
      // 自動の代替フォント（Arial を size-adjust 224% に拡大）は使わない。全角幅を基準に計算されるため、
      // Web フォントの読み込み前に英数字のタイトルが一瞬 2 倍以上の大きさで表示されてしまう。
      optimizedFallbacks: false,
    },
  ],
  markdown: { shikiConfig: { theme: "github-light" } },
});
