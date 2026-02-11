'use client'

import { Tag, Package, Zap, Wrench } from 'lucide-react'
import type { MarketPlugin, MarketSkill } from '@/lib/market-types'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

interface DetailSidebarProps {
  item: MarketPlugin | MarketSkill
}

export function DetailSidebar({ item }: DetailSidebarProps) {
  const { language } = useLanguage()
  const isSkill = 'triggers' in item

  return (
    <div className="space-y-6">
      {/* Tags */}
      {item.tags.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="mb-4 font-semibold text-white">{language === 'zh' ? '标签' : 'Tags'}</h3>
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-primary/20 px-3 py-1 text-sm text-primary">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Dependencies (Plugin) */}
      {'dependencies' in item && item.dependencies.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <Package size={20} className="text-blue-400" />
            <h3 className="font-semibold text-white">{language === 'zh' ? '依赖项' : 'Dependencies'}</h3>
          </div>
          <div className="space-y-2">
            {item.dependencies.map((dep) => (
              <p key={dep} className="text-sm text-gray-300 break-all">
                {dep}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Triggers (Skill) */}
      {isSkill && 'triggers' in item && (item as any).triggers?.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={20} className="text-orange-400" />
            <h3 className="font-semibold text-white">{language === 'zh' ? '触发器' : 'Triggers'}</h3>
          </div>
          <div className="space-y-2">
            {(item as any).triggers.map((trigger: string) => (
              <p key={trigger} className="text-sm text-gray-300">
                • {trigger}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Required Tools (Skill) */}
      {isSkill && 'requiredTools' in item && (item as any).requiredTools?.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <Wrench size={20} className="text-cyan-400" />
            <h3 className="font-semibold text-white">{language === 'zh' ? '需要的工具' : 'Required Tools'}</h3>
          </div>
          <div className="space-y-2">
            {(item as any).requiredTools.map((tool: string) => (
              <p key={tool} className="text-sm text-gray-300">
                • {tool}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Compatible Versions */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <p className="text-xs text-gray-400 uppercase mb-2">{language === 'zh' ? '兼容版本' : 'Compatible Versions'}</p>
        <p className="font-mono text-white">{item.compatibleVersions}</p>
      </div>
    </div>
  )
}
