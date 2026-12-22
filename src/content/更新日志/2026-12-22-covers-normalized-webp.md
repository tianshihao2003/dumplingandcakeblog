---
version: "v1.76.4"
date: 2026-12-22
time: "18:05"
type: improvement
description: 随机封面池统一压缩为编号 WebP（1.webp–33.webp），清理旧命名并同步配置与引用
---

## 随机封面池规范化

- `public/assets/images/covers/` 全部统一压缩为 WebP 并按自然顺序编号为 `1.webp`–`33.webp`（无子目录、无 png/jpeg、无同名重复文件）：PNG/JPEG 用 sharp 压到最大边 1600px、质量 80（单张 240KB 的 9.webp 降到质量 78 为 224KB），已有且不超过 230KB 的 WebP 保留原文件避免二次有损压缩；总占用约 97.5MB → 4.6MB
- 3 组同名 png+webp（大肥鱼-20261208-17 / 08-18 / 09-20）只保留由高分辨率 PNG 重压的一份 WebP；`ai-agent-memory-systems.webp` 与 `Q版本-20261209-04.webp` 画面几乎一致但按站长要求都保留在随机池
- `src/config/coverImageConfig.ts` 的 `randomCoverImage.apis` 改为 `/assets/images/covers/1.webp` … `33.webp`，与目录文件一一对应
- 更新指南文章《网页版通用 Markdown 阅读样式与 MDX 组件指南》中 25 处旧封面引用（`Q版本-20261021-10.webp` → `21.webp`）；同步 `CLAUDE.md` 图片资源表的张数说明；历史更新日志中的旧文件名保留不改
- 验证：`pnpm check` 0 错误；dev 4321 全部 33 张封面 HTTP 200，列表页随机封面 naturalWidth > 0 无裂图，指南页 avatar/banner 正常加载
