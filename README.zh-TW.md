# Mica Docs

從 mica-ui 提取的獨立 Markdown 靜態文件站產生器。支援互動式 Vue 範例、程式碼群組、公式、Mermaid 與圖庫。建置產物可以直接部署到靜態伺服器。

[English](https://github.com/chuck-robert/mica-docs/blob/main/README.md) · [简体中文](https://github.com/chuck-robert/mica-docs/blob/main/README.zh-CN.md) · **繁體中文**

![Mica Docs 首頁，包含由 Markdown 編寫的首頁章節](https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/homepage.png)

## 安裝與使用

需要 Node.js 22.12 或更新版本。在專案中安裝 CLI，然後執行互動式初始化：

```sh
npm install @stearsoft/mica-docs
npx mica-docs init
npm run docs:dev
```

`init` 會先詢問精靈語言，預設英文，可選簡體中文和繁體中文；接著詢問設定檔目錄、Markdown 文件目錄、網站標題、網站描述、預設配色、是否把 `dev`、`build`、`preview` 腳本寫入 `package.json`，以及腳本前綴。直接按 Enter 接受灰色顯示的預設值；預設設定檔為 `mica.config.mjs`、文件目錄為 `docs`、腳本前綴為 `docs`。`--yes` 使用預設值略過詢問，`--force` 強制覆寫既有設定檔，`--lang en|zh-CN|zh-TW` 可直接選擇語言。既有的 Markdown 檔案不會被覆寫，設定檔已存在時會先確認是否覆寫。

也可以建立獨立網站：在空目錄執行 `npx @stearsoft/mica-docs init my-docs`，或全域安裝後執行 `mica-docs init my-docs`。本機安裝的 `mica-docs` 不在系統 PATH 中，初始化之後使用 `npm run docs:dev` 或 `npx mica-docs` 呼叫。預設通訊埠為 5173，可用 `--port 5180` 指定。

## 本機開發

以下指令用於維護本專案原始碼。

```sh
npm ci
npm run dev
npm run build
npm run preview
```

`docs/` 是用本工具編寫的使用手冊。閱讀[快速開始](https://github.com/chuck-robert/mica-docs/blob/main/docs/quick-start.md)、[元件語法](https://github.com/chuck-robert/mica-docs/blob/main/docs/writing.md)、[富文本](https://github.com/chuck-robert/mica-docs/blob/main/docs/media.md)和[網站設定](https://github.com/chuck-robert/mica-docs/blob/main/docs/configuration.md)。`npm pack` 會產生可安裝的 CLI 套件，安裝後在專案中執行 `mica-docs init` 初始化網站。

文件外殼、搜尋、文章、示範、元件庫、圖示與樣式來自 mica-ui 0.2.0（Apache-2.0），原始碼在 [src/theme](https://github.com/chuck-robert/mica-docs/tree/main/src/theme)。Markdown 編譯器會把文章對應到這些 Vue 元件，並在建置時預先渲染每個頁面。可以在[線上範例](https://github.com/chuck-robert/mica-docs/blob/main/docs/playground.md)中查看原版按鈕屬性面板的 Markdown 用法。

[導覽、語言與版本](https://github.com/chuck-robert/mica-docs/blob/main/docs/site-options.md) 介紹多語言目錄、歷史版本、分類首頁、封面與閱讀選項。

## 系統設定與外掛

`docs/.config/` 中的 `home.md`、`header.md`、`footer.md`、`menu.md`、`404.md` 分別設定對應區域。可以用 Markdown 撰寫內容，並加入 `js mica:mount` 圍欄來實作動畫與互動。詳見[區域設定](https://github.com/chuck-robert/mica-docs/blob/main/docs/regions.md)。

把預設匯出的 ES 模組放在 `docs/.plugins/` 就會載入。可以註冊 Markdown-it 規則、非同步轉換來源文字，或為特定語言補充 frontmatter。閱讀[外掛開發指南](https://github.com/chuck-robert/mica-docs/blob/main/docs/plugin-guide.md)和[外掛 API](https://github.com/chuck-robert/mica-docs/blob/main/docs/plugin-api.md)。

## 首頁與原始碼

編輯 `docs/index.md` 可以修改獨立首頁的標題、簡介與內容。手冊入口由 `docs/introduction.md` 提供，網址為 `/introduction.html`。

一般文章預設不顯示原始碼。當讀者需要查看某篇文章的 Markdown 時，在該文章的 frontmatter 設定 `showSource: true`。建置只會為開啟此選項的文章輸出原始碼檔案。

## 頁面截圖

![Markdown 文件中的程式碼群組、差異高亮與片段匯入](https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/markdown.png)

<img src="https://raw.githubusercontent.com/chuck-robert/mica-docs/main/screenshots/mobile-404.png" alt="手機版 404 頁面與文件搜尋" width="300">

關於圖庫、Mermaid、標籤、圖片最佳化、匯出與訂閱，見[圖解與發佈](https://github.com/chuck-robert/mica-docs/blob/main/docs/publishing.md)。
