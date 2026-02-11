'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { LanguageSwitcher } from '@/components/ui/language-switcher'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const navLinksData = [
  { label: { en: 'Home', zh: '首页' }, href: '/' },
  { label: { en: 'Product', zh: '产品' }, href: '/product' },
  { label: { en: 'Use Cases', zh: '场景案例' }, href: '/use-cases' },
  { label: { en: 'Technology', zh: '技术方案' }, href: '/technology' },
  { label: { en: 'Market', zh: '市场' }, href: '/market' },
  { label: { en: 'About', zh: '关于我们' }, href: '/about' },
  { label: { en: 'Contact', zh: '联系我们' }, href: '/contact' },
]

const ctaData = { en: 'Book Demo', zh: '预约演示' }

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const { language } = useLanguage()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass border-b border-border/50'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="text-primary">(~)</span>
          <span>PulseMind</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-1 md:flex">
          {navLinksData.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === link.href
                  ? 'text-primary'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              {getTranslation(link.label.en, link.label.zh, language)}
            </Link>
          ))}
        </div>

        {/* Desktop CTA + Language Switcher */}
        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          <Button size="sm" href="/contact">
            {getTranslation(ctaData.en, ctaData.zh, language)}
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden text-white p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass border-b border-border/50 md:hidden"
          >
            <div className="flex flex-col px-4 py-4 gap-1">
              {navLinksData.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'text-primary bg-primary/5'
                      : 'text-text-secondary hover:text-white'
                  }`}
                >
                  {getTranslation(link.label.en, link.label.zh, language)}
                </Link>
              ))}
              <div className="mt-2 pt-2 border-t border-border space-y-2">
                <LanguageSwitcher />
                <Button size="sm" href="/contact" className="w-full">
                  {getTranslation(ctaData.en, ctaData.zh, language)}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
