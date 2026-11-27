# 第一世代宝可梦背诵 · 1-151

第一世代（关都地区）151 只宝可梦的背诵练习页，支持顺序背诵、随机抽查、错题本、按进化链练习。

## 功能

- **顺序**：按编号 1-151 逐张背诵
- **随机抽查**：打乱顺序随机出题
- **错题本**：答错的自动收集，可反复练习
- **系列**：按进化链分组练习（如妙蛙种子一系）
- **总览**：全部宝可梦网格，点击任意跳转
- 答题自测（输入名字，回车提交）、显示/隐藏答案、跳转编号
- 进度与统计（错题数、已测次数、记住率）本地持久化

## 快捷键

| 按键 | 作用 |
|------|------|
| ← / → 或 ↑ / ↓ | 上一张 / 下一张 |
| PageUp / PageDown | 上一张 / 下一张 |
| 空格 / 回车 | 显示 / 隐藏答案 |
| Home / End | 跳到第一张 / 最后一张 |
| G | 切换 卡片 / 总览 |

## 技术栈

- [Vue 3](https://vuejs.org/)（Composition API + `<script setup>`）
- [Vite](https://vitejs.dev/)（开发服务器与构建）
- 纯静态产物，无需后端

## 目录结构

```
pokedex_gen1/
├── index.html                  # HTML 入口
├── package.json
├── vite.config.js
├── public/
│   └── images/                 # 151 张宝可梦图片（0001.png - 0151.png）
└── src/
    ├── main.js                 # 应用入口
    ├── App.vue                 # 根组件（视图切换、键盘事件）
    ├── style.css               # 全局样式
    ├── data/
    │   └── pokedex.js          # 宝可梦数据与进化链分组
    ├── stores/
    │   └── quiz.js             # 全局状态与业务逻辑
    └── components/
        ├── AppHeader.vue       # 标题、模式切换、进度条
        ├── QuizCard.vue        # 卡片背诵视图
        ├── GridView.vue        # 总览网格
        └── SeriesView.vue      # 系列列表
```

## 本地开发

```bash
npm install
npm run dev        # 启动开发服务器（默认 http://localhost:5173）
```

## 构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建产物
```

## 部署

构建产物在 `dist/`，为纯静态文件，可部署到任意静态托管。

- **GitHub Pages**：push 到 Gitee 后，Cloudflare Worker 检测更新并触发 GitHub Actions 自动构建部署（约 1-5 分钟）。
- **Cloudflare Pages**：`npx wrangler pages deploy dist`

`vite.config.js` 中 `base: './'` 使产物同时兼容子路径（如 `/pokedex_gen1/`）和根路径部署。

## 数据

`src/data/pokedex.js` 中的 `DATA` 为 151 只宝可梦（编号 + 中文名），`GROUPS` 为进化链分组（按编号数组）。需要修改内容时直接编辑该文件。
