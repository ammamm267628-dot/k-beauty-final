# K-Beauty｜韓系美妝選品

正規品牌電商網站：冷調莫蘭迪乾燥玫瑰美學（灰粉 mauve、深灰玫瑰木、冷香檳點綴），18 件嚴選彩妝與保養單品、精品感商品圖與專屬 Logo、購物車與結帳流程、膚質測驗、美妝指南、品牌小百科與後台儀表板。純 HTML/CSS/JavaScript，部署於 GitHub Pages。

- 前台：https://ammamm267628-dot.github.io/k-beauty-final/?v=11
- 後台：https://ammamm267628-dot.github.io/k-beauty-final/admin.html?v=11
- Repo：ammamm267628-dot/k-beauty-final（main / root）

## 檔案結構

```
k-beauty-complete/
├── index.html      # 前台（Hero、商品、收藏/購物車/結帳、測驗、指南、品牌、FAQ、品牌故事、購物須知、客服表單）
├── admin.html      # 後台儀表板（統計卡片、圖表、商品管理表格）
├── admin.js        # 後台邏輯（token 登入、商品 CRUD、寫回 GitHub）
├── styles.css      # 冷調莫蘭迪乾燥玫瑰樣式、深色模式、RWD
├── products.json   # 商品資料（18 件，含圖片路徑/庫存/人氣）
├── data.js         # 分類、品牌、指南、FAQ、熱門關鍵字
├── app.js          # 前台互動與結帳流程
├── images/         # product-01-premium.jpg…product-18-premium.jpg、hero-premium.jpg、logo.png/logo.svg/logo-mark.png/logo-light.png、SOURCES.md
└── README.md
```

商品圖為 Pexels 免費圖庫真實照片（依 Pexels License 使用），統一裁切 1200×900、冷調莫蘭迪乾燥玫瑰調色，完整「K-Beauty」襯線字樣 Logo 直接合成於產品包裝表面（包裝上無其他可讀英文）。來源與授權記錄見 `images/SOURCES.md`。

## 功能

- 商品探索：搜尋、分類篩選、價格滑桿、排序、詳情彈窗、收藏
- 購物車與結帳：數量增減、預算提醒、結帳表單驗證、運費計算（滿 NT$1,000 免運）、訂單編號與訂單成立畫面（訂單存 localStorage）
- 膚質測驗、早晚保養步驟、6 篇指南、6 個品牌、正式 FAQ、品牌故事、購物須知（配送/退換貨/付款/隱私）、客服表單
- 後台儀表板：統計、圖表、人氣 Top 5、商品 CRUD；未登入唯讀，登入後儲存寫回 GitHub `products.json`
- 深色模式、RWD、SEO/OG、無障礙標籤

## 後台登入（token 建立步驟摘要）

⚠️ token 不要截圖、不要傳給任何人，只能貼在後台頁面；回報時只說成功或錯誤文字。

1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token
2. Repository access：Only select repositories → 勾 `k-beauty-final`
3. Permissions → Contents：Read and write；設定到期日後產生
4. 用複製按鈕複製（只顯示一次），貼到後台登入欄位；token 只存在該瀏覽器 localStorage，登出即清除。

## 本地預覽

```bash
cd k-beauty-complete
python3 -m http.server 8000
# 瀏覽器開 http://localhost:8000
```

## 資料修改

- 商品：後台 `admin.html` 編輯，或直接改 `products.json`（id 不可重複，圖片放 `images/`）。
- 品牌/指南/FAQ：`data.js` 的 `BRANDS` / `GUIDES` / `FAQS`。
- 配色：`styles.css` 最上方 `:root` 變數。
