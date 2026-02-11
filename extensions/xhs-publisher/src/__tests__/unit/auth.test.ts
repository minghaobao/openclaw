import { describe, it, expect, beforeEach, vi } from 'vitest'
import { XhsAuth } from '../../publisher/auth'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'

vi.mock('fs/promises')

describe('XhsAuth', () => {
  let auth: XhsAuth
  let tempDir: string

  beforeEach(() => {
    tempDir = join(tmpdir(), 'xhs-test')
    auth = new XhsAuth(tempDir)
  })

  it('should load cookies from file', async () => {
    const mockCookies = [
      { name: 'cookie1', value: 'value1' },
      { name: 'cookie2', value: 'value2' }
    ]
    const mockFile = JSON.stringify({
      account: 'test',
      cookies: mockCookies,
      savedAt: new Date().toISOString()
    })

    vi.mocked(readFile).mockResolvedValueOnce(mockFile as any)

    const cookies = await auth.loadCookies('test')
    expect(cookies).toEqual(mockCookies)
    expect(readFile).toHaveBeenCalled()
  })

  it('should throw error when cookie file not found', async () => {
    vi.mocked(readFile).mockRejectedValueOnce(new Error('ENOENT'))

    await expect(auth.loadCookies('nonexistent')).rejects.toThrow(
      'Failed to load cookies'
    )
  })

  it('should save cookies to file', async () => {
    const cookies = [{ name: 'test', value: 'value' }]
    const userInfo = { userId: '123', nickname: 'testuser' }

    await auth.saveCookies('test', cookies, userInfo)

    expect(mkdir).toHaveBeenCalledWith(tempDir, { recursive: true })
    expect(writeFile).toHaveBeenCalled()
  })

  it('should get login url', async () => {
    const url = await auth.getLoginUrl()
    expect(url).toContain('xiaohongshu.com')
  })
})
