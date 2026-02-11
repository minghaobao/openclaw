'use client'

import { ExternalLink, Github, Package, CheckCircle } from 'lucide-react'
import type { MarketPlugin, MarketSkill } from '@/lib/market-types'
import { formatDate, getItemName, getItemDescription } from '@/lib/market-utils'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

interface DetailHeaderProps {
  item: MarketPlugin | MarketSkill
}

export function DetailHeader({ item }: DetailHeaderProps) {
  const { language } = useLanguage()
  const isPlugin = 'npmPackage' in item

  return (
    <div className="mb-8">
      {/* Title & Author */}
      <div className="mb-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-white">
              {getItemName(item, language)}
            </h1>
            <p className="mt-2 text-gray-400">by {item.author.name}</p>
          </div>
          {item.verified && <CheckCircle size={32} className="text-green-400 flex-shrink-0" />}
        </div>

        <p className="text-lg text-gray-300 max-w-2xl">
          {getItemDescription(item, language)}
        </p>
      </div>

      {/* Links */}
      <div className="flex flex-wrap gap-3 mb-6">
        <a
          href={item.githubRepo}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-white hover:bg-gray-700 transition-colors"
        >
          <Github size={20} />
          <span>View on GitHub</span>
          <ExternalLink size={16} className="text-gray-400" />
        </a>

        {isPlugin && 'npmPackage' in item && item.npmPackage && (
          <a
            href={`https://www.npmjs.com/package/${item.npmPackage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-white hover:bg-gray-700 transition-colors"
          >
            <Package size={20} />
            <span>View on NPM</span>
            <ExternalLink size={16} className="text-gray-400" />
          </a>
        )}
      </div>

      {/* Meta Info */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-lg border border-border bg-surface/50 p-4">
        <div>
          <p className="text-xs text-gray-400 uppercase">Version</p>
          <p className="font-semibold text-white">{item.version}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase">License</p>
          <p className="font-semibold text-white">{item.license}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase">Last Updated</p>
          <p className="font-semibold text-white">{formatDate(item.lastUpdated)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase">Downloads</p>
          <p className="font-semibold text-white">{item.downloads.toLocaleString()}</p>
        </div>
      </div>
    </div>
  )
}
