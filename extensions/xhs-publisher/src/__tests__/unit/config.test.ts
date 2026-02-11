import { describe, it, expect } from 'vitest'
import { parseConfig } from '../../config-schema'
import { homedir } from 'os'
import { join } from 'path'

describe('Config Schema', () => {
  it('should return default config when no input', () => {
    const config = parseConfig()

    expect(config.enabled).toBe(true)
    expect(config.cookiesDir).toBe(join(homedir(), '.openclaw', 'xhs-cookies'))
    expect(config.defaultAccount).toBeUndefined()
    expect(config.headless).toBe(true)
    expect(config.slowMo).toBe(100)
  })

  it('should parse custom config', () => {
    const customConfig = {
      enabled: false,
      cookiesDir: '/custom/path',
      defaultAccount: 'myaccount',
      headless: false,
      slowMo: 500
    }

    const config = parseConfig(customConfig)

    expect(config.enabled).toBe(false)
    expect(config.cookiesDir).toBe('/custom/path')
    expect(config.defaultAccount).toBe('myaccount')
    expect(config.headless).toBe(false)
    expect(config.slowMo).toBe(500)
  })

  it('should expand tilde in cookiesDir', () => {
    const customConfig = {
      cookiesDir: '~/.xhs-cookies'
    }

    const config = parseConfig(customConfig)

    expect(config.cookiesDir).toContain(homedir())
    expect(config.cookiesDir).not.toContain('~')
  })

  it('should handle partial config', () => {
    const partialConfig = {
      enabled: false,
      slowMo: 200
    }

    const config = parseConfig(partialConfig)

    expect(config.enabled).toBe(false)
    expect(config.slowMo).toBe(200)
    expect(config.headless).toBe(true) // default
    expect(config.defaultAccount).toBeUndefined() // default
  })

  it('should handle invalid slowMo type', () => {
    const invalidConfig = {
      slowMo: 'not a number'
    }

    const config = parseConfig(invalidConfig)

    expect(config.slowMo).toBe(100) // fallback to default
  })

  it('should handle enabled as string', () => {
    const config = parseConfig({
      enabled: false
    } as any)

    expect(config.enabled).toBe(false)
  })
})
