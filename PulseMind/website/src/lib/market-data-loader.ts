'use client'

import type { MarketPlugin, MarketSkill } from './market-types'
import { mockPlugins, mockSkills } from './market-data'

// 缓存已加载的数据
let cachedPlugins: readonly MarketPlugin[] | null = null
let cachedSkills: readonly MarketSkill[] | null = null

/**
 * 加载真实数据（从 public/data/ JSON 文件）
 * 如果加载失败，返回 mock 数据作为备选
 */
export async function loadPlugins(): Promise<readonly MarketPlugin[]> {
  if (cachedPlugins !== null) return cachedPlugins

  try {
    const response = await fetch('/data/plugins.json', {
      next: { revalidate: 3600 } // ISR: revalidate every hour
    })
    if (response.ok) {
      const data = await response.json()
      cachedPlugins = data
      return data
    }
  } catch (error) {
    console.warn('Failed to load plugins from JSON:', error)
  }

  // 备选：返回 mock 数据
  cachedPlugins = mockPlugins
  return mockPlugins
}

export async function loadSkills(): Promise<readonly MarketSkill[]> {
  if (cachedSkills !== null) return cachedSkills

  try {
    const response = await fetch('/data/skills.json', {
      next: { revalidate: 3600 } // ISR: revalidate every hour
    })
    if (response.ok) {
      const data = await response.json()
      cachedSkills = data
      return data
    }
  } catch (error) {
    console.warn('Failed to load skills from JSON:', error)
  }

  // 备选：返回 mock 数据
  cachedSkills = mockSkills
  return mockSkills
}

/**
 * 根据 slug 查找单个 skill
 */
export async function findSkillBySlug(slug: string): Promise<MarketSkill | null> {
  const skills = await loadSkills()
  return (
    skills.find(
      (s) => s.slug === slug || s.nameEn.toLowerCase().replace(/\s+/g, '-') === slug
    ) || null
  )
}

/**
 * 根据 slug 查找单个 plugin
 */
export async function findPluginBySlug(slug: string): Promise<MarketPlugin | null> {
  const plugins = await loadPlugins()
  return (
    plugins.find(
      (p) => p.slug === slug || p.nameEn.toLowerCase().replace(/\s+/g, '-') === slug
    ) || null
  )
}

/**
 * 获取所有 skills 的 slug 列表（用于 SSG generateStaticParams）
 */
export async function getAllSkillSlugs(): Promise<string[]> {
  const skills = await loadSkills()
  return skills.map((s) => s.slug)
}

/**
 * 获取所有 plugins 的 slug 列表
 */
export async function getAllPluginSlugs(): Promise<string[]> {
  const plugins = await loadPlugins()
  return plugins.map((p) => p.slug)
}
