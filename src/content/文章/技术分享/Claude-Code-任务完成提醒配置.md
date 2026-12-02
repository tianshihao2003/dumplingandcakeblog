---
title: 给 Claude Code 加上任务完成提醒：Stop Hook + Windows 通知
published: 2026-12-02
tags:
  - Claude Code
  - Windows
  - PowerShell
  - Hook
  - 自动化
  - 教程
image: https://img.tsh520.cn/file/blog/article/jyB7jNlW.png
description: 用 Stop hook 和 BurntToast 让 Claude Code 每次任务结束时弹一条带项目名和任务内容的 Windows 通知，还能自定义头像和提示音。附完整脚本与踩坑记录。
---

## 前言

用 Claude Code 跑长任务的时候，最尴尬的场景大概是：丢给它一个重构任务，切去干别的，回来发现它早就跑完了，只是没叫我。

终端本身不会提醒，Claude Code 的内置终端通知又只有一句冷冰冰的英文，既不知道是哪个项目，也不知道刚跑完的是哪个任务。

这篇记录一下我给它补上的「任务完成提醒」：每次回复结束弹一条 Windows 原生通知，带项目名、会话的任务内容、自定义头像和提示音。

## 效果

通知长这样：

![Claude Code 任务完成通知](https://img.tsh520.cn/file/blog/article/jyB7jNlW.png)

点开通知中心能看到：

- 标题：`Claude Code - 项目名`
- 正文：这次会话的第一条需求（也就是你交给它的任务）
- 头像：自己换的图
- 声音：自己选的提示音

提示音可以直接试听：

<audio controls src="https://img.tsh520.cn/file/blog/article/jgGqRHvJ.wav"></audio>

## 原理：Stop hook

Claude Code 支持在特定事件触发 shell 命令，叫 **Hook**。其中 `Stop` 事件会在**主 agent 每次回复结束、即将停止时**触发，正好对应「这一轮任务做完了」。

触发时 Claude Code 会通过 **stdin** 传一段 JSON 给 hook 命令，里面有几个关键字段：

| 字段 | 用途 |
| --- | --- |
| `cwd` | 当前项目目录，取最后一段就是项目名 |
| `transcript_path` | 本次会话的 JSONL 记录，可以从中读第一条用户消息当任务名 |
| `hook_event_name` | 事件名，这里是 `Stop` |
| `stop_hook_active` | 防止 hook 自己造成循环 |

所以整体思路很简单：**Stop 时跑一个 PowerShell 脚本，读出项目名和任务名，然后弹通知。**

## 动手配置

### 1. 安装 BurntToast

Windows 上弹通知最省事的是 `BurntToast` 这个 PowerShell 模块：

```powershell
Install-Module BurntToast -Scope CurrentUser -Force
```

如果提示缺少 NuGet provider，先补一个：

```powershell
Install-PackageProvider -Name NuGet -MinimumVersion 2.8.5.201 -Force
```

不想装模块也行，脚本里留了原生的 WinRT toast 作为兜底，只是自定义能力弱一些。

### 2. 写通知脚本

把下面内容保存为 `C:\Users\你的用户名\.claude\notify.ps1`：

```powershell
param([switch]$DryRun)

$ErrorActionPreference = "SilentlyContinue"

# 1. 按 UTF-8 读取 hook 传入的 JSON
$raw = ""
try {
  $reader = New-Object System.IO.StreamReader(
    [Console]::OpenStandardInput(),
    [System.Text.Encoding]::UTF8
  )
  $raw = $reader.ReadToEnd()
} catch {}

$payload = $null
if ($raw -and $raw.Trim()) {
  try { $payload = $raw | ConvertFrom-Json } catch {}
}

# 2. 取项目名 + 会话第一条需求
$project = ""
$task = ""

if ($payload) {
  if ($payload.cwd) {
    $project = Split-Path -Leaf ($payload.cwd.TrimEnd('\', '/'))
  }

  $tp = $payload.transcript_path
  if ($tp -and (Test-Path -LiteralPath $tp)) {
    foreach ($line in (Get-Content -LiteralPath $tp -Encoding UTF8 -TotalCount 40)) {
      $o = $null
      try { $o = $line | ConvertFrom-Json } catch { continue }
      if ($o.type -ne 'user') { continue }

      $c = $o.message.content
      if ($null -eq $c) { continue }

      $txt = ""
      if ($c -is [string]) {
        $txt = $c
      } else {
        foreach ($part in $c) {
          if ($part.type -eq 'text' -and $part.text) { $txt = $part.text; break }
        }
      }

      $txt = $txt.Trim()
      if (-not $txt) { continue }
      if ($txt.StartsWith('<')) { continue }
      $task = $txt
      break
    }
  }
}

if (-not $project) { $project = "unknown project" }
$task = ($task -replace '\s+', ' ')
if ($task.Length -gt 120) { $task = $task.Substring(0, 117) + "..." }

$title = "Claude Code - $project"

# 3. 弹通知；有自定义头像/提示音就用，没有就回退
Import-Module BurntToast -ErrorAction SilentlyContinue

$assetDir = Split-Path -Parent $PSCommandPath
$logo  = Join-Path $assetDir "notify-logo.png"
$sound = Join-Path $assetDir "notify-sound.wav"

if (-not $DryRun) {
  $params = @{ Text = @($title, $task) }
  if (Test-Path -LiteralPath $logo)  { $params['AppLogo'] = $logo }
  if (Test-Path -LiteralPath $sound) { $params['Silent'] = $true }
  else                               { $params['Sound']  = 'Reminder' }

  New-BurntToastNotification @params

  if (Test-Path -LiteralPath $sound) {
    (New-Object System.Media.SoundPlayer -ArgumentList $sound).PlaySync()
  }
}
```

脚本会自动找同目录下的 `notify-logo.png` 和 `notify-sound.wav`，没有就退回默认样式和内置提示音。

### 3. 配置 Stop hook

编辑 `C:\Users\你的用户名\.claude\settings.json`，加上：

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -NoProfile -File \"C:/Users/你的用户名/.claude/notify.ps1\""
          }
        ]
      }
    ]
  }
}
```

这里显式写 `powershell.exe -NoProfile -File`，不依赖 hook 到底用 cmd 还是 Git Bash 执行，跨 shell 都能跑。

### 4. 让配置生效

新开一个 Claude Code 会话即可。之后每次回复结束，通知会自动弹出来。

想单独测脚本，可以手动喂一段模拟的 hook JSON：

```bash
echo '{"cwd":"C:/Users/你的用户名","transcript_path":"","hook_event_name":"Stop"}' \
  | powershell.exe -NoProfile -File "C:/Users/你的用户名/.claude/notify.ps1"
```

## 自定义

### 换头像

头像就是通知左侧那个圆形图标：

![自定义头像](https://img.tsh520.cn/file/blog/article/tK5FEMEF.jpg)

把自己的图片处理成正方形 PNG（建议 128×128），命名为 `notify-logo.png`，放到 `.claude` 目录下即可。删掉就恢复默认的 PowerShell 图标。

### 换提示音

BurntToast 自带的 `-Sound` 只接受内置声音名（`Default`、`IM`、`Mail`、`Reminder`、`SMS`、`Alarm` 等），不接受自定义 wav 路径。

想用自己的音效，就采用脚本里的做法：通知用 `-Silent` 关掉系统声音，再用 `SoundPlayer` 单独播放 wav 文件。把音频命名为 `notify-sound.wav` 放到 `.claude` 目录即可，删掉就退回 `Reminder`。

## 踩过的坑

### 坑一：stdin 的编码

一开始用 `[Console]::In.ReadToEnd()` 读 stdin，结果 JSON 解析一直失败，通知里只有 `unknown project`。

原因是 Windows 中文环境下控制台默认用 GBK，而 Claude Code 传进来的是 UTF-8 字节，读进来就乱码了，`ConvertFrom-Json` 直接解析失败。

修法是显式按 UTF-8 读：

```powershell
$reader = New-Object System.IO.StreamReader(
  [Console]::OpenStandardInput(),
  [System.Text.Encoding]::UTF8
)
$raw = $reader.ReadToEnd()
```

### 坑二：Stop hook 比想象中频繁

`Stop` 不是「长任务结束」才触发，而是**每次回复结束都触发**。日常短对话也会弹一条。

如果嫌吵，有两个方向：

- 换成 `Notification` 事件，只在需要你确认、或者空闲等待时提醒；
- 保留 `Stop`，在脚本里判断本轮耗时，超过阈值才弹。

另外，手动按 Esc 中断的那一轮不会触发；子 agent 结束走的是另一个事件 `SubagentStop`。

### 坑三：一次看到两条通知

调试时看到两条一模一样的通知，一度以为 hook 被注册了两次。

实际是「手动跑了一次测试脚本 + 这一轮回复结束自动触发」各一条。加日志记录时间戳和 PID 后确认，每轮只执行一次。

### 坑四：自定义声音不生效

直接写 `-Sound "C:\path\sound.wav"` 会报错，因为参数只接受内置声音名的白名单。改用 `-Silent` + `SoundPlayer` 才解决。

## 总结

整套配置下来只有三样东西：

1. 一个 `notify.ps1` 脚本；
2. 一份 `settings.json` 里的 `Stop` hook；
3. 可选的 `notify-logo.png` 和 `notify-sound.wav`。

配好之后，Claude Code 每跑完一轮，电脑就会「叮」一声，通知里写着是哪个项目、刚完成了什么任务。不用再时不时切回终端看进度了。
