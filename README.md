# qing · 个人技术博客

基于 [Astro](https://astro.build) 搭建的极简个人博客：https://maxluqing.github.io

## 本地开发

```bash
npm install
npm run dev
```

## 新增文章

在 `src/content/blog/` 下新建 `.md` 文件：

```markdown
---
title: "文章标题"
description: "文章简介"
pubDate: 2026-12-20
---

正文内容……
```

## 一键发布更新

写完文章后执行：

```bash
git add . && git commit -m "post: xxx" && git push
npm run deploy
```

`npm run deploy` 会自动构建 `dist/` 并推送到 `gh-pages` 分支，约 1 分钟内同步上线至 `https://maxluqing.github.io`。
