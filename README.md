# 🐾 芝麻歷險記 2.0 · Sesame's Adventure Remastered

溫暖療癒的 3D 浮島探索與料理冒險網頁遊戲（Vite + Three.js r187 + MSAA/N8AO 後處理管線 + SDF 有機曲面角色雕塑）。

## ✨ 2.0 重構亮點

- **次世代風格化渲染管線**：HalfFloat MSAA 多重採樣抗鋸齒、N8AO 環境光遮蔽、Mipmap 泛光、Khronos Neutral 色調映射與感知空間冷暖分離調色，支援高／中／低三檔畫質與動態解析度平衡。
- **跟隨式像素對齊 4K 陰影 & 無縫月夜樹影**：陰影範圍緊隨視角並對齊像素網格（移動零閃爍），夜晚自動平滑切換為月光投影。
- **SDF 一體成形有機角色雕塑**：執行期透過 Signed Distance Field 平滑聯集／差集與牛頓等值面投影，生成無接縫的英短藍貓主角「芝麻」與 5 位動物夥伴（啾啾、團團、果果、栗子、呱呱），搭配絨毛輪廓光材質與法線等距描邊。
- **吉卜力風雲團樹冠與自然環境**：512px 水粉葉簇 + 球面法線轉移樹冠、單一 `InstancedMesh` 積層雲海、無縫手繪凹凸肌理地形、圓潤鵝卵踏步石與菲涅爾天空倒影波光溪流。
- **完整保留全部玩法**：野外採集、露天灶台 9 道料理、夥伴心願與遠島特產交換、貓咪小屋 1:1 實體木櫃收納、溪流釣魚、日夜循環、多樂器療癒配樂與中英雙語切換。

## 📁 專案結構

```text
sesame-adventure/
├── index.html                  # 遊戲入口 HTML 與介面結構
├── vite.config.js              # Vite 建置設定（已設為 base: './' 相容任意 GitHub Pages 子路徑）
├── package.json                # 專案依賴與建置指令
├── public/.nojekyll            # GitHub Pages 靜態資源直出標記
├── .github/workflows/deploy.yml# GitHub Actions 自動建置部署至 GitHub Pages
└── src/
    ├── main.js                 # 模組載入入口
    ├── style.css               # 繪本毛玻璃響應式介面樣式（支援桌機與手機）
    ├── render/pipeline.js      # MSAA + N8AO + Bloom + Neutral 色調映射與調色管線
    ├── models/sculpt.js        # SDF 平滑曲面 Surface Nets 雕塑引擎
    ├── fx/footsteps.js         # 單次 Draw Call 貓掌踏步煙塵、落地球雲與涉水漣漪
    └── parts/                  # 34 個按職責拆分的遊戲核心模組（語系、料理、NPC、地形、建築、音樂等）
```

## 🚀 本地開發與建置

需安裝 Node.js 18+（推薦 Node.js 20 / 22）：

```bash
# 1. 安裝依賴
npm install

# 2. 啟動本地開發熱更新伺服器 (http://localhost:5173)
npm run dev

# 3. 建置正式版（同時產出 dist/ 標準靜態站點 與 dist-single/index.html 單檔離線版）
npm run build

# 4. 本地預覽正式版
npm run preview
```

## 🌐 部署至 GitHub Pages

本專案已內建 `.github/workflows/deploy.yml` 且 `vite.config.js` 已配置相對路徑 `base: './'`：

1. 將本專案推送到你的 GitHub 儲存庫（`main` 分支）。
2. 進入 GitHub 儲存庫的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 下拉選單選擇 **GitHub Actions**。
4. 等待 **Actions** 分頁中的 `Deploy to GitHub Pages` 工作流變成綠勾（約 25 秒），即可透過 `https://<你的帳號>.github.io/<儲存庫名稱>/` 線上遊玩！
