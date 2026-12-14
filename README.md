# SRT 字幕质检 / SRT Check

面向短视频和剪辑工作流的离线字幕预检工具。下载后直接在浏览器打开 `index.html`，无需安装、账号、API 或联网。

1. 选择 UTF-8 的 SRT 文件，或粘贴字幕文本。
2. 点击「检查字幕」，或先点「载入示例」。
3. 按报告里的字幕序号回剪辑软件确认并修正。工具不会改写原文件。

检查：缺失或重复序号、空正文、非法时码、结束时间不晚于开始时间、时间轴倒序、重叠、阅读过快。每段报告一项代表性重叠，而不枚举所有成对重叠。

阅读速度默认 24 字符/秒，可调整；去掉常见字幕样式标签，合并空白，计入单个空格和标点。阈值仅供过滤，不是平台验收标准。工具不验证原视频语音同步，也不检查翻译质量。内置样例为虚构内容。

English: Open `index.html` in a browser to validate an SRT file locally. No files or telemetry are sent over the network. Load the built-in demo to see sample findings. The UI is currently in Simplified Chinese.

## Tests

Run `node --test test.cjs` (Node.js 20+; no dependencies).

