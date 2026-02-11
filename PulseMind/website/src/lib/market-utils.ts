import type { MarketPlugin, MarketSkill, MarketFilters } from './market-types'

export function filterPlugins(
  plugins: readonly MarketPlugin[],
  filters: MarketFilters
): readonly MarketPlugin[] {
  return plugins
    .filter((p) => {
      // Search filter
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const matchName =
          p.nameEn.toLowerCase().includes(q) || p.nameZh.includes(q)
        const matchDesc =
          p.descriptionEn.toLowerCase().includes(q) ||
          p.descriptionZh.includes(q)
        const matchTag = p.tags.some((t) => t.toLowerCase().includes(q))
        if (!matchName && !matchDesc && !matchTag) return false
      }

      // Category filter
      if (filters.category !== 'all' && p.category !== filters.category) {
        return false
      }

      // Verified filter
      if (filters.verified && !p.verified) {
        return false
      }

      return true
    })
    .toSorted((a, b) => {
      switch (filters.sortBy) {
        case 'popular':
          return b.downloads - a.downloads
        case 'newest': {
          const dateA = new Date(a.lastUpdated).getTime()
          const dateB = new Date(b.lastUpdated).getTime()
          return dateB - dateA
        }
        case 'stars':
          return b.stars - a.stars
        case 'name':
          return a.nameEn.localeCompare(b.nameEn)
        default:
          return 0
      }
    })
}

export function filterSkills(
  skills: readonly MarketSkill[],
  filters: MarketFilters
): readonly MarketSkill[] {
  return skills
    .filter((s) => {
      // Search filter
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const matchName =
          s.nameEn.toLowerCase().includes(q) || s.nameZh.includes(q)
        const matchDesc =
          s.descriptionEn.toLowerCase().includes(q) ||
          s.descriptionZh.includes(q)
        const matchTag = s.tags.some((t) => t.toLowerCase().includes(q))
        if (!matchName && !matchDesc && !matchTag) return false
      }

      // Category filter
      if (filters.category !== 'all' && s.category !== filters.category) {
        return false
      }

      // Verified filter
      if (filters.verified && !s.verified) {
        return false
      }

      return true
    })
    .toSorted((a, b) => {
      switch (filters.sortBy) {
        case 'popular':
          return b.downloads - a.downloads
        case 'newest': {
          const dateA = new Date(a.lastUpdated).getTime()
          const dateB = new Date(b.lastUpdated).getTime()
          return dateB - dateA
        }
        case 'stars':
          return b.stars - a.stars
        case 'name':
          return a.nameEn.localeCompare(b.nameEn)
        default:
          return 0
      }
    })
}

export function getSecurityScoreColor(
  score: number
): 'text-red-500' | 'text-orange-500' | 'text-yellow-500' | 'text-green-400' {
  if (score >= 90) return 'text-green-400'
  if (score >= 75) return 'text-yellow-500'
  if (score >= 60) return 'text-orange-500'
  return 'text-red-500'
}

export function getSeverityColor(
  severity: string
): string {
  switch (severity) {
    case 'critical':
      return 'text-red-500 bg-red-500/10'
    case 'high':
      return 'text-orange-500 bg-orange-500/10'
    case 'medium':
      return 'text-yellow-500 bg-yellow-500/10'
    case 'low':
      return 'text-blue-400 bg-blue-400/10'
    case 'info':
      return 'text-gray-400 bg-gray-400/10'
    default:
      return 'text-gray-400 bg-gray-400/10'
  }
}

export function formatDownloads(downloads: number): string {
  if (downloads >= 1000000) {
    return `${(downloads / 1000000).toFixed(1)}M`
  }
  if (downloads >= 1000) {
    return `${(downloads / 1000).toFixed(1)}K`
  }
  return String(downloads)
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function getItemName(
  item: MarketPlugin | MarketSkill,
  language: string
): string {
  return language === 'zh' ? item.nameZh : item.nameEn
}

export function getItemDescription(
  item: MarketPlugin | MarketSkill,
  language: string
): string {
  return language === 'zh' ? item.descriptionZh : item.descriptionEn
}

export function getItemReadme(
  item: MarketPlugin | MarketSkill,
  language: string
): string {
  return language === 'zh' ? item.readmeZh : item.readmeEn
}

export function isSecurityAuditItemResolved(
  status: string
): boolean {
  return status === 'resolved' || status === 'acknowledged'
}

export function getSecurityStatusBadgeColor(
  status: string
): string {
  switch (status) {
    case 'open':
      return 'bg-red-500/20 text-red-400'
    case 'resolved':
      return 'bg-green-500/20 text-green-400'
    case 'acknowledged':
      return 'bg-yellow-500/20 text-yellow-400'
    default:
      return 'bg-gray-500/20 text-gray-400'
  }
}

export function getCategoryBadgeColor(category: string): string {
  const colors: Record<string, string> = {
    messaging: 'bg-blue-500/20 text-blue-400',
    voice: 'bg-purple-500/20 text-purple-400',
    storage: 'bg-green-500/20 text-green-400',
    monitoring: 'bg-yellow-500/20 text-yellow-400',
    security: 'bg-red-500/20 text-red-400',
    integration: 'bg-cyan-500/20 text-cyan-400',
    analytics: 'bg-orange-500/20 text-orange-400',
    research: 'bg-blue-500/20 text-blue-400',
    writing: 'bg-purple-500/20 text-purple-400',
    coding: 'bg-green-500/20 text-green-400',
    'data-analysis': 'bg-yellow-500/20 text-yellow-400',
    automation: 'bg-orange-500/20 text-orange-400',
    communication: 'bg-cyan-500/20 text-cyan-400',
    finance: 'bg-red-500/20 text-red-400',
    other: 'bg-gray-500/20 text-gray-400'
  }
  return colors[category] || colors.other
}

export function getFeaturedPlugins(
  plugins: readonly MarketPlugin[]
): readonly MarketPlugin[] {
  return plugins.filter((p) => p.featured).slice(0, 3)
}

export function getFeaturedSkills(
  skills: readonly MarketSkill[]
): readonly MarketSkill[] {
  return skills.filter((s) => s.featured).slice(0, 3)
}

export function getRecentlyUpdated(
  items: readonly (MarketPlugin | MarketSkill)[],
  limit: number = 5
): readonly (MarketPlugin | MarketSkill)[] {
  return items
    .toSorted((a, b) => {
      const dateA = new Date(a.lastUpdated).getTime()
      const dateB = new Date(b.lastUpdated).getTime()
      return dateB - dateA
    })
    .slice(0, limit)
}

export interface PaginationResult<T> {
  items: readonly T[]
  currentPage: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export function paginateItems<T>(
  items: readonly T[],
  currentPage: number,
  pageSize: number
): PaginationResult<T> {
  const totalItems = items.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const endIndex = startIndex + pageSize

  return {
    items: items.slice(startIndex, endIndex),
    currentPage: safeCurrentPage,
    pageSize,
    totalItems,
    totalPages
  }
}
