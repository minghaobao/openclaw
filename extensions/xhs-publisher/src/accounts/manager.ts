import { readdir } from 'fs/promises'
import { join, extname } from 'path'
import type { Account } from '../types'
import { XhsError } from '../types'

export class AccountManager {
  constructor(
    private cookiesDir: string,
    private defaultAccount?: string
  ) {}

  async listAccounts(): Promise<Account[]> {
    try {
      const files = await readdir(this.cookiesDir)
      const accounts: Account[] = []

      for (const file of files) {
        if (extname(file) === '.json') {
          const name = file.replace('.json', '')
          accounts.push({
            name,
            cookiePath: join(this.cookiesDir, file),
            available: true
          })
        }
      }

      return accounts.sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
      // 如果目录不存在，返回空列表
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return []
      }
      throw new XhsError(
        `Failed to list accounts: ${error instanceof Error ? error.message : String(error)}`,
        'LIST_ACCOUNTS_FAILED'
      )
    }
  }

  async getDefaultAccount(): Promise<string | null> {
    const accounts = await this.listAccounts()

    if (accounts.length === 0) {
      return null
    }

    // 如果设置了默认账号，优先返回
    if (this.defaultAccount) {
      const found = accounts.find((a) => a.name === this.defaultAccount)
      if (found) {
        return found.name
      }
    }

    // 否则返回第一个账号
    return accounts[0].name
  }

  async accountExists(accountName: string): Promise<boolean> {
    const accounts = await this.listAccounts()
    return accounts.some((a) => a.name === accountName)
  }

  async validateAccount(accountName: string): Promise<void> {
    const exists = await this.accountExists(accountName)
    if (!exists) {
      throw new XhsError(
        `Account "${accountName}" not found`,
        'ACCOUNT_NOT_FOUND'
      )
    }
  }
}
