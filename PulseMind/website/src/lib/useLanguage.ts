'use client'

import { useState, useEffect } from 'react'

type Language = 'en' | 'zh'

export function useLanguage() {
  const [language, setLanguage] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)

  // Initialize from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('language') as Language | null
    if (stored && (stored === 'en' || stored === 'zh')) {
      setLanguage(stored)
    }
    setMounted(true)
  }, [])

  const setLanguageAndStore = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem('language', lang)
  }

  return { language, setLanguage: setLanguageAndStore, mounted }
}

// Helper to get translation
export function getTranslation(en: string, zh: string, language: Language): string {
  return language === 'zh' ? zh : en
}
