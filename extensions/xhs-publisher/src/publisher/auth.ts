import { readFile, writeFile } from 'fs/promises'
import { mkdir } from 'fs/promises'
import type { Page, Cookie } from 'playwright'
import type { CookieFile } from '../types'
import { XhsError } from '../types'
import { join } from 'path'

const XHS_CREATOR_URL = 'https://creator.xiaohongshu.com'
const XHS_HOME_URL = 'https://www.xiaohongshu.com'

export class XhsAuth {
  constructor(private cookiesDir: string) {}

  async loadCookies(account: string): Promise<Cookie[]> {
    const cookiePath = join(this.cookiesDir, `${account}.json`)

    try {
      const data = await readFile(cookiePath, 'utf-8')
      const cookieFile: CookieFile = JSON.parse(data)
      return cookieFile.cookies || []
    } catch (error) {
      throw new XhsError(
        `Failed to load cookies for account "${account}": ${error instanceof Error ? error.message : String(error)}`,
        'COOKIE_LOAD_FAILED'
      )
    }
  }

  async saveCookies(
    account: string,
    cookies: Cookie[],
    userInfo?: { userId?: string; nickname?: string }
  ): Promise<void> {
    await mkdir(this.cookiesDir, { recursive: true })

    const cookieFile: CookieFile = {
      account,
      cookies,
      savedAt: new Date().toISOString(),
      userInfo
    }

    const cookiePath = join(this.cookiesDir, `${account}.json`)

    try {
      await writeFile(cookiePath, JSON.stringify(cookieFile, null, 2), 'utf-8')
    } catch (error) {
      throw new XhsError(
        `Failed to save cookies: ${error instanceof Error ? error.message : String(error)}`,
        'COOKIE_SAVE_FAILED'
      )
    }
  }

  async applyCookies(page: Page, cookies: Cookie[]): Promise<void> {
    try {
      await page.context().addCookies(cookies)
    } catch (error) {
      throw new XhsError(
        `Failed to apply cookies: ${error instanceof Error ? error.message : String(error)}`,
        'COOKIE_APPLY_FAILED'
      )
    }
  }

  async verifyLogin(page: Page): Promise<boolean> {
    try {
      // 访问创作者中心
      await page.goto(XHS_CREATOR_URL, { waitUntil: 'networkidle' })

      // 等待 2 秒确保页面完全加载
      await page.waitForTimeout(2000)

      // 检查是否被重定向到登录页面
      const url = page.url()
      if (url.includes('login') || url.includes('auth')) {
        return false
      }

      // 检查是否存在创作者中心特有的元素
      const exists = await page.$('[class*="creator"]') !== null
      return exists
    } catch (error) {
      // 如果出错，假设未登录
      return false
    }
  }

  async getLoginUrl(): Promise<string> {
    return `${XHS_HOME_URL}/explore`
  }
}
