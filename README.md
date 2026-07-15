# Second Brain - 投研交易助手

![Second Brain Screenshot](https://github.com/user-attachments/assets/31defa9a-682c-417f-b473-94d91f08e1e4)

本地桌面端投研交易辅助工具，支持信息整合、执行计划管理、倒计时提醒和思维图谱。

## 功能

- **投研看板** — 三列面板：事件信息（富文本）、执行计划（打勾清单）、倒计时器（可选时间）
- **TIPS 提醒** — 看板顶部多行提醒栏，写下最重要的话
- **思维图谱** — 节点+箭头，双击编辑，拖拽连线，支持多种颜色
- **富文本** — 加粗、黄色荧光笔、字号（大/中/小）
- **倒计时器** — 1~60分钟可选，结束弹出 SELL 提醒
- **数据持久化** — 自动保存到本地 JSON 文件

## 环境要求

- Node.js >= 18
- npm >= 9

## 安装

```bash
npm install
```

## 开发模式（浏览器）

```bash
npm run dev
```

打开 http://localhost:5173 查看，数据保存在 `data/panels.json`。

## Electron 桌面窗口开发

```bash
npm run electron:dev
```

## 打包 EXE

```bash
# 1. 构建前端
npx vite build

# 2. 打包为独立 exe（无需安装）
npx electron-packager . "Second Brain" --platform=win32 --arch=x64 --out=build-output --overwrite --ignore="(node_modules|src|public|server|data|\.gitignore|vite\.config|tailwind|postcss|tsconfig)" --asar
```

生成目录：`build-output/Second Brain-win32-x64/`

## 发给朋友

将 `build-output/Second Brain-win32-x64` 文件夹压缩成 zip 发送，对方解压后双击 `Second Brain.exe` 即可使用，无需安装任何环境。

## 数据存储位置

| 模式 | 存储路径 |
|------|----------|
| 浏览器开发 | 项目目录 `data/panels.json` |
| EXE 桌面版 | `C:\Users\{用户}\Documents\SecondBrain\panels.json` |

## 项目结构

```
├── electron/          # Electron 主进程 & 预加载脚本
├── server/            # Vite 开发服务器文件存储 API
├── src/
│   ├── components/    # TitleBar, Sidebar
│   ├── views/         # KanbanView, MindMapView, CalendarView, TableView
│   ├── store/         # 状态管理
│   ├── App.jsx        # 主组件
│   └── index.css      # 全局样式 (TailwindCSS)
├── data/              # 本地数据 (开发模式)
└── build-output/      # 打包输出
```

## 技术栈

React + Vite + TailwindCSS + Electron + ReactFlow
