'use client'

import { motion } from 'framer-motion'
import { X, Check, ArrowRight } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { painTexts } from '@/lib/translations'

export function PainComparison() {
  const { language } = useLanguage()

  const beforeItems = painTexts.beforeItems.map(item => ({
    en: item.en,
    zh: item.zh,
  }))

  const afterItems = painTexts.afterItems.map(item => ({
    en: item.en,
    zh: item.zh,
  }))

  return (
    <Section>
      <SectionHeader
        badge={getTranslation(painTexts.badge.en, painTexts.badge.zh, language)}
        title={getTranslation(painTexts.title.en, painTexts.title.zh, language)}
        subtitle={getTranslation(painTexts.subtitle.en, painTexts.subtitle.zh, language)}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Before */}
        <motion.div
          variants={fadeInUp}
          className="rounded-xl border border-red-500/20 bg-red-500/5 p-8"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
              <X className="h-5 w-5 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold text-red-400">
              {getTranslation(painTexts.before.en, painTexts.before.zh, language)}
            </h3>
          </div>
          <ul className="space-y-4">
            {beforeItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <X className="mt-0.5 h-5 w-5 shrink-0 text-red-400/60" />
                <span className="text-text-secondary">
                  {getTranslation(item.en, item.zh, language)}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* After */}
        <motion.div
          variants={fadeInUp}
          className="rounded-xl border border-primary/20 bg-primary/5 p-8"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Check className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-primary">
              {getTranslation(painTexts.after.en, painTexts.after.zh, language)}
            </h3>
          </div>
          <ul className="space-y-4">
            {afterItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-white">
                  {getTranslation(item.en, item.zh, language)}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Arrow indicator */}
      <motion.div
        variants={fadeInUp}
        className="mt-8 flex justify-center"
      >
        <div className="flex items-center gap-3 text-text-secondary">
          <span>{getTranslation(painTexts.tradition.en, painTexts.tradition.zh, language)}</span>
          <ArrowRight className="h-5 w-5 text-primary" />
          <span className="text-primary font-medium">
            {getTranslation(painTexts.pulsemind.en, painTexts.pulsemind.zh, language)}
          </span>
        </div>
      </motion.div>
    </Section>
  )
}
