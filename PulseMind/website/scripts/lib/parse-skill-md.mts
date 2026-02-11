import { readFile } from 'fs/promises'
import { basename, dirname } from 'path'

export interface ParsedSkill {
  slug: string
  name: string
  description: string
  homepage?: string
  emoji?: string
  requires: {
    bins?: string[]
    config?: string[]
  }
  readme: string
  sourceType: 'local' | 'awesome-list' | 'github'
  sourceUrl: string
}

/**
 * 解析 SKILL.md frontmatter 并提取元数据
 */
export async function parseSkillMd(filePath: string): Promise<ParsedSkill | null> {
  try {
    const content = await readFile(filePath, 'utf-8')

    // 提取 YAML frontmatter
    const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
    if (!match) {
      console.warn(`⚠️  No frontmatter found in ${filePath}`)
      return null
    }

    const [, frontmatterStr, readmeContent] = match
    const frontmatter = parseFrontmatter(frontmatterStr)

    // 从路径提取 slug（技能目录名）
    const skillDir = dirname(filePath)
    const slug = basename(skillDir)

    return {
      slug,
      name: frontmatter.name || slug,
      description: frontmatter.description || 'No description provided',
      homepage: frontmatter.homepage,
      emoji: frontmatter.metadata?.openclaw?.emoji,
      requires: {
        bins: frontmatter.metadata?.openclaw?.requires?.bins || [],
        config: frontmatter.metadata?.openclaw?.requires?.config || []
      },
      readme: readmeContent.trim(),
      sourceType: 'local',
      sourceUrl: filePath
    }
  } catch (error) {
    console.error(`❌ Error parsing ${filePath}:`, error)
    return null
  }
}

/**
 * 简单的 YAML frontmatter 解析器
 */
function parseFrontmatter(yaml: string): Record<string, any> {
  const result: Record<string, any> = {}
  const lines = yaml.split('\n')
  let currentKey: string | null = null
  let currentValue: any = null

  for (const line of lines) {
    if (!line.trim()) continue

    if (line.startsWith('  ') || line.startsWith('\t')) {
      if (currentKey) {
        const trimmed = line.trim()
        if (trimmed.startsWith('- ')) {
          if (!Array.isArray(currentValue)) currentValue = []
          currentValue.push(trimmed.slice(2))
        }
      }
    } else {
      if (currentKey && currentValue !== null) {
        setNestedValue(result, currentKey, currentValue)
      }

      const colonIdx = line.indexOf(':')
      if (colonIdx > -1) {
        currentKey = line.substring(0, colonIdx).trim()
        const val = line.substring(colonIdx + 1).trim()
        currentValue = val.replace(/^['"]|['"]$/g, '') || null
      }
    }
  }

  if (currentKey && currentValue !== null) {
    setNestedValue(result, currentKey, currentValue)
  }

  return result
}

function setNestedValue(obj: Record<string, any>, path: string, value: any): void {
  const keys = path.split('.')
  let current = obj

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {}
    }
    current = current[key]
  }

  current[keys[keys.length - 1]] = value
}
