import { chromium, type Browser, type Page } from 'playwright'
import type { XhsConfig } from '../types'
import { XhsError } from '../types'

export class XhsBrowserManager {
  private browser: Browser | null = null

  constructor(private config: XhsConfig) {}

  async launch(): Promise<void> {
    try {
      this.browser = await chromium.launch({
        headless: this.config.headless,
        args: [
          '--disable-blink-features=AutomationControlled',
          '--start-maximized'
        ]
      })
    } catch (error) {
      throw new XhsError(
        `Failed to launch browser: ${error instanceof Error ? error.message : String(error)}`,
        'BROWSER_LAUNCH_FAILED'
      )
    }
  }

  async createPage(): Promise<Page> {
    if (!this.browser) {
      throw new XhsError('Browser not launched', 'BROWSER_NOT_LAUNCHED')
    }

    try {
      const page = await this.browser.newPage()

      // 绕过反爬检测
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', {
          get: () => false
        })
      })

      return page
    } catch (error) {
      throw new XhsError(
        `Failed to create page: ${error instanceof Error ? error.message : String(error)}`,
        'PAGE_CREATE_FAILED'
      )
    }
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close()
      this.browser = null
    }
  }

  isLaunched(): boolean {
    return this.browser !== null
  }
}
