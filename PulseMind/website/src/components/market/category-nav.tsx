'use client'

import type { PluginCategory, SkillCategory } from '@/lib/market-types'
import { pluginCategories, skillCategories } from '@/lib/market-categories'
import { useLanguage } from '@/lib/useLanguage'

interface CategoryNavProps {
  categories: (PluginCategory | SkillCategory)[]
  selectedCategory: PluginCategory | SkillCategory | 'all'
  onCategoryChange: (category: PluginCategory | SkillCategory | 'all') => void
  type: 'plugin' | 'skill'
}

export function CategoryNav({
  categories,
  selectedCategory,
  onCategoryChange,
  type
}: CategoryNavProps) {
  const { language } = useLanguage()
  const categoryMap = type === 'plugin' ? pluginCategories : skillCategories

  return (
    <div className="mb-8 overflow-x-auto">
      <div className="flex gap-2 pb-4 px-0">
        {/* All Button */}
        <button
          onClick={() => onCategoryChange('all')}
          className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all ${
            selectedCategory === 'all'
              ? 'bg-primary text-gray-950'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          All
        </button>

        {/* Category Buttons */}
        {categories.map((cat) => {
          const categoryInfo = categoryMap[cat as keyof typeof categoryMap]
          const Icon = categoryInfo.icon
          const isSelected = selectedCategory === cat

          return (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all ${
                isSelected
                  ? 'bg-primary text-gray-950'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Icon size={18} />
              {language === 'zh' ? categoryInfo.labelZh : categoryInfo.labelEn}
            </button>
          )
        })}
      </div>
    </div>
  )
}
