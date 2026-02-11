'use client'

import Link from 'next/link'
import { Star, Download, CheckCircle } from 'lucide-react'
import type { MarketPlugin } from '@/lib/market-types'
import { pluginCategories } from '@/lib/market-categories'
import { formatDownloads, getSecurityScoreColor, getItemName, getItemDescription } from '@/lib/market-utils'
import { useLanguage } from '@/lib/useLanguage'

interface PluginCardProps {
  plugin: MarketPlugin
}

export function PluginCard({ plugin }: PluginCardProps) {
  const { language } = useLanguage()
  const category = pluginCategories[plugin.category]
  const CategoryIcon = category.icon

  return (
    <Link href={`/market/plugins/${plugin.slug}`}>
      <div className="group relative h-full overflow-hidden rounded-xl border border-border bg-surface p-6 transition-all duration-300 hover:border-primary hover:shadow-lg hover:shadow-primary/20">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex-1">
            <h3 className="line-clamp-2 text-lg font-bold text-white group-hover:text-primary transition-colors">
              {getItemName(plugin, language)}
            </h3>
            <p className="mt-1 line-clamp-1 text-sm text-gray-400">
              {plugin.author.name}
            </p>
          </div>
          {plugin.verified && <CheckCircle size={20} className="text-green-400 flex-shrink-0" />}
        </div>

        {/* Description */}
        <p className="mb-4 line-clamp-2 text-sm text-gray-300">
          {getItemDescription(plugin, language)}
        </p>

        {/* Category Badge */}
        <div className="mb-4 flex items-center gap-2 w-fit rounded-full bg-primary/10 px-3 py-1">
          <CategoryIcon size={16} className={category.colorClass} />
          <span className="text-xs font-medium text-primary">
            {language === 'zh' ? category.labelZh : category.labelEn}
          </span>
        </div>

        {/* Stats */}
        <div className="mb-4 flex gap-4 text-xs">
          <div className="flex items-center gap-1 text-gray-400">
            <Star size={14} className="text-yellow-400" />
            <span>{plugin.stars}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <Download size={14} className="text-blue-400" />
            <span>{formatDownloads(plugin.downloads)}</span>
          </div>
        </div>

        {/* Security Score */}
        {plugin.securityAudit && (
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1">
              <div className="h-2 w-8 rounded-full bg-gray-700 overflow-hidden">
                <div
                  className={`h-full ${getSecurityScoreColor(plugin.securityAudit.overallScore)}`}
                  style={{
                    width: `${plugin.securityAudit.overallScore}%`
                  }}
                />
              </div>
              <span className="text-gray-400">{plugin.securityAudit.overallScore}</span>
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="mt-4 flex flex-wrap gap-1">
          {plugin.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded bg-gray-800 px-2 py-1 text-xs text-gray-300">
              {tag}
            </span>
          ))}
          {plugin.tags.length > 2 && (
            <span className="rounded bg-gray-800 px-2 py-1 text-xs text-gray-400">
              +{plugin.tags.length - 2}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
