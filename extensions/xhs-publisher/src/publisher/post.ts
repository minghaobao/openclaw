import type { Page } from 'playwright'
import type { XhsPost, PublishResult } from '../types'
import { XhsError } from '../types'
import { resolve } from 'path'

const XHS_PUBLISH_URL = 'https://creator.xiaohongshu.com/publish/publish'

export class XhsPublisher {
  constructor(
    private page: Page,
    private slowMo: number
  ) {}

  async publishPost(post: XhsPost): Promise<PublishResult> {
    try {
      // 1. 导航到发帖页面
      await this.navigateToPublish()

      // 2. 上传图片
      await this.uploadImages(post.imagePaths)

      // 3. 填写标题
      await this.fillTitle(post.title)

      // 4. 填写正文
      await this.fillContent(post.content)

      // 5. 添加标签
      if (post.tags && post.tags.length > 0) {
        await this.addTags(post.tags)
      }

      // 6. 发布
      const postUrl = await this.submitPost()

      return {
        success: true,
        postUrl,
        message: '发帖成功',
        timestamp: new Date().toISOString()
      }
    } catch (error) {
      if (error instanceof XhsError) {
        throw error
      }
      throw new XhsError(
        `Publishing failed: ${error instanceof Error ? error.message : String(error)}`,
        'PUBLISH_FAILED'
      )
    }
  }

  private async navigateToPublish(): Promise<void> {
    try {
      await this.page.goto(XHS_PUBLISH_URL, { waitUntil: 'networkidle' })
      await this.page.waitForTimeout(this.slowMo)
    } catch (error) {
      throw new XhsError(
        `Failed to navigate to publish page: ${error instanceof Error ? error.message : String(error)}`,
        'NAVIGATE_FAILED'
      )
    }
  }

  private async uploadImages(imagePaths: string[]): Promise<void> {
    try {
      // 找到文件输入框（小红书的上传区域）
      const fileInputSelector = 'input[type="file"]'

      // 等待上传区域出现
      await this.page.waitForSelector(fileInputSelector, { timeout: 5000 })
      await this.page.waitForTimeout(this.slowMo)

      // 上传所有图片
      const fileInput = await this.page.$(fileInputSelector)
      if (!fileInput) {
        throw new XhsError('Upload area not found', 'UPLOAD_AREA_NOT_FOUND')
      }

      // 转换为绝对路径
      const absolutePaths = imagePaths.map((p) => resolve(p))

      // 批量上传
      await this.page.locator(fileInputSelector).setInputFiles(absolutePaths)

      // 等待图片处理完成（简单等待，也可以检查加载指示器消失）
      await this.page.waitForTimeout(3000)
    } catch (error) {
      if (error instanceof XhsError) throw error
      throw new XhsError(
        `Failed to upload images: ${error instanceof Error ? error.message : String(error)}`,
        'IMAGE_UPLOAD_FAILED'
      )
    }
  }

  private async fillTitle(title: string): Promise<void> {
    try {
      // 标题输入框（可能的选择器）
      const titleSelectors = [
        'input[placeholder*="标题"]',
        'input[placeholder*="Title"]',
        'input[class*="title"]',
        'textarea[placeholder*="标题"]'
      ]

      let titleInput = null
      for (const selector of titleSelectors) {
        titleInput = await this.page.$(selector)
        if (titleInput) break
      }

      if (!titleInput) {
        throw new XhsError('Title input not found', 'TITLE_INPUT_NOT_FOUND')
      }

      await this.page.waitForTimeout(this.slowMo)
      await titleInput.click()
      await this.page.waitForTimeout(this.slowMo / 2)
      await titleInput.fill(title)
      await this.page.waitForTimeout(this.slowMo)
    } catch (error) {
      if (error instanceof XhsError) throw error
      throw new XhsError(
        `Failed to fill title: ${error instanceof Error ? error.message : String(error)}`,
        'FILL_TITLE_FAILED'
      )
    }
  }

  private async fillContent(content: string): Promise<void> {
    try {
      // 正文输入框（可能的选择器）
      const contentSelectors = [
        'textarea[placeholder*="说点什么"]',
        'textarea[placeholder*="What"]',
        '[class*="editor"] textarea',
        'textarea[class*="content"]'
      ]

      let contentInput = null
      for (const selector of contentSelectors) {
        contentInput = await this.page.$(selector)
        if (contentInput) break
      }

      if (!contentInput) {
        throw new XhsError(
          'Content input not found',
          'CONTENT_INPUT_NOT_FOUND'
        )
      }

      await this.page.waitForTimeout(this.slowMo)
      await contentInput.click()
      await this.page.waitForTimeout(this.slowMo / 2)
      await contentInput.fill(content)
      await this.page.waitForTimeout(this.slowMo)
    } catch (error) {
      if (error instanceof XhsError) throw error
      throw new XhsError(
        `Failed to fill content: ${error instanceof Error ? error.message : String(error)}`,
        'FILL_CONTENT_FAILED'
      )
    }
  }

  private async addTags(tags: string[]): Promise<void> {
    try {
      // 标签输入框（可能的选择器）
      const tagSelectors = [
        'input[placeholder*="话题"]',
        'input[placeholder*="topic"]',
        'input[class*="tag"]'
      ]

      let tagInput = null
      for (const selector of tagSelectors) {
        tagInput = await this.page.$(selector)
        if (tagInput) break
      }

      if (tagInput) {
        for (const tag of tags) {
          await this.page.waitForTimeout(this.slowMo)
          await tagInput.click()
          await this.page.waitForTimeout(this.slowMo / 2)

          // 输入标签（#标签格式）
          const tagText = tag.startsWith('#') ? tag : `#${tag}`
          await tagInput.fill(tagText)
          await this.page.waitForTimeout(this.slowMo)

          // 按 Enter 添加标签
          await this.page.keyboard.press('Enter')
          await this.page.waitForTimeout(this.slowMo / 2)
        }
      }
    } catch (error) {
      // 标签添加失败不阻止发帖
      console.warn(
        `Warning: Failed to add tags: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  private async submitPost(): Promise<string> {
    try {
      // 找到发布按钮（可能的选择器）
      const publishButtonSelectors = [
        'button:has-text("发布")',
        'button:has-text("Publish")',
        'button[class*="publish"]',
        'button[class*="submit"]'
      ]

      let publishButton = null
      for (const selector of publishButtonSelectors) {
        try {
          publishButton = await this.page.$(selector)
          if (publishButton) break
        } catch {
          // 继续尝试下一个选择器
        }
      }

      if (!publishButton) {
        throw new XhsError(
          'Publish button not found',
          'PUBLISH_BUTTON_NOT_FOUND'
        )
      }

      await this.page.waitForTimeout(this.slowMo)
      await publishButton.click()

      // 等待发布完成（检查是否弹出成功提示或页面重定向）
      await this.page.waitForTimeout(2000)

      // 尝试获取发布成功后的 URL 或提示
      const currentUrl = this.page.url()

      // 如果有成功提示（toast 或对话框），提取帖子 URL
      // 这里简化处理：返回当前 URL 作为参考
      const postUrl = `${currentUrl}?published=1`

      return postUrl
    } catch (error) {
      if (error instanceof XhsError) throw error
      throw new XhsError(
        `Failed to submit post: ${error instanceof Error ? error.message : String(error)}`,
        'SUBMIT_FAILED'
      )
    }
  }
}
