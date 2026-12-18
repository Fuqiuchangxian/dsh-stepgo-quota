# dsh-stepgo-quota · StepGo 额度监控

> 在 **DeepSeek Harness** 的输入框下方和左侧边栏底部实时查看 StepGo CLI（`stepgo usage`）的 API 额度余额与使用进度，支持手动一键刷新与每 5 分钟自动更新。
>
> *Display real-time StepGo CLI API quota (`stepgo usage`) in DeepSeek Harness — with 5-minute auto-refresh and one-click manual refresh.*

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
![DSH ^0.3.0-rc.1](https://img.shields.io/badge/DSH-%5E0.3.0--rc.1-4D6BFE.svg)
![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-2BB69B.svg)

---

## ✨ 功能特性 / Features

- **双位置实时显示**：
  - **输入框下方**（`conversation.composer.dock`）：与原生对话统计并排显示圆环进度与 `剩余金额 · 已用百分比`。
  - **左侧边栏底部**（`sidebar.footer.action`）：宽栏显示图标与剩余金额，收起为窄栏时自动折叠为紧凑圆环图标。
- **点击查看完整详情**：弹出浮层展示套餐名称与周期、进度条、已用 / 总额 / 剩余金额、当前 StepGo 账号及上次更新时间。
- **自动 + 手动刷新**：
  - 页面加载时自动读取一次，之后**每 5 分钟**自动执行 `stepgo usage` 更新。
  - 点击弹窗内的 **「刷新 / Refresh」** 可绕过缓存立即重新读取。
  - 读取失败时清晰展示错误原因与重试按钮，**不会把失败误显示为 0 余额**，并保留上一次成功读数。
- **零写死、零外部依赖**：
  - 账号、套餐名、周期、币种与金额完全从本机 `stepgo usage` 输出实时解析。
  - 复用 DSH 语义主题变量（`--dsw-alias-*`），自动适配亮色 / 暗色主题与中英文界面。
  - 零第三方依赖、无构建脚本，安装即用。

---

## 📦 安装方法 / Installation

> **前置条件**：本机已安装并登录 StepGo CLI，在终端执行 `stepgo usage` 能正常输出额度信息。

### 方式一：复制一句话给 DeepSeek Harness Agent 自动安装（最简单）

打开 DeepSeek Harness 任意对话，直接复制下面这段话发给 Agent：

```text
请帮我安装这个 DeepSeek Harness 插件：https://github.com/Fuqiuchangxian/dsh-stepgo-quota
使用 plugin_manager 的 install_bundle 直接安装并启用，装完告诉我是否生效。
```

确认权限提示后即可立即生效，无需重启。

### 方式二：在 DeepSeek Harness 界面中手动添加

1. 打开 DeepSeek Harness → 左侧边栏 **插件（Plugins）** → **添加插件（Add plugin）**。
2. 粘贴以下任意一种地址并确认：
   - GitHub 仓库地址（推荐）：
     ```text
     https://github.com/Fuqiuchangxian/dsh-stepgo-quota
     ```
   - GitHub 简写：
     ```text
     github:Fuqiuchangxian/dsh-stepgo-quota
     ```
   - Release 压缩包直链（无需本机安装 Git）：
     ```text
     https://github.com/Fuqiuchangxian/dsh-stepgo-quota/releases/download/v1.0.0/dsh-stepgo-quota-1.0.0.tgz
     ```
3. 安装完成后无需重启；如界面暂未出现，刷新页面即可在输入框下方与左侧边栏底部看到额度读数。

### 方式三：克隆到本地目录安装

```bash
git clone https://github.com/Fuqiuchangxian/dsh-stepgo-quota.git
```

然后在 DeepSeek Harness 中打开 **插件（Plugins）** → **添加插件（Add plugin）**，填入本地 `dsh-stepgo-quota` 目录的绝对路径。

---

## ⚙️ 工作原理与可选配置 / How It Works & Configuration

- **Host 侧（`index.js`）**：通过 `child_process.execFile`（不经过 shell）调用 `stepgo usage`，按顺序查找 `~/.stepgo/bin/stepgo`、`~/.local/bin/stepgo`、`/opt/homebrew/bin/stepgo`、`/usr/local/bin/stepgo` 以及 `PATH`，解析后通过 DSH 已鉴权的 `GET /api/stepgo-quota` 内部通道提供给页面。自动读取带 10 秒防抖缓存，手动刷新（`?refresh=1`）会强制重跑。
- **Client 侧（`client.js`）**：复用宿主 React 实例渲染两处入口与共享状态 store，停用或卸载插件时自动清理全部样式、定时器与槽位。

如需自定义可执行文件路径、超时或缓存时间，可在个人 Profile 的 `cordis.patch.yml` 中覆盖配置：

```yaml
- id: stepgo-quota
  name: dsh-stepgo-quota
  config:
    binary: ''       # 指定 stepgo 可执行文件绝对路径；留空自动查找
    timeoutMs: 20000 # 单次执行超时时间（毫秒）
    cacheMs: 10000   # 自动读取缓存复用窗口（毫秒）
```

---

## 🛡️ 权限与限制说明 / Permissions & Limits

- 仅在本机调用 `stepgo usage` 并通过 DSH 已鉴权的连接返回给当前用户页面，不上传任何数据到第三方服务器。
- 默认面板展示解析到的套餐列表；暂不拉取 `stepgo usage --details` 的分模型 token 明细。
- 停用或移除插件仅移除界面读数与定时任务，不影响本机 StepGo CLI 本身。

---

## 📁 项目结构 / Project Structure

```text
dsh-stepgo-quota/
├── package.json       # DSH bundle 清单与客户端注入声明
├── cordis.patch.yml   # 插件挂载补丁与默认配置
├── index.js           # Host 侧插件（执行 stepgo usage、解析输出与鉴权路由）
├── client.js          # Client 侧 UI（双槽位读数、弹窗详情、定时与手动刷新）
├── icon.svg           # 插件图标（36×36 矢量）
├── locale/
│   ├── zh.json        # 中文插件元数据
│   └── en.json        # English plugin metadata
├── CHANGELOG.md       # 版本变更记录
├── LICENSE            # MIT 开源协议
└── README.md
```

---

## 📄 开源协议 / License

[MIT](./LICENSE) © 2026 [坏毛巾大盗 (Fuqiuchangxian)](https://github.com/Fuqiuchangxian)
