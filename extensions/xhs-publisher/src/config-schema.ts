import { XhsConfig } from './types'
import { homedir } from 'os'
import { join } from 'path'

const defaultConfig: XhsConfig = {
  enabled: true,
  cookiesDir: join(homedir(), '.openclaw', 'xhs-cookies'),
  defaultAccount: undefined,
  headless: true,
  slowMo: 100
}

export function parseConfig(rawConfig?: Record<string, unknown>): XhsConfig {
  if (!rawConfig) {
    return defaultConfig
  }

  const cookiesDir =
    typeof rawConfig.cookiesDir === 'string'
      ? rawConfig.cookiesDir.replace('~', homedir())
      : defaultConfig.cookiesDir

  return {
    enabled: rawConfig.enabled === false ? false : defaultConfig.enabled,
    cookiesDir,
    defaultAccount:
      typeof rawConfig.defaultAccount === 'string'
        ? rawConfig.defaultAccount
        : undefined,
    headless: rawConfig.headless === false ? false : defaultConfig.headless,
    slowMo: typeof rawConfig.slowMo === 'number' ? rawConfig.slowMo : 100
  }
}
