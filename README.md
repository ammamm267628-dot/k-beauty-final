# K-Beauty｜韓國美妝指南（完整版期末作業網站）

由原 Netlify 版（comforting-chimera-2e521e）升級的完整版靜態網站：採用低飽和、有質感的玫瑰粉色系（奶油米白、乾燥玫瑰、深玫瑰木與少量金色點綴）韓系美學與 Find Your Beauty Mood 主題，擴充為可搜尋、可篩選、可收藏、可計算預算的完整成品。純 HTML/CSS/JavaScript，不需後端、不需安裝套件。

## 檔案結構

```
k-beauty-complete/
├── index.html      # 前台頁面（Hero、商品、清單、測驗、步驟、指南、品牌、FAQ、關於、聯絡、頁尾）
├── admin.html      # 後台儀表板（統計卡片、圖表、商品管理表格）
├── admin.js        # 後台邏輯（token 登入、商品 CRUD、寫回 GitHub）
├── styles.css      # 全部樣式（質感玫瑰粉色系、深色模式、RWD 手機版）
├── products.json   # 商品資料（18 件，含圖片路徑/庫存/人氣，前台 fetch 載入、後台編輯）
├── data.js         # 內容資料：分類、6 個品牌、6 篇指南、5 則 FAQ、熱門關鍵字
├── app.js          # 前台互動（搜尋/篩選/排序/彈窗/收藏/購物車/測驗/表單驗證等）
├── images/         # 真實商品照片（product-01.jpg…product-18.jpg、hero.jpg、SOURCES.md 來源記錄）
└── README.md       # 本說明
```

商品圖片為真實照片（Pexels 免費圖庫，Pexels License 可免費使用），經裁切並加上 K-Beauty 品牌色帶與分類標籤，統一成品牌商品圖；每張來源記錄於 `images/SOURCES.md`，頁尾也有致謝。

## 功能清單

- **商品探索**：18 件商品（底妝、唇彩、眼妝、保養、腮紅修容、面膜 6 大分類）、關鍵字搜尋、分類篩選、價格上限滑桿、4 種排序（人氣／價格／評分）
- **商品詳情彈窗**：特色、標籤、選購/使用提醒、評分（Esc 或點背景關閉）
- **收藏清單**：愛心收藏，localStorage 保存
- **購物車與預算**：加入/移除/數量增減、總額計算、預算上限與超支提醒、進度條、導覽列數量徽章
- **膚質小測驗**：4 題（膚質/妝感/加強重點/預算）→ 推薦 3 件商品
- **保養步驟指南**：早晨/晚間 routine 切換、步驟時間軸
- **內容**：6 篇美妝指南（可展開全文）、6 個品牌小百科、熱門關鍵字（點擊即搜尋）、FAQ 手風琴、關於我們/小組介紹、網站架構說明
- **聯絡表單**：前端驗證（姓名/Email 格式/訊息長度）與成功訊息（展示用，不真的寄信）
- **後台儀表板**（`admin.html`）：統計卡片（商品總數/分類/平均價/平均評分/總庫存/人氣商品）、分類分布與平均價圖表、價格區間分布、人氣商品列表、商品表格搜尋/分類篩選、新增/編輯/刪除商品；未登入唯讀預覽，登入後儲存寫回 GitHub `products.json`
- **其他**：sticky 導覽列＋手機漢堡選單、統計數字動畫、深色模式（會記住選擇）、回到頂部、SEO/OG meta、SVG favicon、無障礙（aria 標籤、鍵盤 focus、跳至內容連結）

## ⚠️ 交作業前要換掉的佔位內容

1. **組員姓名**：`index.html`「關於我們」的「組員一/二/三」與分工，換成真實姓名與分工。
2. **聯絡資訊**：頁尾 Email `kbeauty@example.com` 與「學校／課程：（請填入）」。
3. 商品價格為**展示參考價**（頁面已註明），品牌介紹只寫風格特色、未宣稱療效，報告時可主動說明。

## 部署方式

### Netlify（最簡單，拖放即可）
1. 登入 https://app.netlify.com → Sites。
2. 把整個 `k-beauty-complete` 資料夾拖進「Drag and drop your site folder here」區域。
3. 完成後會得到一個 `https://xxxx.netlify.app` 網址；可在 Site settings 改名。
   （若要更新舊站：進舊站 → Deploys → 把新資料夾拖進部署區即可覆蓋。）

### GitHub Pages（目前部署）
- 前台：https://ammamm267628-dot.github.io/k-beauty-final/
- 後台：https://ammamm267628-dot.github.io/k-beauty-final/admin.html
- Repo：ammamm267628-dot/k-beauty-final（檔案放在 repo 根目錄，含 `images/` 資料夾）
- Repo → Settings → Pages → Source 選 `main` 分支、`/ (root)`。

### 後台登入（token 建立步驟摘要）
⚠️ token 不要截圖、不要傳給任何人，只能貼在後台頁面；回報時只說成功或錯誤文字。
1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token
2. Repository access：Only select repositories → 勾 `k-beauty-final`
3. Permissions → Contents：Read and write；設定到期日後產生
4. 用複製按鈕複製（只顯示一次），貼到後台登入欄位；token 只存在該瀏覽器 localStorage，登出即清除，換裝置需建立新 token 並刪除舊的。

### 本地預覽
```bash
cd k-beauty-complete
python3 -m http.server 8000
# 瀏覽器開 http://localhost:8000
```
（商品由 products.json 以 fetch 載入，直接雙擊 index.html 可能載入失敗，請用上面的本機伺服器或線上網址。）

## 期末報告講解大綱（1 分鐘版）

1. **主題**（10 秒）：我們做的是 K-Beauty 韓國美妝指南，目標是讓美妝新手一次認識商品、品牌與保養步驟。
2. **內容**（15 秒）：18 件商品分 6 大類、6 個品牌小百科、6 篇入門指南，價格標示為展示參考價。
3. **互動亮點**（25 秒）：現場示範搜尋＋分類篩選＋價格滑桿、點開商品詳情、加入收藏與購物車看預算提醒、做膚質測驗拿推薦、切換早晚保養步驟與深色模式。
4. **技術**（10 秒）：HTML/CSS/JavaScript，商品資料在 products.json、真實照片經品牌化處理，另有儀表板後台可編輯商品並寫回 GitHub；收藏與清單用 localStorage 保存，RWD 支援手機，部署在 GitHub Pages。

## 資料修改方式

- 新增/修改商品：用後台儀表板 `admin.html`（登入後儲存寫回 `products.json`），或直接編輯 `products.json`（`id` 不可重複，圖片放 `images/` 並填路徑）。
- 品牌/指南/FAQ：在 `data.js` 的 `BRANDS` / `GUIDES` / `FAQS`。
- 改顏色：`styles.css` 最上方 `:root` 的 CSS 變數。
