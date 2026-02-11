'use client'

import { useState, useEffect } from 'react'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { skillCategories } from '@/lib/market-categories'
import { filterSkills, paginateItems } from '@/lib/market-utils'
import type { MarketFilters, SkillCategory, MarketSkill } from '@/lib/market-types'
import { loadSkills } from '@/lib/market-data-loader'
import { SearchBar } from '@/components/market/search-bar'
import { CategoryNav } from '@/components/market/category-nav'
import { SkillCard } from '@/components/market/skill-card'
import { ItemGrid } from '@/components/market/item-grid'
import { Pagination } from '@/components/market/pagination'

const PAGE_SIZE = 24

export default function SkillsPage() {
  const { language } = useLanguage()
  const [mounted, setMounted] = useState(false)
  const [skills, setSkills] = useState<readonly MarketSkill[]>([])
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
    loadSkills().then(setSkills).finally(() => setIsLoading(false))
  }, [mounted])

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  const categories = Object.keys(skillCategories) as SkillCategory[]
  const filteredSkills = filterSkills(skills, filters)
  const pagination = paginateItems(filteredSkills, currentPage, PAGE_SIZE)

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {language === 'zh' ? '技能' : 'Skills'}
          </h1>
          <p className="text-lg text-gray-400">
            {language === 'zh'
              ? '通过研究、写作、编码等增强 OpenClaw'
              : 'Enhance OpenClaw with research, writing, coding and more'}
          </p>
        </div>

        {/* Search & Filters */}
        <SearchBar
          onFilterChange={setFilters}
          categories={categories}
          searchPlaceholder={
            language === 'zh' ? '搜索技能...' : 'Search skills...'
          }
        />

        {/* Category Navigation */}
        <CategoryNav
          categories={categories}
          selectedCategory={filters.category}
          onCategoryChange={(cat) => setFilters({ ...filters, category: cat })}
          type="skill"
        />

        {/* Results Count */}
        <div className="mb-8 text-sm text-gray-400">
          {isLoading
            ? language === 'zh'
              ? '加载中...'
              : 'Loading...'
            : filteredSkills.length === 0
              ? language === 'zh'
                ? '未找到技能'
                : 'No skills found'
              : `${filteredSkills.length} ${language === 'zh' ? '个技能' : 'skills'}`}
        </div>

        {/* Skills Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-gray-400">
              {language === 'zh' ? '正在加载技能数据...' : 'Loading skill data...'}
            </div>
          </div>
        ) : (
          <>
            <ItemGrid
              items={pagination.items}
              renderCard={(skill) => <SkillCard skill={skill} />}
              emptyMessage={
                language === 'zh'
                  ? '未找到符合条件的技能。请尝试调整筛选条件。'
                  : 'No skills found. Try adjusting your filters.'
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
