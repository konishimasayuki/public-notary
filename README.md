# 行政書士 1年合格ナビ

初学者が1年で行政書士試験の合格を目指すための学習アプリ（PWA）。
入門講義／○×の一問一答／空欄補充／数値カード／40字記述式／5肢択一の模擬試験／1日の目標・週間グラフ・理解度の5段階表示／学習時間の記録。
出題はすべて間隔反復（1→3→7→14→30→60日。間違えると翌日）。

## 構成
- `public/app.html` `public/app.js` … 画面とロジック（フレームワークなし）。`/` は `next.config.mjs` で `app.html` に振り替え
- `public/skins.css` … 7つのデザイン（クエスト／スマート／ポップ／ナイト／ノート／ティール／ミニマル）。クエスト用の画像は `public/quest/`。右上の「デザイン」ボタンで切り替え、`app.js` の `SKINS` と対応
- `public/data.js` `data-more.js` `data-extra.js` … 問題データ（○×・空欄補充・数値カード・記述式・講義）。ここに足していく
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
