# 快速启动指南

## 1️⃣ 安装扩展

```bash
cd extensions/xhs-publisher
pnpm install
pnpm build
```

## 2️⃣ 添加小红书账号

打开浏览器，手动登录小红书，然后保存 Cookie：

```bash
openclaw xhs login myaccount
```

浏览器会自动打开小红书。完成登录后，按 Enter 键保存 Cookie。

## 3️⃣ 验证账号

检查账号是否成功登录：

```bash
openclaw xhs accounts check myaccount
```

输出应该显示 `✅ 已登录`。

## 4️⃣ 发布帖子

### 方式 A：CLI 命令

```bash
openclaw xhs publish \
  --title "我的小红书" \
  --content "这是第一篇文章\n支持多行文本" \
  --image /path/to/image1.jpg /path/to/image2.jpg \
  --tags AI 小红书 \
  --account myaccount
```

### 方式 B：AI 对话

在 OpenClaw 对话中：

```
你: 请帮我发一篇关于 AI 的小红书帖子。
    标题是"AI 的未来"，内容是"AI 将改变世界"。
    图片在 /home/user/ai.jpg

Claude: 调用 xhs_publish_post 工具
  → 加载账号 Cookie
  → 打开发帖页面
  → 上传图片
  → 填写标题和内容
  → 发布成功！
```

## 5️⃣ 管理账号

### 列出所有账号

```bash
openclaw xhs accounts list
```

### 检查所有账号状态

```bash
openclaw xhs accounts check
```

### 重新登录（Cookie 过期）

```bash
openclaw xhs login myaccount
```

## 6️⃣ 配置调整

编辑 OpenClaw 配置文件（通常在 `~/.openclaw/config.json` 或项目根目录的 `.clawdbotrc.json`）：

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

## 常见问题

### Q: 浏览器无法打开？
- 检查 Chromium 是否安装：`pnpm install` 会自动下载
- 如果仍有问题，运行：`npx playwright install chromium`

### Q: 登录后仍显示未登录？
- Cookie 可能已过期，重新登录：`openclaw xhs login myaccount`
- 检查 Cookie 文件是否存在：`ls ~/.openclaw/xhs-cookies/`

### Q: 发帖超时或失败？
- 增加延迟：将 `slowMo` 改为 300-500
- 检查网络连接
- 检查小红书是否更新了选择器（运行有头模式调试）

### Q: 怎样启用有头模式调试？
编辑配置：
```json
{
  "xhs-publisher": {
    "headless": false
  }
}
```

这样浏览器会显示在屏幕上，便于观察问题。

## 文件结构

```
~/.openclaw/xhs-cookies/        # Cookie 文件目录
├── myaccount.json              # 账号 1 的 Cookie
└── another.json                # 账号 2 的 Cookie
```

每个 JSON 文件包含：
- `account`: 账号名
- `cookies`: Playwright Cookie 数据
- `savedAt`: 保存时间戳
- `userInfo`: 用户信息（可选）

## 下一步

- 📖 [完整文档](README.md)
- 🛠️ [开发指南](#)
- 💬 [常见问题](#)

---

**提示**: 通过 `openclaw xhs -h` 查看所有可用命令。
