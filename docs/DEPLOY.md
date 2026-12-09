# 部署到 GitHub Pages · 操作指引

本仓库已整理完毕，`main` 分支上有一个初始提交。按下面步骤即可推到 GitHub 并拿到公开网页链接。

## 1. 在 GitHub 上创建空仓库

打开 <https://github.com/new>：

- **Repository name**：`sufe-campus-qa`（可自定义，改名后下面的链接也要跟着改）
- **Description**：上财校园问答助手 · 校园问答智能体开发大赛参赛作品
- **Public**（公开，Pages 免费版要求）
- **不要**勾选 Add a README / .gitignore / license —— 本地已经有，勾了会冲突

创建后复制仓库地址，形如 `https://github.com/<你的用户名>/sufe-campus-qa.git`。

## 2. 推送本地仓库

在本仓库目录打开终端，执行：

```bash
cd C:/Users/PC/WorkBuddy/2026-12-08-21-01-21/sufe-campus-qa
git remote add origin https://github.com/<你的用户名>/sufe-campus-qa.git
git push -u origin main
```

首次推送会弹出 GitHub 登录窗口（或要求输入 Personal Access Token 作为密码）。浏览器登录方式最省事；如果用 Token，需要勾选 `repo` 权限。

> 若已存在 origin，用 `git remote set-url origin <仓库地址>` 修改。

## 3. 开启 GitHub Pages

进入仓库页面 → **Settings → Pages → Build and deployment**：

- **Source** 选 **GitHub Actions**
- 推送后 `.github/workflows/deploy.yml` 会自动跑完并发布
- 约 1 分钟后，在 Pages 页面顶部得到链接：`https://<你的用户名>.github.io/sufe-campus-qa/`

若更想用分支部署：Source 选 **Deploy from a branch** → Branch 选 `main` / `/ (root)` → Save。两种方式二选一即可。

## 4. 提交比赛材料前要做的两件事

1. 把 `README.md` 顶部的在线体验链接占位符 `<你的用户名>` 替换成真实用户名，再 push 一次：
   ```bash
   git add README.md
   git commit -m "docs: 更新体验链接"
   git push
   ```
2. 用链接生成二维码（比赛材料第 3 项需要）：可用 <https://www.qr-code-generator.com/> 或任意二维码工具，把第 3 步得到的 Pages 链接粘进去生成。

## 5. 后续更新内容

修改 `kb.js`（知识库）、`index.html` 或样式后：

```bash
git add .
git commit -m "update: 更新知识库条目"
git push
```

Pages 会自动更新。若只想快速验证改动，本地跑 `python -m http.server 8000` 打开 `http://localhost:8000`。

## 备注

- `releases/sufe-campus-qa-standalone.html` 是单文件离线版，可作为比赛现场的无网络兜底，也可直接放进网盘发给评委。
- 知识库内容来自官方公开资料，正式事务请以学校官方发布为准。
- 若启用了可选的大模型接入，切勿把 API Key 提交到仓库；Key 只保存在本地浏览器。`.gitignore` 已排除 `.env` 等敏感文件。
