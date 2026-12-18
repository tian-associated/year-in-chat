# Year in Chat

[打开年度回顾](https://tian-associated.github.io/year-in-chat/) · 独立开源项目，与 OpenAI 无隶属关系。

用七页故事回看这一年的 ChatGPT 对话。可左右滑动或使用方向键，末页可下载 PNG 纪念卡。默认数据为程序生成的虚构样例。

## 生成个人回顾

1. [申请导出 ChatGPT 数据](https://help.openai.com/en/articles/7260999)，在本机解压 ZIP。
2. 点击「导入记录」，选择年份和 conversations.json 或全部 conversations-*.json 分卷。
3. 页面直接在浏览器内存中处理。无服务端、无分析脚本、无本地持久化。访问网站本身会连接 GitHub Pages。也可下载源码后直接打开 index.html 离线使用。请勿将导出文件提交到仓库。

## 统计方法

按北京时间，从 current_node 沿 parent 回溯，保留有时间的可见用户消息。按消息 ID 跨对话去重，单个会话长度在去重前分别计算。字符数仅含字符串部分，忽略空白。每条消息对每个主题最多计一次，主题可重叠。词表见 stats.js。称号由排名第一的主题决定，属于娱乐性解读。缺少记录不代表没有使用。导出结构变化或浏览器内存不足可能导致导入失败。

## 部署

无需构建。将 index.html 和 stats.js 放在同一目录。Fork 后将本说明及页面中的仓库链接改为自己的地址，在 Settings → Pages 选择 main 分支根目录。

MIT License
