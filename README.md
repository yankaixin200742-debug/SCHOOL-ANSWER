# 上财校园问答助手

> 面向上海财经大学在校生的校园政策 / 事务问答智能体。基于官方公开资料构建知识库，答案附来源链接，可追溯、不瞎编。纯静态实现，**零依赖、零成本、开箱即用**。

[![Deploy to GitHub Pages](https://github.com/actions/deploy-pages/actions/workflows/deploy.yml/badge.svg)](../../actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**在线体验：**<https://<你的用户名>.github.io/sufe-campus-qa/>（部署后替换）

![首页](docs/screenshots/home.png)

## 它能做什么

- **一问即答** —— 输入“人民奖学金多少钱？”“推免要什么条件？”，即刻返回答案，并附上官方来源卡片（标题 + 链接 + 备注）。
- **覆盖五类高频校园事务** —— 评奖评优、奖助学金、推免升学、实习就业、学工事务。
- **零成本运行** —— 默认纯关键词检索，不调用任何付费接口；无需服务器、无需联网、无需数据库。
- **有设计感的交互** —— 分层视差滚动首页、滚动进度条与揭示动画、上财鹰与苏菲猫吉祥物贴纸（已适配“减少动效”无障碍偏好）。
- **可扩展** —— 知识库为独立 `kb.js`，按条目增补即可；另提供可选的大模型接入开关（默认关闭，Key 仅存本地浏览器）。

![问答效果](docs/screenshots/chat.png)

## 快速开始

**最简单：** 直接双击 `index.html` 用浏览器打开。

**推荐（避免个别浏览器对本地文件的限制）：**

```bash
cd sufe-campus-qa
python -m http.server 8000
# 打开 http://localhost:8000
```

**离线发行版：** `releases/sufe-campus-qa-standalone.html` 把 CSS、JS、知识库与全部图片内嵌在一个文件里，双击即用、可任意转发。

## 部署到 GitHub Pages

仓库已附带 GitHub Actions 配置，任选一种方式：

**方式 A · Actions 自动部署（推荐）**

1. 仓库页面进入 **Settings → Pages → Build and deployment**
2. Source 选 **GitHub Actions**
3. 把代码 push 到 `main` 分支，`.github/workflows/deploy.yml` 会自动构建并发布
4. 部署完成后在 **Settings → Pages** 顶部看到公开链接

**方式 B · 分支部署（更省事）**

1. **Settings → Pages → Build and deployment**
2. Source 选 **Deploy from a branch**，Branch 选 `main` / `/ (root)`
3. 保存后等待片刻，访问 `https://<用户名>.github.io/<仓库名>/`

> 使用自定义域名时，在仓库根目录添加 `CNAME` 文件写入域名即可（Actions 方式需在 workflow 的 `configure-pages` 步骤后保留该文件）。

## 目录结构

```
sufe-campus-qa/
├── index.html                  # 页面结构（含视差背景层）
├── styles.css                  # 样式与响应式 / 无障碍适配
├── kb.js                       # 知识库条目（官方资料 + 来源链接）
├── app.js                      # 检索引擎、视差滚动、可选大模型
├── assets/                     # 吉祥物图片
├── releases/
│   └── sufe-campus-qa-standalone.html  # 单文件离线发行版
├── docs/
│   ├── screenshots/            # 演示截图
│   └── SUBMISSION.md           # 比赛提交材料模板
├── .github/workflows/deploy.yml
├── LICENSE                     # MIT
└── README.md
```

## 扩充知识库

编辑 `kb.js`，按以下结构追加条目：

```js
{
  id: "唯一标识",
  category: "评奖评优 / 奖助学金 / 推免升学 / 实习就业 / 学工事务",
  question: "规范问法",
  keywords: ["触发词1", "触发词2"],
  answer: "回答正文（尽量与官方原文一致）",
  source: { title: "来源标题", url: "官方链接", note: "补充说明" }
}
```

`keywords` 决定检索命中率，建议把同学常用的口语说法一并写进去。政策条目请定期对照官方渠道核对更新。

## 技术栈

原生 HTML / CSS / JavaScript，无框架、无构建步骤、无外部 CDN 依赖。

## 许可证

[MIT](LICENSE) · 知识库内容来源于上海财经大学及计算机与人工智能学院官方公开资料，仅供校园信息查询与比赛演示使用；正式事务请以学校官方发布为准。
