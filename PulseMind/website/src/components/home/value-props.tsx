'use client'

import { motion } from 'framer-motion'
import { Zap, Timer, Target } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { Card } from '@/components/ui/card'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { valuePropsTexts } from '@/lib/translations'

export function ValueProps() {
  const { language } = useLanguage()

  const props = valuePropsTexts.props.map((prop, idx) => ({
    ...prop,
    icon: [Zap, Timer, Target][idx],
  }))

  return (
    <Section>
      <SectionHeader
        badge={getTranslation(valuePropsTexts.badge.en, valuePropsTexts.badge.zh, language)}
        title={getTranslation(valuePropsTexts.title.en, valuePropsTexts.title.zh, language)}
        subtitle={getTranslation(valuePropsTexts.subtitle.en, valuePropsTexts.subtitle.zh, language)}
      />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {props.map((prop, idx) => (
          <Card key={idx} className="relative overflow-hidden">
            <motion.div variants={fadeInUp}>
              {/* Icon */}
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <prop.icon className="h-6 w-6 text-primary" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold">
                {getTranslation(prop.title.en, prop.title.zh, language)}
              </h3>
              <p className="mt-3 text-text-secondary leading-relaxed">
                {getTranslation(prop.description.en, prop.description.zh, language)}
              </p>

              {/* Highlight */}
              <div className="mt-4 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                {getTranslation(prop.highlight.en, prop.highlight.zh, language)}
              </div>

              {/* Corner glow */}
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl" />
            </motion.div>
          </Card>
        ))}
      </div>
    </Section>
  )
}
