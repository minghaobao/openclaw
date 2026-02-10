'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Factory, LineChart, Warehouse } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { industriesTexts, industriesData } from '@/lib/translations'

const tabsData = [
  { key: 'traditional' as const, labelEn: 'Traditional Industries', labelZh: '传统行业', icon: Factory },
  { key: 'investment' as const, labelEn: 'Investment Research', labelZh: '投研交易', icon: LineChart },
  { key: 'commodity' as const, labelEn: 'Commodity Trading', labelZh: '大宗商品', icon: Warehouse },
]

export function IndustryTabs() {
  const { language } = useLanguage()
  const [active, setActive] = useState<keyof typeof industriesData>('traditional')
  const industryData = industriesData[active]
  const current = {
    label: language === 'en' ? industryData.labelEn : industryData.labelZh,
    description: language === 'en' ? industryData.descriptionEn : industryData.descriptionZh,
    features: language === 'en' ? industryData.featuresEn : industryData.featuresZh,
  }

  return (
    <Section>
      <SectionHeader
        badge={getTranslation(industriesTexts.badge.en, industriesTexts.badge.zh, language)}
        title={getTranslation(industriesTexts.title.en, industriesTexts.title.zh, language)}
        subtitle={getTranslation(industriesTexts.subtitle.en, industriesTexts.subtitle.zh, language)}
      />

      {/* Tab buttons */}
      <motion.div
        variants={fadeInUp}
        className="flex justify-center mb-12"
      >
        <div className="inline-flex rounded-xl border border-border bg-surface p-1 gap-1">
          {tabsData.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActive(tab.key)}
              className={`relative flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium transition-all ${
                active === tab.key
                  ? 'text-white'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              {active === tab.key && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-lg bg-primary/15 border border-primary/30"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                />
              )}
              <tab.icon className="relative h-4 w-4" />
              <span className="relative">
                {getTranslation(tab.labelEn, tab.labelZh, language)}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="rounded-xl border border-border bg-surface p-8"
        >
          <h3 className="text-2xl font-semibold">{current.label}</h3>
          <p className="mt-2 text-text-secondary">{current.description}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {current.features.map((feature, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border/50 bg-background p-4 text-center text-sm"
              >
                {feature}
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </Section>
  )
}
