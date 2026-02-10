'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/useLanguage'
import { Globe } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const languages = [
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
]

export function LanguageSwitcher() {
  const { language, setLanguage, mounted } = useLanguage()
  const [open, setOpen] = useState(false)

  if (!mounted) {
    return (
      <button
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:text-white transition-colors"
        disabled
      >
        <Globe className="h-4 w-4" />
        <span>EN</span>
      </button>
    )
  }

  const currentLanguage = languages.find((lang) => lang.code === language)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:text-white transition-colors"
        aria-label="Change language"
      >
        <Globe className="h-4 w-4" />
        <span>{currentLanguage?.label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-full mt-2 w-40 rounded-lg border border-border bg-surface shadow-lg z-50"
          >
            {languages.map((lang, index) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code as 'en' | 'zh')
                  setOpen(false)
                }}
                className={`block w-full px-4 py-2.5 text-left text-sm transition-colors ${
                  language === lang.code
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-text-secondary hover:text-white hover:bg-surface-hover'
                } ${index === 0 ? 'rounded-t-lg' : ''} ${
                  index === languages.length - 1 ? 'rounded-b-lg' : ''
                }`}
              >
                {lang.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
