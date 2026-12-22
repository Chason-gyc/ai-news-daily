# 项目进度

## 当前阶段

已完成 AI 第一阵营（OpenAI、Google DeepMind、Anthropic）官方发布采集升级与「AI 新闻」Tab 顶部置顶三家专区展示。

## 已完成

- 2026-12-22 09:47：升级 OpenAI（RSS + 中文新闻页对齐）、Google DeepMind（DeepMind Blog RSS + Google Gemini RSS，附 Gemini 模型页入口）与 Anthropic（官网新闻页直连解析）采集逻辑，并在「AI 新闻」Tab 顶部新增三家官方发布置顶专区（每家最新 3 条），下方综合动态自动去重。
- 本地验证静态站点构建成功：`npm.cmd run build`。
- 定位 2026-09-17 的工作流 403：`build` 作业的 `contents: read` 覆盖了顶层写入权限。
- GitHub Actions 第 92 次运行成功，自动提交与 Pages 部署均通过。
- 模型榜已按任务拆分为 LMArena 综合榜、LMArena WebDev 代码榜和 Hugging Face Open LLM 开源榜；开源榜只接受官方提供者结果，不再回退闭源模型。

## 待办

- 观察下一次 GitHub Actions 计划运行，确认三家第一阵营官方发布持续自动更新。

## 阻塞

- 无。

## 最近验证

- 2026-12-22 09:47：`npm.cmd run fetch` 与 `npm.cmd run build` 均成功，16 个来源 0 失败；`data/news.json` 已生成 OpenAI / Google DeepMind / Anthropic 每家 3 条官方发布且与下方 10 条综合动态零重复；本地服务（`src/server.js`）经无头 Chrome 渲染桌面端与移动端截图验收通过。
- 2026-09-17：`git diff --check` 通过；`npm.cmd run build` 成功；模型榜实际抓取验证通过，代码榜包含 GPT，开源榜只保留官方提供者。
