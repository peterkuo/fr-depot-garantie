# fr-depot-garantie 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `fr-depot-garantie` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為法國租屋族提供免註冊、零上傳、手機與桌機皆可 1 分鐘算清押金法定返還日、遲還 10% 月罰金並直接印出正式 *Mise en demeure*（雙掛號催告信）的純靜態工具。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`data-region="FR"`)**：僅適用法國住宅租賃法（Loi n° 89-462 du 6 juillet 1989, Art. 22），內文 UI 採 `fr` + `en`（其餘語系回退 `en`），但對外催告信固定輸出正式法文；公開目錄 `tools/directory-names.json` 維持完整 18 語系。
- **100% 本機零上傳**：房東／房客姓名、地址、IBAN、租金與押金資料僅存本機 `localStorage`，絕不上傳或塞進網址參數／統計。
- **明確免責聲明**：結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式法律意見」與法源出處。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Checks French 1-month/2-month deposit return deadline, calculates statutory 10% monthly late penalty, and prints a formal Mise en demeure letter.」（80/20 MVP 核心定位，Beta 版標記 `v001 · Beta`，由 GH 發布員單線建倉發布）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜**為何 10% 罰金基數不是押金而是「不含雜費月租（loyer hors charges）」**｜依 Loi n° 89-462 第 22 條第 7 項，遲還罰金為「loyer mensuel en principal」的 10%，且只要超過期限 1 天即算開始第 1 個逾期月（*chaque période mensuelle commencée*），不按日比例拆算。介面刻意把不含雜費月租與計算公式並列顯示，避免房客算錯遭房東駁回。
- `2026-12-26`｜**為何保留 20% 管委會預扣選項與新地址勾選**｜共管住宅（copropriété）依法允許房東暫扣最多 20% 至年度決算後 1 個月；另若房客未提供新住址，10% 罰金依法暫不成立。這兩個開關能避免使用者誤算可請求罰金。
- `2026-12-26`｜**`fatalResetBtn` 不呼叫 `location.reload()`**｜`tools/verify.mjs` 禁止 `offline.html` 內出現 `location.reload`（確保單檔離線安全），改由原地重設狀態與畫面恢復。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜語系選單收進「？」頂端（依 R100 精簡主頁頂列），主頁右欄 Action Bar 放 `Imprimer / PDF`、`Copier la lettre`、`Partager`（不含個資摘要，符合 R053/R102），清空採 4.5 秒 Top Layer Toast Undo（R098/R099）。
- `2026-12-26`｜日期計算全採 UTC 日曆運算與法國 *de quantième à quantième* 月底夾緊規則（如 1/31 + 1 個月 = 2/28 或閏年 2/29），避免夏令時或時區偏移差一天。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目）
