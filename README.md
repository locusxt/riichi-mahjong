# 立直麻将 · 手机竖屏单机版

基于 `@kobalab/majiang-core` + `@kobalab/majiang-ai` 构建的纯静态单机日本麻将网页游戏，专为手机竖屏单手操作设计：

- **Kemono Mahjong 风格 4 行均分布局**：自上而下依次为 `下家 → 对家 → 上家 → 自家`，无需横屏或旋转牌面即可清晰阅读四家牌河、手牌与副露。
- **防误触交互**：自家手牌单击选中上浮、再次点击打出；支持听牌与剩余枚数提示、吃/碰/杠/立直/自摸/荣和/九种九牌。
- **纯静态零后端**：内联矢量 SVG 牌面，支持直接部署至 GitHub Pages。

## 本地运行

```bash
npm install
npm run dev
```

## 构建静态产物

```bash
npm run build
```

## 部署到 GitHub Pages

1. 将本目录推送到你的 GitHub 仓库 `main` 分支。
2. 在仓库页面打开 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 推送后 `.github/workflows/deploy.yml` 会自动构建并发布。
