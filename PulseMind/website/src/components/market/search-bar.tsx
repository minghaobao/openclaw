'use client'

import { useState, useCallback, useMemo } from 'react'
import { Search, Filter } from 'lucide-react'
import type { MarketFilters, PluginCategory, SkillCategory } from '@/lib/market-types'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

interface SearchBarProps {
  onFilterChange: (filters: MarketFilters) => void
  categories: (PluginCategory | SkillCategory)[]
  searchPlaceholder?: string
}

export function SearchBar({ onFilterChange, categories, searchPlaceholder = 'Search...' }: SearchBarProps) {
  const { language } = useLanguage()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<PluginCategory | SkillCategory | 'all'>('all')
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'name' | 'stars'>('popular')
  const [verified, setVerified] = useState(false)

  const debounce = useCallback((fn: () => void, delay: number) => {
    let timeoutId: NodeJS.Timeout
    return () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(fn, delay)
    }
  }, [])

  const handleSearchChange = useMemo(
    () =>
      debounce(() => {
        onFilterChange({
          search,
          category,
          sortBy,
          verified
        })
      }, 300),
    [search, category, sortBy, verified, onFilterChange, debounce]
  )

  const handleSearch = (value: string) => {
    setSearch(value)
    handleSearchChange()
  }

  const handleCategoryChange = (value: PluginCategory | SkillCategory | 'all') => {
    setCategory(value)
    onFilterChange({
      search,
      category: value,
      sortBy,
      verified
    })
  }

  const handleSortChange = (value: 'popular' | 'newest' | 'name' | 'stars') => {
    setSortBy(value)
    onFilterChange({
      search,
      category,
      sortBy: value,
      verified
    })
  }

  const handleVerifiedChange = (checked: boolean) => {
    setVerified(checked)
    onFilterChange({
      search,
      category,
      sortBy,
      verified: checked
    })
  }

  return (
    <div className="space-y-4 mb-8">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-3 text-gray-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-border bg-surface pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
        />
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Category Select */}
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as PluginCategory | SkillCategory | 'all')}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1).replace('-', ' ')}
              </option>
            ))}
          </select>

          {/* Sort Select */}
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as 'popular' | 'newest' | 'name' | 'stars')}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">Newest</option>
            <option value="stars">Most Stars</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>

        {/* Verified Checkbox */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => handleVerifiedChange(e.target.checked)}
            className="rounded border-gray-600 accent-primary"
          />
          <span className="text-sm text-gray-300">Verified Only</span>
        </label>
      </div>
    </div>
  )
}
