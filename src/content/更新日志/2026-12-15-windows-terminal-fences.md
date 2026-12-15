---
version: "v1.74.2"
date: 2026-12-15
time: "20:30"
type: fix
description: 补全 Windows 终端美化指南缺失的代码块围栏，消除 PowerShell 的 $ 被 KaTeX 误判为数学模式的警告
---

## Windows 终端美化指南代码块修复

- `Windows终端美化指南.md` 中安装命令、PowerShell 配置脚本、JSON 片段和镜像下载脚本原先缺少代码围栏，其中的 `$` 被 remark-math 当作行内数学公式解析，触发 `unicodeTextInMathMode` 警告并可能吞掉正文
- 已补齐所有代码块围栏（`powershell` / `json`），Obsidian 源库与博客副本文档保持一致
- 构建不再出现 `LaTeX-incompatible input` 警告
