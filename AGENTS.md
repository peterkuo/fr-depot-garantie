# fr-depot-garantie 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes fr-depot-garantie`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- App 交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及共用庫 `stability-lint.mjs fr-depot-garantie`、`stability-smoke.mjs fr-depot-garantie`，確認離線檔與來源同步。

## 本專案特有需求與類別例外

- **地區類別與語系豁免**：本專案屬 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，適用地區代碼為 `FR`（法國住宅租賃押金法規，公開清單標記 `data-region="FR"`）。
- **產品內文 UI 語系**：依 `(A)` 類硬地區限定 App 豁免條款，產品內文 UI 僅提供目標國母語（`fr`）＋英文（`en`），其餘語系安全回退至 `en`；對外寄送房東之正式催告信（*Mise en demeure*）維持正式法文，確保法國實務效力。
- **公開清單名稱**：`tools/directory-names.json` 仍維持完整 18 語系簡短名稱並註明法國適用範圍，供 `webApps` 公開目錄收錄與多語搜尋。
- **法規免責與依據**：主畫面結果區與「？」說明頁皆明確標示「僅供本機試算參考，非正式法律意見」及依據法條（Loi n° 89-462 du 6 juillet 1989, Art. 22）。
