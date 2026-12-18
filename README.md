# Year in Chat · 我和 ChatGPT 的这一年

[打开 2026 年度回顾](https://tian-associated.github.io/year-in-chat/)

一份独立的中文年度回顾。首页展示作者授权公开的真实记录摘要，覆盖 2026 年 5 月 5 日至 12 月 18 日的可读取消息。22 章，从三年成长计划到数学物理复习，中间有一幅可下载的原创像素画、一首诗、两张纪念卡，以及两处可交互的物理演示。

点击封面输入框或左右滑动、使用方向键翻页。右上角的目录可直接跳转。点日期查看统计范围。

## 用自己的数据体验

1. [导出 ChatGPT 数据](https://help.openai.com/en/articles/7260999)，在本机解压。
2. 进入「导入记录」，选择年份和 conversations.json 或全部 conversations-*.json 分卷。
3. 可以选择是否展示提问摘录。导入生成 17 章通用版，作者手写的研究故事、回信和物理演示只在原版展示。

导入文件在浏览器内存中处理，刷新后恢复首页。无第三方脚本或远程字体。访问网站本身会连接 GitHub Pages。下载仓库后直接打开 index.html 也可以离线使用。请勿向仓库提交原始导出文件。

## 如何统计

公开快照的 520 项会话目录中有 519 段包含可读取用户消息，使用旧备份与更新的 ChatGPT 会话合并生成。没有计入独立的 Codex 会话。读取接口的单项文本上限为 20,000 字符，字符量包含粘贴文本，附件按标记计数。没有记录的月份不能推断为未使用。

导入时从 current_node 沿 parent 回溯可见分支。按北京时间选择年份，按消息 ID 去重。会话内长度按该会话的唯一消息数单独计算。字符数排除空白和已识别的附件占位符。关键词词表见 stats.js，每条消息对每个主题最多计一次，主题可重叠。开场词只统计预设词表。对话原型是文字游戏。年报中的回信、画面、奖项和诗歌属于原创演绎。

公开数据文件 year.js 只含汇总值和筛选后的原句。示例故事由 app.js 编排。若要二次发布自己的回顾，请先检查公开内容。切勿把原始聊天、凭据或附件放进静态站点。

## 设计与模型

- 参考 [OpenAI 的设计理念](https://openai.com/brand/) 和 [Your Year with ChatGPT 的回顾形式](https://www.tonyreviewsthings.com/your-year-with-chatgpt-recap/)，将圆与直角用于交互、图表及插画。独立项目，与 OpenAI 无隶属关系。
- [高斯脉冲](https://gctjaipur.wordpress.com/wp-content/uploads/2015/08/fiber-optic-communication-systems.pdf#page=81)采用固定时域包络和二次相位，频谱半高全宽随 √(1+C²) 缩放。
- [自由粒子的高斯波包](https://ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/e0753d33047f6f3ef9f8e3695f89e78e_schroedinger_equ.pdf#page=5)取 ℏ = m = σ₀ = 1，中心位置 2t，标准差 √(1+t²/4)。

## 开发

无需构建。浏览器直接打开 index.html。使用 Node.js 运行 `node --test stats.test.cjs`。在 GitHub 设置的 Pages 中选择 main 分支根目录即可部署。

源代码使用 MIT 许可。
