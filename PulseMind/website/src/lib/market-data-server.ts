import type { MarketPlugin, MarketSkill } from './market-types'
import { mockPlugins, mockSkills } from './market-data'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * 从文件系统加载数据（仅服务器端，用于 generateStaticParams）
 */
function loadDataFromFileSync(filename: 'plugins' | 'skills'): any[] | null {
  try {
    // 在构建时读取文件
    const filePath = join(process.cwd(), 'public', 'data', `${filename}.json`)
    const content = readFileSync(filePath, 'utf-8')
    const data = JSON.parse(content)

    // 验证数据格式
    if (!Array.isArray(data)) {
      console.warn(`${filename}.json is not an array, got:`, typeof data)
      return null
    }

    if (data.length === 0) {
      console.warn(`${filename}.json is empty`)
      return null
    }

    return data
  } catch (error) {
    console.warn(`Failed to load ${filename} from file:`, error instanceof Error ? error.message : String(error))
    return null
  }
}

/**
 * 获取所有 plugins 的 slug 列表（用于 SSG generateStaticParams）
 */
export async function getAllPluginSlugs(): Promise<string[]> {
  const data = loadDataFromFileSync('plugins')
  if (data && Array.isArray(data)) {
    return data.map((p: any) => p.slug)
  }
  // 回退到 mock 数据
  return mockPlugins.map((p) => p.slug)
}

/**
 * 获取所有 skills 的 slug 列表
 */
export async function getAllSkillSlugs(): Promise<string[]> {
  const data = loadDataFromFileSync('skills')
  if (data && Array.isArray(data)) {
    return data.map((s: any) => s.slug)
  }
  // 回退到 mock 数据
  return mockSkills.map((s) => s.slug)
}

/**
 * 从文件系统读取所有 plugins（构建时使用）
 */
export async function loadPluginsFromFile(): Promise<readonly MarketPlugin[]> {
  const data = loadDataFromFileSync('plugins')
  if (data && Array.isArray(data)) {
    return data
  }
  // 回退到 mock 数据
  return mockPlugins
}

/**
 * 从文件系统读取所有 skills（构建时使用）
 */
export async function loadSkillsFromFile(): Promise<readonly MarketSkill[]> {
  const data = loadDataFromFileSync('skills')
  if (data && Array.isArray(data)) {
    return data
  }
  // 回退到 mock 数据
  return mockSkills
}
