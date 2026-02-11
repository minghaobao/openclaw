import type { XhsConfig, XhsPost } from '../types'
import { XhsBrowserManager } from '../publisher/browser'
import { XhsAuth } from '../publisher/auth'
import { XhsPublisher } from '../publisher/post'
import { AccountManager } from '../accounts/manager'

interface AgentToolDefinition {
  name: string
  description: string
  parameters: Record<string, unknown>
  execute: (toolId: string, params: Record<string, unknown>) => Promise<ToolResult>
}

interface ToolResult {
  content: Array<{ type: 'text'; text: string }>
  details?: Record<string, unknown>
}

export function createXhsAgentTools(config: XhsConfig): AgentToolDefinition[] {
  const browserManager = new XhsBrowserManager(config)
  const auth = new XhsAuth(config.cookiesDir)
  const accountManager = new AccountManager(config.cookiesDir, config.defaultAccount)

  const publishPostTool: AgentToolDefinition = {
    name: 'xhs_publish_post',
    description:
      '在小红书发布图文帖子。提供标题、内容、图片路径和可选标签，自动登录指定账号并发布。',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: '帖子标题（不超过 60 字符）'
        },
        content: {
          type: 'string',
          description: '帖子正文内容'
        },
        imagePaths: {
          type: 'array',
          items: { type: 'string' },
          description: '图片文件路径数组（本地绝对路径）'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: '话题标签数组（可选，例如 ["AI", "科技"]）'
        },
        account: {
          type: 'string',
          description: '账号名称（可选，默认使用配置的默认账号）'
        }
      },
      required: ['title', 'content', 'imagePaths'],
      additionalProperties: false
    },
    async execute(_toolId: string, params: Record<string, unknown>): Promise<ToolResult> {
      const post: XhsPost = {
        title: String(params.title || ''),
        content: String(params.content || ''),
        imagePaths: Array.isArray(params.imagePaths)
          ? (params.imagePaths as string[])
          : [],
        tags: Array.isArray(params.tags) ? (params.tags as string[]) : undefined,
        account: typeof params.account === 'string' ? params.account : undefined
      }

      try {
        // 选择账号
        let accountName = post.account
        if (!accountName) {
          const defaultAccount = await accountManager.getDefaultAccount()
          if (!defaultAccount) {
            return {
              content: [
                {
                  type: 'text',
                  text: '❌ 没有可用的账号。请先通过 `openclaw xhs login` 添加账号。'
                }
              ]
            }
          }
          accountName = defaultAccount
        }

        // 验证账号
        await accountManager.validateAccount(accountName)

        // 启动浏览器
        await browserManager.launch()
        const page = await browserManager.createPage()

        // 加载 Cookie 并验证登录
        const cookies = await auth.loadCookies(accountName)
        await auth.applyCookies(page, cookies)

        const isLoggedIn = await auth.verifyLogin(page)
        if (!isLoggedIn) {
          await browserManager.close()
          return {
            content: [
              {
                type: 'text',
                text: `❌ 账号 "${accountName}" 未登录或 Cookie 已过期。请通过 \`openclaw xhs login ${accountName}\` 重新登录。`
              }
            ]
          }
        }

        // 发布帖子
        const publisher = new XhsPublisher(page, config.slowMo)
        const result = await publisher.publishPost(post)

        await browserManager.close()

        return {
          content: [
            {
              type: 'text',
              text: `✅ 发帖成功！\n标题: ${post.title}\n账号: ${accountName}\n时间: ${result.timestamp}`
            }
          ],
          details: {
            success: true,
            postUrl: result.postUrl,
            message: result.message
          }
        }
      } catch (error) {
        await browserManager.close()
        const message =
          error instanceof Error ? error.message : String(error)
        return {
          content: [
            {
              type: 'text',
              text: `❌ 发帖失败: ${message}`
            }
          ],
          details: {
            success: false,
            error: message
          }
        }
      }
    }
  }

  const checkLoginTool: AgentToolDefinition = {
    name: 'xhs_check_login',
    description: '检查指定小红书账号的登录状态。验证 Cookie 是否有效。',
    parameters: {
      type: 'object',
      properties: {
        account: {
          type: 'string',
          description: '账号名称（可选，默认检查默认账号）'
        }
      },
      required: [],
      additionalProperties: false
    },
    async execute(_toolId: string, params: Record<string, unknown>): Promise<ToolResult> {
      try {
        // 选择账号
        let accountName = typeof params.account === 'string' ? params.account : undefined
        if (!accountName) {
          const defaultAccount = await accountManager.getDefaultAccount()
          if (!defaultAccount) {
            return {
              content: [
                {
                  type: 'text',
                  text: '❌ 没有可用的账号。'
                }
              ]
            }
          }
          accountName = defaultAccount
        }

        // 验证账号存在
        await accountManager.validateAccount(accountName)

        // 启动浏览器
        await browserManager.launch()
        const page = await browserManager.createPage()

        // 加载 Cookie 并检查登录
        const cookies = await auth.loadCookies(accountName)
        await auth.applyCookies(page, cookies)

        const isLoggedIn = await auth.verifyLogin(page)

        await browserManager.close()

        if (isLoggedIn) {
          return {
            content: [
              {
                type: 'text',
                text: `✅ 账号 "${accountName}" 已登录且可用。`
              }
            ],
            details: {
              account: accountName,
              loggedIn: true
            }
          }
        } else {
          return {
            content: [
              {
                type: 'text',
                text: `❌ 账号 "${accountName}" 未登录或 Cookie 已过期。请运行 \`openclaw xhs login ${accountName}\` 重新登录。`
              }
            ],
            details: {
              account: accountName,
              loggedIn: false
            }
          }
        }
      } catch (error) {
        await browserManager.close()
        const message =
          error instanceof Error ? error.message : String(error)
        return {
          content: [
            {
              type: 'text',
              text: `❌ 检查登录状态失败: ${message}`
            }
          ],
          details: {
            error: message
          }
        }
      }
    }
  }

  const listAccountsTool: AgentToolDefinition = {
    name: 'xhs_list_accounts',
    description: '列出所有已配置的小红书账号。',
    parameters: {
      type: 'object',
      properties: {},
      required: [],
      additionalProperties: false
    },
    async execute(_toolId: string): Promise<ToolResult> {
      try {
        const accounts = await accountManager.listAccounts()

        if (accounts.length === 0) {
          return {
            content: [
              {
                type: 'text',
                text: '📋 暂无已配置的账号。请通过 `openclaw xhs login <account-name>` 添加账号。'
              }
            ],
            details: {
              accounts: []
            }
          }
        }

        const accountList = accounts
          .map(
            (a, i) =>
              `${i + 1}. ${a.name} (${a.available ? '✅ 可用' : '❌ 不可用'})`
          )
          .join('\n')

        return {
          content: [
            {
              type: 'text',
              text: `📋 已配置的账号 (共 ${accounts.length} 个):\n\n${accountList}`
            }
          ],
          details: {
            accounts: accounts.map((a) => ({
              name: a.name,
              available: a.available
            }))
          }
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error)
        return {
          content: [
            {
              type: 'text',
              text: `❌ 列出账号失败: ${message}`
            }
          ],
          details: {
            error: message
          }
        }
      }
    }
  }

  return [publishPostTool, checkLoginTool, listAccountsTool]
}
