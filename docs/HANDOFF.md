# fr-depot-garantie 接手紀錄

## 發布與派工狀態

- **待 GH 發布員統一建倉發布**：本專案已完成 `v001 · Beta` 本機實作、自動化驗收、`catalog.mjs --add` 本機清單登記與乾淨的本機 `git commit`；依批次產線解耦規範，尚未執行 `gh repo create`、`git push`、Pages 啟用或 `directory-queue` 投遞。
- **目標遠端與正式網址**：`peterkuo/fr-depot-garantie`（公開 GitHub Pages：`https://peterkuo.github.io/fr-depot-garantie/`，部署分支 `main` 根目錄）。
- **公開目錄分類與地區標記**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="FR"`（ISO 3166-1 alpha-2：`FR`），`Beta` 標籤。

## 施工前查核與適用條件

- **查核日期**：2026-12-26（首次建立）。
- **已查閱規範**：`webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`webapp-kit/languages.md`、`webapp-kit/publishing.md`、`webapp-kit/docs/TASTE.md`、`webapp-kit/design.md`、`webapp-kit/legal.md`。
- **裝置與使用情境**：全裝置靜態 Web App（桌機雙欄並列填表與信件預覽；手機直向單欄大拇指熱區操作、支援 A4 列印／存 PDF）。
- **語系豁免說明**：依 `languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品內文 UI 僅實作目標國母語（`fr`）＋英文（`en`），其餘語系安全回退至 `en`；對外正式催告信（*Mise en demeure*）固定使用正式法文。`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並標明法國適用。
- **捷徑與多份安裝評估**：含個資（地址、IBAN、租金）故不將設定編入 URL 參數或提供 Siri 捷徑；純本機 `localStorage`（鍵 `fr-depot-garantie.state.v1`、`schemaVersion: 1`）保留草稿。

## 預覽編號與版號

- 目前版本：`v002`（畫面顯示 `v002 · Beta by TaiOne`，`version.js` 為 `const RELEASE = 'v002';`）。
- 預覽建置：`node tools/prepare-preview.mjs` 已同步產生單檔 `offline.html`。

## 歷史版本與瀏覽統計

- `history/index.json` 為 `[]`（首發版本）。
- 正式站瀏覽統計使用 GoatCounter（`https://taione.goatcounter.com/count`，固定路徑 `/fr-depot-garantie/`），排除本機預覽、離線單檔與所有網址參數／表單輸入。

## 共用測試清單與驗收結果

- 已透過 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add fr-depot-garantie` 登記於本機測試清單。
- 已通過自動化驗收：
  - `node tools/prepare-preview.mjs`（產生 `v001` 與 `offline.html`）
  - `node --test tools/verify.mjs`（含 Loi n° 89-462 第 22 條法規計算與催告信單元測試）
  - `node ../webapp-kit/tools/stability-lint.mjs fr-depot-garantie`（0 errors, 0 warnings）
  - `node ../webapp-kit/tools/stability-smoke.mjs fr-depot-garantie`（5/5 headless Edge CDP gates PASS：clean-load, corrupt-storage, 3-viewport overflow, offline-mode, rapid-clicks）
- 實機待測項目：待 GH 發布員部署 Pages 後，實機檢查 iPhone Safari／Android Chrome 加入主畫面、列印 A4 PDF 版面及正式站 GoatCounter 入帳。

## 已知限制與下一步

- 本工具僅供本機試算與草擬正式催告信參考，不構成正式法律意見（已於結果區及「？」說明頁標示）。
- 下一步：由 **GH 發布員** 依序建立 `peterkuo/fr-depot-garantie`、推送 `main`、啟用 GitHub Pages、並於 `webApps` 公開清單標記 `data-region="FR"` 與 `Beta` 標籤收錄。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:53:16.106Z
- **GitHub 儲存庫**：https://github.com/peterkuo/fr-depot-garantie（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/fr-depot-garantie/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs fr-depot-garantie --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 修繕紀錄（v002）
- 修復 `#appTitle` 錯綁 `data-text="name"` 導致標題顯示「English／Français」之重大文案 Bug（R128），改綁 `data-text="appTitle"` 並於 `tools/verify.mjs` 補上防回歸斷言。
- 補上全域 `[hidden] { display: none !important; }`（R105，與 `@media print` 相容無衝突）與 `#toast:not(:popover-open):not(.show) { display: none; }`（R154）。
- 於「？」說明彈窗 `<footer>`（`<!-- web:install -->` 之外）補上 R110 `#moreApps` 連結，同步補齊 `en` / `fr` `moreApps` 字串，並更新 `tools/history.mjs` 與 `tools/verify.mjs` 雙連結白名單。
- 升版至 `v002`、重建 `offline.html`、封存 `history/v001.html`。
