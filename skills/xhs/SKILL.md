---
name: xhs
description: "在小红书（XHS）发布帖子、管理预设账号、查看发帖状态。支持批量发布、多账号轮换、自动上传图片。"
metadata:
  openclaw:
    emoji: "📕"
    requires:
      bins: []
    install:
      - extensions/xhs-publisher
---

# 小红书发帖助手

通过 OpenClaw 自动在小红书发布图文内容。支持多账号管理、CLI 命令、以及 AI Agent 工具集成。

## 核心功能

### 1. 发布图文帖子
在小红书自动发布标题、正文、图片、标签。支持手动 CLI 或 AI 对话调用。

### 2. 多账号管理
支持多个小红书账号，通过 Cookie 文件存储认证信息，避免每次重新登录。

### 3. 登录验证
检查账号登录状态，确保 Cookie 有效。

## 使用方式

### 初始化：添加小红书账号

```bash
openclaw xhs login myaccount
```

打开浏览器，在小红书完成登录，然后按 Enter 键自动保存 Cookie。

### CLI 命令：手动发帖

```bash
# 发布帖子（指定账号）
openclaw xhs publish \
  --title "我的新帖子" \
  --content "这是一个很有趣的内容..." \
  --image ./photo1.jpg ./photo2.jpg \
  --tags AI 科技 \
  --account myaccount

# 发布帖子（使用默认账号）
openclaw xhs publish \
  --title "标题" \
  --content "内容" \
  --image ./photo.jpg
```

### 账号管理命令

```bash
# 列出所有已配置的账号
openclaw xhs accounts list

# 检查账号登录状态
openclaw xhs accounts check [account]

# 检查所有账号状态
openclaw xhs accounts check
```

### AI Agent 工具：对话调用

在 OpenClaw 对话中，可直接使用以下工具：

#### 1. `xhs_publish_post` - 发布帖子

```
你: "请发一篇关于 AI 的小红书帖子，标题是 '大模型的未来'，内容是 '...'，图片在 /path/to/image.jpg"

Claude: 调用 xhs_publish_post 工具
  - 加载账号 Cookie
  - 验证登录状态
  - 发布帖子
  - 返回帖子链接
```

**参数**：
- `title` (必需): 帖子标题
- `content` (必需): 帖子正文
- `imagePaths` (必需): 图片路径数组
- `tags` (可选): 话题标签，例如 ["AI", "科技"]
- `account` (可选): 指定账号，默认使用第一个可用账号

#### 2. `xhs_check_login` - 检查登录状态

```
你: "检查一下我的小红书账号 'myaccount' 是否登录了"

Claude: 调用 xhs_check_login 工具
  - 加载账号 Cookie
  - 验证登录状态
  - 返回登录结果
```

**参数**：
- `account` (可选): 账号名称，默认检查默认账号

#### 3. `xhs_list_accounts` - 列出所有账号

```
你: "列出我配置的所有小红书账号"

Claude: 调用 xhs_list_accounts 工具
  - 扫描 Cookie 目录
  - 返回所有账号列表
```

## 配置文件

编辑 OpenClaw 配置，设置小红书插件参数：

```json
{
  "xhs-publisher": {
    "enabled": true,
    "cookiesDir": "~/.openclaw/xhs-cookies",
    "defaultAccount": "myaccount",
    "headless": true,
    "slowMo": 100
  }
}
```

**配置说明**：
- `enabled`: 是否启用插件（true/false）
- `cookiesDir`: Cookie 文件存储目录（默认 `~/.openclaw/xhs-cookies`）
- `defaultAccount`: 默认账号名称（可选）
- `headless`: 无头模式（true=无界面, false=有界面，用于调试）
- `slowMo`: 操作延迟(ms)，防反爬检测（默认 100ms）

## 文件存储位置

- **Cookie 文件**: `~/.openclaw/xhs-cookies/*.json`
  - 格式: `account_name.json`，包含 Playwright Cookie 信息

## 常见问题

### Q: 如何添加新账号？
```bash
openclaw xhs login newaccount
```

### Q: Cookie 过期了怎么办？
```bash
openclaw xhs login myaccount
```
重新登录即可覆盖旧的 Cookie。

### Q: 可以同时发布多个账号吗？
可以，通过 `--account` 参数指定账号，或使用 AI 对话逐个调用发布工具。

### Q: 图片上传失败？
- 确保图片路径正确且文件存在
- 尝试增加 `slowMo` 配置（例如改为 200-500ms）
- 检查网络连接

### Q: 发帖一直失败？
- 运行 `openclaw xhs accounts check` 检查账号状态
- 如果未登录，重新登录: `openclaw xhs login accountname`
- 查看浏览器是否被小红书检测为机器人（可尝试有头模式调试）

## 最佳实践

1. **定期验证账号**
   ```bash
   openclaw xhs accounts check
   ```

2. **使用恰当的延迟**
   - 频繁发帖：增加 `slowMo` 至 200-500ms
   - 正常使用：保持默认 100ms

3. **管理 Cookie 文件**
   - 定期备份 `~/.openclaw/xhs-cookies/`
   - 不要泄露 Cookie 文件（包含敏感登录信息）

4. **调试时使用有头模式**
   ```json
   {
     "xhs-publisher": {
       "headless": false
     }
   }
   ```

## 隐私和安全

- Cookie 文件存储本地，包含敏感登录信息
- 不要分享 `~/.openclaw/xhs-cookies/` 目录
- 定期检查账号登录状态
- 发帖过于频繁可能触发小红书防爬机制

---

**需要帮助？** 运行 `openclaw xhs -h` 查看所有命令。
