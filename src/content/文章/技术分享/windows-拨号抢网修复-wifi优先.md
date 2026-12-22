---
title: 宽带拨号一连接就断网？让 WiFi 热点永远优先的 Windows 终极修复
published: 2026-12-13
tags:
  - Windows
  - 网络
  - PowerShell
  - 教程
description: 宽带拨号和 WiFi 热点一起用，拨号一连上就把网抢走？调跃点数根本压不住。本文记录完整排查过程，找到根因 IpPrioritizeRemote，给出"关默认网关 + 固定跃点 + 计划任务兜底"三层方案：WiFi 在线永远走 WiFi，人走 WiFi 断、宽带自动续上。附全部脚本，换台电脑照着做就能复现。
---

> 先说结论：拨号抢网的根因不是跃点数，而是拨号连接自带的"在远程网络上使用默认网关"（`IpPrioritizeRemote=1`）。关掉它，再配一个计划任务做兜底，就能实现：**WiFi 在线永远走 WiFi，WiFi 断了自动回落拨号，重启不失效，全程零手动**。

---

## 场景：宽带拨号 + WiFi 热点，两个一起用

我的使用环境：

- 电脑插着网线，走 **PPPoE 拨号**（"宽带连接"）上网；
- 同时连着**手机热点 WiFi**，外网优先走热点；
- 目标：拨号连着、热点也连着，外网走 WiFi；**人一走、热点断了，宽带自动续上**，全程不断网、不用手动切。

听起来很简单，实际上 Windows 在这件事上埋了三层坑。

## 踩坑实录：为什么调跃点数没用

### 坑一：接口跃点数压不住拨号

第一反应是改接口跃点数（Metric 越小优先级越高）：

```powershell
Set-NetIPInterface -InterfaceAlias "WLAN" -AutomaticMetric Disabled -InterfaceMetric 10
```

改完一查，WLAN 是 10，宽带连接是 35，理论上 WiFi 赢。结果 `Find-NetRoute` 显示系统**依然走拨号**。

### 坑二：直接改路由跃点也没用

把拨号那条默认路由的跃点直接拉到 9999：

```powershell
Set-NetRoute -InterfaceIndex <拨号ifIndex> -DestinationPrefix "0.0.0.0/0" -RouteMetric 9999
```

路由表里明明白白：拨号 9999+9999，WiFi 10+10。系统选路**还是拨号**。

### 坑三：删掉拨号默认路由，直接没网

更狠一点，WiFi 在线时直接把拨号的默认路由删了——结果**整机断网**，连 WiFi 都出不去。断开拨号才恢复。

这说明拨号连接在路由表之外还有更深层的流量劫持机制。

### 附赠坑：NCSI 误判死循环

排查中还发现 Windows 把 WiFi 标记为"仅本地网络"（`Get-NetConnectionProfile` 显示 `LocalNetwork`），但强制走 WiFi 测试明明能上网（ping 28ms、HTTP 200）。原因是联网探测（NCSI）的包被路由去了拨号，探测失败 → WiFi 被标记没网 → 系统更偏向拨号，死循环。

## 根因：IpPrioritizeRemote

打开拨号配置文件：

```text
%APPDATA%\Microsoft\Network\Connections\Pbk\rasphone.pbk
```

在 `[宽带连接]` 小节里找到：

```text
IpPrioritizeRemote=1
```

这就是拨号属性里那个 **"在远程网络上使用默认网关"** 选项。只要它是 1，Windows 就会把拨号当作强制出口，跃点数、路由表都压不住。**改成 0，问题根治。**

## 修复方案：三层结构（换电脑照做）

### 第一步：关掉拨号的"在远程网络上使用默认网关"（根因）

**图形界面做法（推荐，任何电脑通用）：**

1. `Win + R` 输入 `rasphone` 回车；
2. 选中你的拨号连接 → 右键"属性"；
3. "网络"选项卡 → 双击"Internet 协议版本 4 (TCP/IPv4)"；
4. 点"高级" → **取消勾选"在远程网络上使用默认网关"**；
5. 确定保存，**重新拨号一次**生效。

**PowerShell 做法（管理员）：**

```powershell
$pbk = "$env:APPDATA\Microsoft\Network\Connections\Pbk\rasphone.pbk"
Copy-Item $pbk "$pbk.bak" -Force   # 先备份
(Get-Content $pbk -Raw) -replace 'IpPrioritizeRemote=1','IpPrioritizeRemote=0' |
    Set-Content $pbk -NoNewline -Encoding Default
```

注意：

- 如果拨号连接是"所有用户"创建的，文件在 `%ProgramData%\Microsoft\Network\Connections\Pbk\rasphone.pbk`；
- 改完必须**重新拨号**才生效，不用重启。

### 第二步：固定 WiFi 跃点数（保险）

```powershell
Set-NetIPInterface -InterfaceAlias "WLAN" -AutomaticMetric Disabled -InterfaceMetric 10
```

网卡名按实际改（有的机器叫 `Wi-Fi`，用 `Get-NetIPInterface` 查看）。这个设置保存在网卡配置里，重启不丢。

### 第三步：计划任务兜底（WiFi 断了自动回落拨号）

第一步之后拨号不再提供外网出口，那 WiFi 断开时怎么办？用一个计划任务自动管理：

- **WiFi 在线** → 确保拨号没有默认路由（双保险）；
- **WiFi 断开** → 自动给拨号补一条默认路由，外网回落拨号；
- 触发时机：**开机登录、拨号成功、任何网络连接/断开事件**。

新建一个**固定不动的文件夹**（比如 `C:\Tools\WiFiPriority\`），放两个脚本。

> ⚠️ 脚本含中文，保存为 **UTF-8 with BOM**，否则 Windows PowerShell 5.1 会乱码。

**脚本一：WiFiPriority-Guard.ps1（守护逻辑）**

```powershell
# WiFi 在线时移除拨号默认路由，WiFi 掉线时补回去
$WlanAlias  = 'WLAN'      # 无线网卡名，按实际改
$PppoeAlias = '宽带连接'  # 拨号连接名，按实际改

$ErrorActionPreference = 'Continue'
$logPath = Join-Path $PSScriptRoot 'WiFiPriority.log'
function Write-Log([string]$msg) {
    Add-Content -Path $logPath -Value ('[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg) -Encoding UTF8
}

# 最多等 10 秒，让 WLAN 连上并拿到默认路由（连接事件触发时 DHCP 可能还没完成）
$wlanRoute = $null
for ($i = 0; $i -lt 5; $i++) {
    $wlanIf = Get-NetIPInterface -InterfaceAlias $WlanAlias -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object { $_.ConnectionState -eq 'Connected' }
    if ($wlanIf) {
        $wlanRoute = Get-NetRoute -InterfaceIndex $wlanIf.ifIndex -AddressFamily IPv4 -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue
    }
    if ($wlanRoute) { break }
    Start-Sleep -Seconds 2
}

# WiFi 优先级固定为 10
try { Set-NetIPInterface -InterfaceAlias $WlanAlias -AddressFamily IPv4 -AutomaticMetric Disabled -InterfaceMetric 10 -ErrorAction Stop } catch {}

$pppoeIf = Get-NetIPInterface -InterfaceAlias $PppoeAlias -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.ConnectionState -eq 'Connected' }

if ($pppoeIf) {
    $pppoeDefault = Get-NetRoute -InterfaceIndex $pppoeIf.ifIndex -AddressFamily IPv4 -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue
    if ($wlanRoute) {
        if ($pppoeDefault) {
            Remove-NetRoute -InterfaceIndex $pppoeIf.ifIndex -DestinationPrefix '0.0.0.0/0' -Confirm:$false -ErrorAction SilentlyContinue
            Write-Log 'WiFi UP -> removed PPPoE default route'
        }
    } elseif (-not $pppoeDefault) {
        New-NetRoute -InterfaceIndex $pppoeIf.ifIndex -DestinationPrefix '0.0.0.0/0' -NextHop '0.0.0.0' -RouteMetric 1 -PolicyStore ActiveStore -ErrorAction SilentlyContinue | Out-Null
        Write-Log 'WiFi DOWN -> restored PPPoE default route'
    }
}

# 记录实际选路，方便追溯
try {
    $best = Find-NetRoute -RemoteIPAddress 223.5.5.5 -ErrorAction Stop | Select-Object -First 1
    Write-Log ('BEST -> ' + $best.InterfaceAlias + ' src ' + $best.IPAddress)
} catch { Write-Log ('TRACE failed: ' + $_.Exception.Message) }
```

**脚本二：WiFiPriority-Setup.ps1（管理员运行一次）**

```powershell
$ErrorActionPreference = 'Stop'

# 1) 立即执行一次守护
& (Join-Path $PSScriptRoot 'WiFiPriority-Guard.ps1')

# 2) 注册计划任务：登录时 + 拨号成功 + 网络连接/断开事件
$guardPath = Join-Path $PSScriptRoot 'WiFiPriority-Guard.ps1'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
    -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "{0}"' -f $guardPath)

$logonTrigger = New-ScheduledTaskTrigger -AtLogOn

$eventXml = '<QueryList><Query Id="0" Path="Application"><Select Path="Application">*[System[Provider[@Name=''Microsoft-Windows-RasClient''] and EventID=20225]]</Select></Query><Query Id="1" Path="Microsoft-Windows-NetworkProfile/Operational"><Select Path="Microsoft-Windows-NetworkProfile/Operational">*[System[(EventID=10000 or EventID=10001)]]</Select></Query></QueryList>'
$cimClass = Get-CimClass -Namespace 'root/Microsoft/Windows/TaskScheduler' -ClassName 'MSFT_TaskEventTrigger'
$eventTrigger = New-CimInstance -CimClass $cimClass -ClientOnly -Property @{ Enabled = $true; Subscription = $eventXml }

$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$settings  = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 5)

Register-ScheduledTask -TaskName 'WiFiPriority' -Action $action -Trigger @($logonTrigger, $eventTrigger) `
    -Principal $principal -Settings $settings -Description 'WiFi preferred; PPPoE dial-up as fallback.' -Force

Get-ScheduledTask -TaskName 'WiFiPriority' | Select-Object TaskName, State
```

运行方式：管理员 PowerShell 里执行

```powershell
powershell -ExecutionPolicy Bypass -File "C:\Tools\WiFiPriority\WiFiPriority-Setup.ps1"
```

看到 `State: Ready` 就装好了。任务以 SYSTEM 身份运行，**不依赖任何第三方软件常驻**，开机自动生效。

## 验证

```powershell
# 1. 系统实际选路：第一行应该是 WLAN
Find-NetRoute -RemoteIPAddress 223.5.5.5 | Select-Object -First 1 InterfaceAlias, IPAddress

# 2. 外网第一跳应该是 WiFi 网关（网关透明时可能显示上游 IP，以 Find-NetRoute 为准）
tracert -d -h 2 223.5.5.5

# 3. 连通性
ping 223.5.5.5
curl.exe -s -m 8 -o NUL -w "HTTP %{http_code}`n" http://www.msftconnecttest.com/connecttest.txt
```

每次拨号、断网、切换，守护脚本都会往 `WiFiPriority.log` 追加记录，出问题直接看日志最后几行。

## 回滚（恢复原样）

```powershell
# 管理员执行
schtasks /Delete /TN "WiFiPriority" /F
Set-NetIPInterface -InterfaceAlias "WLAN" -AutomaticMetric Enabled
Copy-Item "$env:APPDATA\Microsoft\Network\Connections\Pbk\rasphone.pbk.bak" `
          "$env:APPDATA\Microsoft\Network\Connections\Pbk\rasphone.pbk" -Force
```

然后重新拨号一次，一切回到默认。

## 注意事项

- **脚本文件夹不能删、不能移动**，计划任务依赖里面的守护脚本；
- 用过 Windows"**网络重置**"、删掉重建拨号连接、重装系统后，需要重新做一遍（跑 Setup + 改 pbk）；
- 关掉远程默认网关后，拨号只覆盖自己的网段。如果内网有**跨网段的服务器**访问不了，需要手动加静态路由：`route add <目标网段> mask <掩码> <拨号网关> -p`；
- 拨号成功到任务执行之间有几秒窗口，流量可能短暂走拨号，任务跑完自动切回；
- 本方案在 Win11 实测通过，Win10 原理相同（事件 ID 一致）。

## 一句话总结

跃点数是"建议"，`IpPrioritizeRemote` 才是"命令"。关掉命令、留好建议、再加个看门的计划任务，双网共存就稳了。