export type MarketItemType = 'plugin' | 'skill'

export interface MarketAuthor {
  readonly name: string
  readonly githubUrl: string
  readonly avatarUrl: string
}

export interface SecurityAuditItem {
  readonly id: string
  readonly severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  readonly titleEn: string
  readonly titleZh: string
  readonly descriptionEn: string
  readonly descriptionZh: string
  readonly status: 'open' | 'resolved' | 'acknowledged'
  readonly cwe?: string
  readonly detectedAt: string
  readonly resolvedAt?: string
}

export interface SecurityAuditSummary {
  readonly lastAuditDate: string
  readonly auditor: string
  readonly overallScore: number
  readonly items: readonly SecurityAuditItem[]
}

export interface MarketPlugin {
  readonly slug: string
  readonly nameEn: string
  readonly nameZh: string
  readonly descriptionEn: string
  readonly descriptionZh: string
  readonly category: PluginCategory
  readonly author: MarketAuthor
  readonly version: string
  readonly npmPackage?: string
  readonly githubRepo: string
  readonly license: string
  readonly tags: readonly string[]
  readonly downloads: number
  readonly stars: number
  readonly lastUpdated: string
  readonly installCommand: string
  readonly readmeEn: string
  readonly readmeZh: string
  readonly featured: boolean
  readonly verified: boolean
  readonly securityAudit?: SecurityAuditSummary
  readonly screenshots: readonly string[]
  readonly dependencies: readonly string[]
  readonly compatibleVersions: string
}

export interface MarketSkill {
  readonly slug: string
  readonly nameEn: string
  readonly nameZh: string
  readonly descriptionEn: string
  readonly descriptionZh: string
  readonly category: SkillCategory
  readonly author: MarketAuthor
  readonly version: string
  readonly githubRepo: string
  readonly license: string
  readonly tags: readonly string[]
  readonly downloads: number
  readonly stars: number
  readonly lastUpdated: string
  readonly installCommand: string
  readonly skillFilePath?: string
  readonly readmeEn: string
  readonly readmeZh: string
  readonly featured: boolean
  readonly verified: boolean
  readonly securityAudit?: SecurityAuditSummary
  readonly triggers?: readonly string[]
  readonly requiredTools?: readonly string[]
  readonly compatibleVersions: string
}

export type PluginCategory =
  | 'messaging'
  | 'voice'
  | 'storage'
  | 'monitoring'
  | 'security'
  | 'integration'
  | 'analytics'
  | 'other'

export type SkillCategory =
  | 'research'
  | 'writing'
  | 'coding'
  | 'data-analysis'
  | 'automation'
  | 'communication'
  | 'finance'
  | 'other'

export interface MarketFilters {
  readonly search: string
  readonly category: PluginCategory | SkillCategory | 'all'
  readonly sortBy: 'popular' | 'newest' | 'name' | 'stars'
  readonly verified: boolean
}
