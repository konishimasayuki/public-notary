# 行政書士 1年合格ナビ

初学者が1年で行政書士試験の合格を目指すための学習アプリ（PWA）。
入門講義／○×の一問一答（間隔反復）／期間・数字の暗記カード／40字記述式／学習時間の記録。

## 構成
- `public/app.html` `public/app.js` … 画面（フレームワークなし）。`/` は `next.config.mjs` で `app.html` に振り替え
- `app/api/sync` … 進み具合の保存（Upstash Redis）。同期コードが鍵
- `app/api/ai` … AIの解説・採点（Anthropic API）。1人1時間40回／全体1日1500回の上限つき
- `app/api/config` … 保存とAIが使えるかをブラウザに伝える
- `public/sw.js` `public/manifest.webmanifest` … ホーム画面に追加／オフライン対応

## 環境変数（Vercel）
`.env.example` を参照。Upstash を連携すれば保存は動く。AIは `ANTHROPIC_API_KEY` を入れると有効になる。
どちらも無いときは、この端末の中だけに保存して動く。

## 開発
```
npm install
npm run dev
```
