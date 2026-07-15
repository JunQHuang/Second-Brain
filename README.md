# Second Brain - 投研交易助手

![Second Brain Screenshot](https://github.com/user-attachments/assets/31defa9a-682c-417f-b473-94d91f08e1e4)

本地桌面端个人 AI 工作站，整合投研交易、知识管理、AI Agent 接入、量化面板等功能于一体。

## 功能模块

### 投研交易
- **投研看板** — 三列面板：事件信息（富文本）、执行计划（打勾清单）、倒计时器（可选时间）
- **TIPS 提醒** — 看板顶部多行提醒栏，写下最重要的话
- **交易秘籍** — 入场/出场/风控/心态/常犯错误分类管理，可勾选追踪
- **倒计时器** — 1~60分钟可选，结束弹出 SELL 提醒
- **富文本** — 加粗、黄色荧光笔、字号（大/中/小）

### 知识管理
- **第二大脑** — 本地文件浏览器，支持 Markdown 预览、分类浏览（技能/项目/面试/知识）
- **知识库** — 结构化知识条目管理，支持搜索与持久化存储
- **思维图谱** — 节点+箭头，双击编辑，拖拽连线，支持多种颜色
- **待办清单** — 优先级、分类、星标、截止日期管理

### AI Agent 接入
- **OpenClaw（小龙虾）** — 接入 WSL 本地 OpenClaw gateway，支持技能加载、会话浏览、实时聊天
- **Hermes Agent** — 接入 WSL 本地 Hermes gateway，支持多模型切换、技能管理、会话历史
- **AI Agent 面板** — 统一管理 Agent 状态、启动/停止 gateway、查看消息流

### 其他
- **量化面板** — 一键启动本地量化策略进程，实时监控运行状态
- **展示页面** — 个人链接与云数据源快捷入口
- **年度指南** — 2026 行动指南（时间节奏/交易纪律/饮食/穿着配饰）
- **命令面板** — Ctrl+K 快速切换视图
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
├── electron/              # Electron 主进程 & 预加载脚本
│   ├── main.js            # IPC 处理：数据持久化、OpenClaw/Hermes Agent、量化进程、风水、知识库
│   └── preload.js         # 上下文隔离 API 暴露
├── server/                # Vite 开发服务器文件存储 API
│   └── save-api.js        # /api/save & /api/load 端点
├── src/
│   ├── components/        # TitleBar, Sidebar, CommandPalette, CardModal, TradeCard
│   ├── views/             # 所有功能视图
│   │   ├── KanbanView         # 投研看板
│   │   ├── PlaybookView       # 交易秘籍
│   │   ├── TodoView           # 待办清单
│   │   ├── MindMapView        # 思维图谱
│   │   ├── SecondhandView     # 第二大脑文件浏览器
│   │   ├── KnowledgeView      # 知识库
│   │   ├── ShowcaseView       # 展示页面
│   │   ├── QuantView          # 量化面板
│   │   ├── AnnualGuide2026    # 年度行动指南
│   │   ├── OpenClawView       # OpenClaw Agent 面板
│   │   ├── HermesView         # Hermes Agent 面板
│   │   ├── AIAgentView        # AI Agent 统一入口
│   │   ├── CalendarView       # 日历视图
│   │   └── TableView          # 表格视图
│   ├── store/             # 状态管理 (useStore hook)
│   ├── App.jsx            # 主组件 & 路由
│   └── index.css          # 全局样式 (TailwindCSS)
├── data/                  # 本地数据 (开发模式, gitignored)
└── build-output/          # 打包输出 (gitignored)
```

## 技术栈

React + Vite + TailwindCSS + Electron + ReactFlow
