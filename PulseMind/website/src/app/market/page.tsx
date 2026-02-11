'use client'

import { useEffect, useState } from 'react'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { loadPlugins, loadSkills } from '@/lib/market-data-loader'
import { getFeaturedPlugins, getFeaturedSkills } from '@/lib/market-utils'
import type { MarketPlugin, MarketSkill } from '@/lib/market-types'
import { MarketStats } from '@/components/market/market-stats'
import { PluginCard } from '@/components/market/plugin-card'
import { SkillCard } from '@/components/market/skill-card'
import { ItemGrid } from '@/components/market/item-grid'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function MarketPage() {
  const { language } = useLanguage()
  const [plugins, setPlugins] = useState<readonly MarketPlugin[]>([])
  const [skills, setSkills] = useState<readonly MarketSkill[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([loadPlugins(), loadSkills()])
      .then(([loadedPlugins, loadedSkills]) => {
        setPlugins(loadedPlugins)
        setSkills(loadedSkills)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const featuredPlugins = getFeaturedPlugins(plugins)
  const featuredSkills = getFeaturedSkills(skills)

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="mb-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {language === 'zh' ? 'OpenClaw 市场' : 'OpenClaw Marketplace'}
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            {language === 'zh'
              ? '发现并安装插件和技能以扩展 OpenClaw'
              : 'Discover and install plugins and skills to extend OpenClaw'}
          </p>
        </div>

        {/* Stats */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-400">
              {language === 'zh' ? '加载市场统计...' : 'Loading market statistics...'}
            </div>
          </div>
        ) : (
          <MarketStats plugins={plugins} skills={skills} />
        )}

        {/* Featured Plugins */}
        {!isLoading && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white">
                {language === 'zh' ? '精选插件' : 'Featured Plugins'}
              </h2>
              <Link
                href="/market/plugins"
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
              >
                {language === 'zh' ? '查看全部' : 'View All'}
                <ArrowRight size={18} />
              </Link>
            </div>
            <ItemGrid
              items={featuredPlugins}
              renderCard={(plugin) => <PluginCard plugin={plugin} />}
              emptyMessage="No plugins available"
            />
          </section>
        )}

        {/* Featured Skills */}
        {!isLoading && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white">
                {language === 'zh' ? '精选技能' : 'Featured Skills'}
              </h2>
              <Link
                href="/market/skills"
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
              >
                {language === 'zh' ? '查看全部' : 'View All'}
                <ArrowRight size={18} />
              </Link>
            </div>
            <ItemGrid
              items={featuredSkills}
              renderCard={(skill) => <SkillCard skill={skill} />}
              emptyMessage="No skills available"
            />
          </section>
        )}

        {/* CTA Section */}
        <section className="rounded-xl border border-border bg-surface p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {language === 'zh'
              ? '准备好扩展 OpenClaw 了吗？'
              : 'Ready to extend OpenClaw?'}
          </h2>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            {language === 'zh'
              ? '浏览我们的插件和技能库，找到完美的扩展来增强您的工作流。'
              : 'Browse our collection of plugins and skills to enhance your workflow.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/market/plugins"
              className="rounded-lg bg-primary px-8 py-3 font-semibold text-gray-950 hover:bg-primary/90 transition-colors"
            >
              {language === 'zh' ? '浏览插件' : 'Browse Plugins'}
            </Link>
            <Link
              href="/market/skills"
              className="rounded-lg border border-primary px-8 py-3 font-semibold text-primary hover:bg-primary/10 transition-colors"
            >
              {language === 'zh' ? '浏览技能' : 'Browse Skills'}
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
