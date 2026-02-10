'use client'

import { motion } from 'framer-motion'
import {
  Radar, Shield, AlertTriangle, Target,
  Briefcase, TrendingUp, Container, Database,
} from 'lucide-react'
import Link from 'next/link'
import { Section, SectionHeader } from '@/components/ui/section'
import { useCases } from '@/lib/constants'
import { useCasesData } from '@/lib/translations'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { useCasesTexts } from '@/lib/translations'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Radar,
  Shield,
  AlertTriangle,
  Target,
  Briefcase,
  TrendingUp,
  Container,
  Database,
}

export function UseCaseGrid() {
  const { language } = useLanguage()

  // Map use cases with their translations
  const translatedUseCases = useCases.map((useCase, index) => {
    const translationData = useCasesData[index]
    return {
      ...useCase,
      title: language === 'en' ? translationData.titleEn : translationData.titleZh,
      subtitle: language === 'en' ? translationData.subtitleEn : translationData.subtitleZh,
      value: language === 'en' ? translationData.valueEn : translationData.valueZh,
    }
  })

  return (
    <Section>
      <SectionHeader
        badge={getTranslation(useCasesTexts.badge.en, useCasesTexts.badge.zh, language)}
        title={getTranslation(useCasesTexts.title.en, useCasesTexts.title.zh, language)}
        subtitle={getTranslation(useCasesTexts.subtitle.en, useCasesTexts.subtitle.zh, language)}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {translatedUseCases.map((useCase) => {
          const Icon = iconMap[useCase.icon]
          return (
            <motion.div key={useCase.id} variants={fadeInUp}>
              <Link href={`/use-cases#${useCase.id}`}>
                <div className="group relative h-full rounded-xl border border-border bg-surface p-6 transition-all duration-300 hover:border-primary/50 hover:-translate-y-1 hover:bg-surface-hover">
                  {/* Icon */}
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                    {Icon && <Icon className="h-5 w-5 text-primary" />}
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-white">{useCase.title}</h3>
                  <p className="mt-1 text-xs text-text-secondary">{useCase.subtitle}</p>

                  {/* Value preview on hover */}
                  <p className="mt-3 text-sm text-text-secondary line-clamp-2 leading-relaxed">
                    {useCase.value}
                  </p>

                  {/* Corner accent */}
                  <div className="absolute bottom-0 right-0 h-16 w-16 rounded-tl-xl bg-gradient-to-tl from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}
