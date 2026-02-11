import { describe, it, expect, beforeEach, vi } from 'vitest'
import { AccountManager } from '../../accounts/manager'
import { readdir } from 'fs/promises'

vi.mock('fs/promises')

describe('AccountManager', () => {
  let manager: AccountManager

  beforeEach(() => {
    manager = new AccountManager('/tmp/cookies', 'default')
  })

  it('should list accounts from cookies directory', async () => {
    const mockFiles = ['account1.json', 'account2.json', 'account3.json']
    vi.mocked(readdir).mockResolvedValueOnce(mockFiles as any)

    const accounts = await manager.listAccounts()

    expect(accounts).toHaveLength(3)
    expect(accounts[0].name).toBe('account1')
    expect(accounts[1].name).toBe('account2')
    expect(accounts[2].name).toBe('account3')
    expect(accounts[0].available).toBe(true)
  })

  it('should handle empty directory', async () => {
    vi.mocked(readdir).mockResolvedValueOnce([] as any)

    const accounts = await manager.listAccounts()

    expect(accounts).toEqual([])
  })

  it('should ignore non-json files', async () => {
    const mockFiles = [
      'account1.json',
      'readme.txt',
      'account2.json',
      '.DS_Store'
    ]
    vi.mocked(readdir).mockResolvedValueOnce(mockFiles as any)

    const accounts = await manager.listAccounts()

    expect(accounts).toHaveLength(2)
    expect(accounts[0].name).toBe('account1')
    expect(accounts[1].name).toBe('account2')
  })

  it('should return default account if set', async () => {
    const managerWithDefault = new AccountManager('/tmp/cookies', 'account2')
    vi.mocked(readdir).mockResolvedValueOnce([
      'account1.json',
      'account2.json',
      'account3.json'
    ] as any)

    const defaultAccount = await managerWithDefault.getDefaultAccount()

    expect(defaultAccount).toBe('account2')
  })

  it('should return first account as default if not set', async () => {
    vi.mocked(readdir).mockResolvedValueOnce([
      'account1.json',
      'account2.json'
    ] as any)

    const defaultAccount = await manager.getDefaultAccount()

    expect(defaultAccount).toBe('account1')
  })

  it('should return null if no accounts', async () => {
    vi.mocked(readdir).mockResolvedValueOnce([] as any)

    const defaultAccount = await manager.getDefaultAccount()

    expect(defaultAccount).toBeNull()
  })

  it('should check if account exists', async () => {
    vi.mocked(readdir).mockResolvedValueOnce([
      'account1.json',
      'account2.json'
    ] as any)

    const exists1 = await manager.accountExists('account1')
    const exists2 = await manager.accountExists('account3')

    expect(exists1).toBe(true)
    expect(exists2).toBe(false)
  })

  it('should validate account existence', async () => {
    vi.mocked(readdir).mockResolvedValueOnce(['account1.json'] as any)

    await expect(manager.validateAccount('account1')).resolves.toBeUndefined()
    await expect(manager.validateAccount('invalid')).rejects.toThrow(
      'not found'
    )
  })
})
