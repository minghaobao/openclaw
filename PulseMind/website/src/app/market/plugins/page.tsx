'use client'

import { useState, useEffect } from 'react'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { pluginCategories } from '@/lib/market-categories'
import { filterPlugins, paginateItems } from '@/lib/market-utils'
import type { MarketFilters, PluginCategory, MarketPlugin } from '@/lib/market-types'
import { loadPlugins } from '@/lib/market-data-loader'
import { SearchBar } from '@/components/market/search-bar'
import { CategoryNav } from '@/components/market/category-nav'
import { PluginCard } from '@/components/market/plugin-card'
import { ItemGrid } from '@/components/market/item-grid'
import { Pagination } from '@/components/market/pagination'

const PAGE_SIZE = 24

export default function PluginsPage() {
  const { language } = useLanguage()
  const [mounted, setMounted] = useState(false)
  const [plugins, setPlugins] = useState<readonly MarketPlugin[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [filters, setFilters] = useState<MarketFilters>({
    search: '',
    category: 'all',
    sortBy: 'popular',
    verified: false
  })
  const [currentPage, setCurrentPage] = useState(1)

  // Mark component as mounted to avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
    setIsLoading(true)
  }, [])

  // Load real data on mount
  useEffect(() => {
    if (!mounted) return
    loadPlugins().then(setPlugins).finally(() => setIsLoading(false))
  }, [mounted])

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  const categories = Object.keys(pluginCategories) as PluginCategory[]
  const filteredPlugins = filterPlugins(plugins, filters)
  const pagination = paginateItems(filteredPlugins, currentPage, PAGE_SIZE)

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {language === 'zh' ? '插件' : 'Plugins'}
          </h1>
          <p className="text-lg text-gray-400">
            {language === 'zh'
              ? '使用消息、语音、存储等扩展 OpenClaw'
              : 'Extend OpenClaw with messaging, voice, storage and more'}
          </p>
        </div>

        {/* Search & Filters */}
        <SearchBar
          onFilterChange={setFilters}
          categories={categories}
          searchPlaceholder={
            language === 'zh' ? '搜索插件...' : 'Search plugins...'
          }
        />

        {/* Category Navigation */}
        <CategoryNav
          categories={categories}
          selectedCategory={filters.category}
          onCategoryChange={(cat) => setFilters({ ...filters, category: cat })}
          type="plugin"
        />

        {/* Results Count */}
        <div className="mb-8 text-sm text-gray-400">
          {isLoading
            ? language === 'zh'
              ? '加载中...'
              : 'Loading...'
            : filteredPlugins.length === 0
              ? language === 'zh'
                ? '未找到插件'
                : 'No plugins found'
              : `${filteredPlugins.length} ${language === 'zh' ? '个插件' : 'plugins'}`}
        </div>

        {/* Plugin Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-gray-400">
              {language === 'zh' ? '正在加载插件数据...' : 'Loading plugin data...'}
            </div>
          </div>
        ) : (
          <>
            <ItemGrid
              items={pagination.items}
              renderCard={(plugin) => <PluginCard plugin={plugin} />}
              emptyMessage={
                language === 'zh'
                  ? '未找到符合条件的插件。请尝试调整筛选条件。'
                  : 'No plugins found. Try adjusting your filters.'
              }
            />

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </>
        )}
      </div>
    </main>
  )
}
