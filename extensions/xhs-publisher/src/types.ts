import type { Cookie } from 'playwright'

export interface XhsPost {
  title: string
  content: string
  imagePaths: string[]
  tags?: string[]
  account?: string
}

export interface PublishResult {
  success: boolean
  postUrl?: string
  postId?: string
  message: string
  timestamp: string
}

export interface CookieFile {
  account: string
  cookies: Cookie[]
  savedAt: string
  userInfo?: {
    userId?: string
    nickname?: string
  }
}

export interface Account {
  name: string
  cookiePath: string
  available: boolean
  lastUsed?: string
}

export interface XhsConfig {
  enabled: boolean
  cookiesDir: string
  defaultAccount?: string
  headless: boolean
  slowMo: number
}

export class XhsError extends Error {
  constructor(
    message: string,
    public code: string = 'XHS_ERROR'
  ) {
    super(message)
    this.name = 'XhsError'
  }
}
