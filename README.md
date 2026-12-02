# levtech_auto
Chrome拡張機能として、Excelの勤務表からレバテックの作業報告入力を自動入力するためのプロジェクトです。

## 変更点
- Node.js のローカル処理を拡張機能の流れに再構成
- Excelファイルをアップロードして保存
- レバテックのページに対して入力内容を自動適用
- 既存のコンソール版処理も互換用に残しています

## 導入手順
1. Chromeで「拡張機能をデベロッパーモードで表示」
2. 「パッケージ化されていない拡張機能を読み込む」を選択
3. このプロジェクトの `src` フォルダを選択
4. 拡張機能のアイコンを開き、Excelファイルを選ぶ
5. レバテックの勤務入力ページで「このページに適用」を実行

## 対応ファイル
- [src/manifest.json](src/manifest.json)
- [src/popup.html](src/popup.html)
- [src/popup.js](src/popup.js)
- [src/content.js](src/content.js)
- [src/convert.js](src/convert.js)
- [src/consle.js](src/consle.js)

## Excelの形式
元の処理と同じく、Excelの1行目はヘッダーを含む想定です。
必要な列は以下の通りです。
- 日付
- 開始時刻
- 終了時刻
- 休憩時間

## 注意
レバテック側の入力欄名やページ構造が変更された場合、`content.js` のセレクタ調整が必要です。
