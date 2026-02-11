# 小红书自动发帖 OpenClaw 扩展

通过 OpenClaw 自动在小红书发布图文内容。支持多账号管理、CLI 命令、以及 AI Agent 工具集成。

## 快速开始

### 1. 安装扩展

```bash
cd extensions/xhs-publisher
pnpm install
pnpm build
```

### 2. 添加小红书账号

```bash
openclaw xhs login myaccount
```

打开浏览器，在小红书完成登录，然后按 Enter 键自动保存 Cookie。

### 3. 发布帖子

**CLI 方式**：
```bash
openclaw xhs publish \
  --title "我的新帖子" \
  --content "这是一个很有趣的内容..." \
  --image ./photo1.jpg ./photo2.jpg \
  --tags AI 科技 \
  --account myaccount
```

**AI 对话方式**：
```
你: "请发一篇关于 AI 的小红书帖子..."
Claude: 使用 xhs_publish_post 工具发布
```

## 核心功能

### CLI 命令

- `openclaw xhs publish` - 发布帖子
- `openclaw xhs login [account]` - 登录账号
- `openclaw xhs accounts list` - 列出账号
- `openclaw xhs accounts check` - 检查登录状态

### Agent 工具

- `xhs_publish_post` - 发布帖子（支持标题、内容、图片、标签）
- `xhs_check_login` - 检查账号登录状态
- `xhs_list_accounts` - 列出所有账号

## 配置

编辑 OpenClaw 配置 (`~/.openclaw/config.json` 或 `.clawdbotrc.json`)：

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
- `enabled`: 是否启用插件
- `cookiesDir`: Cookie 存储目录
- `defaultAccount`: 默认账号
- `headless`: 无头模式（true=无界面, false=有界面调试）
- `slowMo`: 操作延迟(ms)，防反爬

## 项目结构

```
extensions/xhs-publisher/
├── src/
│   ├── types.ts                # 类型定义
│   ├── config-schema.ts        # 配置解析
│   ├── publisher/
│   │   ├── browser.ts          # Playwright 浏览器管理
│   │   ├── auth.ts             # Cookie 认证
│   │   └── post.ts             # 发帖核心逻辑
│   ├── accounts/
│   │   └── manager.ts          # 账号管理
│   ├── tools/
│   │   └── agent-tools.ts      # Agent 工具
│   ├── cli/
│   │   └── commands.ts         # CLI 命令
│   └── __tests__/              # 测试
├── index.ts                    # 插件入口
├── openclaw.plugin.json        # 插件元数据
└── package.json
```

## 技术架构

- **浏览器自动化**: Playwright (Chromium)
- **认证方式**: Cookie 文件存储
- **账号管理**: JSON 文件存储多账号
- **反爬机制**: 操作延迟 + User-Agent 伪装

## 文件说明

### src/publisher/browser.ts
浏览器生命周期管理：
- `launch()` - 启动浏览器
- `createPage()` - 创建页面
- `close()` - 关闭浏览器

### src/publisher/auth.ts
认证和 Cookie 管理：
- `loadCookies()` - 加载 Cookie
- `saveCookies()` - 保存 Cookie
- `applyCookies()` - 应用 Cookie
- `verifyLogin()` - 验证登录状态

### src/publisher/post.ts
发帖核心逻辑：
- `publishPost()` - 完整发帖流程
- `uploadImages()` - 图片上传
- `fillTitle()` - 填写标题
- `fillContent()` - 填写正文
- `addTags()` - 添加标签
- `submitPost()` - 提交发布

### src/accounts/manager.ts
账号管理：
- `listAccounts()` - 列出账号
- `getDefaultAccount()` - 获取默认账号
- `accountExists()` - 检查账号存在
- `validateAccount()` - 验证账号

### src/tools/agent-tools.ts
3 个 Agent 工具的定义和实现

### src/cli/commands.ts
4 个 CLI 命令的定义和实现

## 测试

```bash
# 运行所有测试
pnpm test

# 监视模式
pnpm test:watch

# 生成覆盖率
pnpm test:coverage
```

当前测试覆盖：
- ✅ 配置解析 (config.test.ts)
- ✅ Cookie 认证 (auth.test.ts)
- ✅ 账号管理 (accounts.test.ts)
- ✅ Agent 工具 (agent-tools.test.ts)
- ✅ 集成测试骨架 (publisher.test.ts)

## Cookie 存储位置

```
~/.openclaw/xhs-cookies/
├── account1.json
├── account2.json
└── account3.json
```

每个文件包含：
- `account`: 账号名称
- `cookies`: Playwright Cookie 数组
- `savedAt`: 保存时间
- `userInfo`: 可选的用户信息

## 常见问题

### 登录后发帖仍失败

1. 检查账号状态：
   ```bash
   openclaw xhs accounts check myaccount
   ```

2. 重新登录：
   ```bash
   openclaw xhs login myaccount
   ```

3. 尝试有头模式调试：
   修改配置 `headless: false` 查看实际操作

### 图片上传失败

- 确保图片路径正确
- 增加 `slowMo` 至 200-500ms
- 检查网络连接

### Cookie 过期

运行登录命令重新获取 Cookie：
```bash
openclaw xhs login myaccount
```

## 最佳实践

1. **定期验证账号**
   ```bash
   openclaw xhs accounts check
   ```

2. **设置合理延迟**
   - 频繁发帖：200-500ms
   - 正常使用：100ms (默认)

3. **备份 Cookie**
   定期备份 `~/.openclaw/xhs-cookies/` 目录

4. **调试模式**
   ```json
   {
     "xhs-publisher": {
       "headless": false
     }
   }
   ```

## 性能建议

- 单次发帖时间：2-5 分钟（包括浏览器启动）
- 推荐批量发帖间隔：5-10 分钟
- 过于频繁发帖可能触发小红书防爬机制

## 隐私和安全

⚠️ **重要**: Cookie 文件包含敏感登录信息
- 不要分享 `~/.openclaw/xhs-cookies/` 目录
- 不要在版本控制中提交 Cookie 文件
- 定期检查账号登录状态
- 谨慎使用公共设备

## 许可证

MIT

## 开发者

OpenClaw Contributors
