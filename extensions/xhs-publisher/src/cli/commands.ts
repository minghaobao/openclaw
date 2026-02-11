import type { Command } from 'commander'
import type { XhsConfig, XhsPost } from '../types'
import { XhsBrowserManager } from '../publisher/browser'
import { XhsAuth } from '../publisher/auth'
import { XhsPublisher } from '../publisher/post'
import { AccountManager } from '../accounts/manager'

export function registerXhsCommands(program: Command, config: XhsConfig): void {
  const xhs = program.command('xhs').description('小红书自动发帖工具')

  // xhs publish 命令
  xhs
    .command('publish')
    .description('发布小红书帖子')
    .requiredOption('--title <title>', '帖子标题')
    .requiredOption('--content <content>', '帖子正文内容')
    .requiredOption('--image <paths...>', '图片路径（支持多个）')
    .option('--tags <tags...>', '话题标签（可选）')
    .option('--account <name>', '账号名称（默认使用第一个账号）')
    .action(
      async (options: {
        title: string
        content: string
        image: string[]
        tags?: string[]
        account?: string
      }) => {
        const browserManager = new XhsBrowserManager(config)
        const auth = new XhsAuth(config.cookiesDir)
        const accountManager = new AccountManager(config.cookiesDir, config.defaultAccount)

        try {
          // 选择账号
          let accountName = options.account
          if (!accountName) {
            const defaultAccount = await accountManager.getDefaultAccount()
            if (!defaultAccount) {
              console.error(
                '❌ 没有可用的账号。请先通过 `openclaw xhs login` 添加账号。'
              )
              process.exit(1)
            }
            accountName = defaultAccount
          }

          console.log(`📝 使用账号: ${accountName}`)

          // 验证账号
          await accountManager.validateAccount(accountName)

          // 启动浏览器
          console.log('🌐 启动浏览器...')
          await browserManager.launch()
          const page = await browserManager.createPage()

          // 加载 Cookie 并验证登录
          console.log('🔐 加载账号信息...')
          const cookies = await auth.loadCookies(accountName)
          await auth.applyCookies(page, cookies)

          const isLoggedIn = await auth.verifyLogin(page)
          if (!isLoggedIn) {
            console.error(
              `❌ 账号 "${accountName}" 未登录或 Cookie 已过期。`
            )
            console.log(`请运行: openclaw xhs login ${accountName}`)
            await browserManager.close()
            process.exit(1)
          }

          // 发布帖子
          console.log('📤 发布帖子...')
          const post: XhsPost = {
            title: options.title,
            content: options.content,
            imagePaths: options.image,
            tags: options.tags
          }

          const publisher = new XhsPublisher(page, config.slowMo)
          const result = await publisher.publishPost(post)

          await browserManager.close()

          console.log('\n✅ 发帖成功！')
          console.log(`📌 标题: ${options.title}`)
          console.log(`👤 账号: ${accountName}`)
          console.log(`🔗 地址: ${result.postUrl}`)
          console.log(`⏰ 时间: ${result.timestamp}`)
        } catch (error) {
          await browserManager.close()
          const message =
            error instanceof Error ? error.message : String(error)
          console.error(`\n❌ 发帖失败: ${message}`)
          process.exit(1)
        }
      }
    )

  // xhs accounts 命令组
  const accounts = xhs.command('accounts').description('管理账号')

  accounts
    .command('list')
    .description('列出所有已配置的账号')
    .action(async () => {
      const accountManager = new AccountManager(
        config.cookiesDir,
        config.defaultAccount
      )

      try {
        const allAccounts = await accountManager.listAccounts()

        if (allAccounts.length === 0) {
          console.log('📋 暂无已配置的账号。')
          console.log('使用 `openclaw xhs login <account-name>` 添加账号。')
          return
        }

        console.log(`\n📋 已配置的账号 (共 ${allAccounts.length} 个):\n`)
        allAccounts.forEach((account, index) => {
          const status = account.available ? '✅' : '❌'
          const isDefault =
            account.name === config.defaultAccount ? ' (默认)' : ''
          console.log(`  ${index + 1}. ${status} ${account.name}${isDefault}`)
        })
        console.log()
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error)
        console.error(`❌ 列出账号失败: ${message}`)
        process.exit(1)
      }
    })

  accounts
    .command('check')
    .description('检查账号登录状态')
    .argument('[account]', '账号名称（可选，默认检查所有账号）')
    .action(async (account?: string) => {
      const browserManager = new XhsBrowserManager(config)
      const auth = new XhsAuth(config.cookiesDir)
      const accountManager = new AccountManager(
        config.cookiesDir,
        config.defaultAccount
      )

      try {
        let accountsToCheck = []

        if (account) {
          await accountManager.validateAccount(account)
          accountsToCheck = [account]
        } else {
          const allAccounts = await accountManager.listAccounts()
          accountsToCheck = allAccounts.map((a) => a.name)
        }

        if (accountsToCheck.length === 0) {
          console.log('📋 暂无账号。')
          return
        }

        console.log('\n🔍 检查账号登录状态:\n')

        for (const accountName of accountsToCheck) {
          try {
            await browserManager.launch()
            const page = await browserManager.createPage()

            const cookies = await auth.loadCookies(accountName)
            await auth.applyCookies(page, cookies)

            const isLoggedIn = await auth.verifyLogin(page)
            await browserManager.close()

            const status = isLoggedIn ? '✅ 已登录' : '❌ 未登录'
            console.log(`  ${status} - ${accountName}`)
          } catch {
            await browserManager.close()
            console.log(`  ❌ 错误 - ${accountName}`)
          }
        }
        console.log()
      } catch (error) {
        await browserManager.close()
        const message =
          error instanceof Error ? error.message : String(error)
        console.error(`❌ 检查登录状态失败: ${message}`)
        process.exit(1)
      }
    })

  // xhs login 命令
  xhs
    .command('login [account]')
    .description('手动登录小红书并保存 Cookie')
    .action(async (accountName?: string) => {
      const defaultName = accountName || 'default'
      const browserManager = new XhsBrowserManager({
        ...config,
        headless: false
      })
      const auth = new XhsAuth(config.cookiesDir)

      console.log(`\n📱 准备登录小红书账号: ${defaultName}`)
      console.log('💡 请在打开的浏览器窗口中完成登录。')
      console.log('⏳ 登录后，按 Enter 键保存 Cookie...\n')

      try {
        await browserManager.launch()
        const page = await browserManager.createPage()

        const loginUrl = await auth.getLoginUrl()
        await page.goto(loginUrl)

        // 等待用户手动登录
        await page.waitForTimeout(5000)

        // 提示用户登录完成
        console.log(
          '✅ 开始保存 Cookie... (如果登录仍未完成，请稍候片刻)\n'
        )
        await page.waitForTimeout(3000)

        // 提取并保存 Cookie
        const cookies = await page.context().cookies()
        await auth.saveCookies(defaultName, cookies)

        await browserManager.close()

        console.log(`✅ 账号 "${defaultName}" 登录成功！`)
        console.log(`💾 Cookie 已保存到: ${config.cookiesDir}/${defaultName}.json`)
      } catch (error) {
        await browserManager.close()
        const message =
          error instanceof Error ? error.message : String(error)
        console.error(`\n❌ 登录失败: ${message}`)
        process.exit(1)
      }
    })
}
