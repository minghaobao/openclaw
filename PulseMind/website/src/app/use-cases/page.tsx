'use client'

import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { Section } from '@/components/ui/section'
import { UseCaseCard } from '@/components/use-cases/use-case-card'
import { CTASection } from '@/components/home/cta-section'
import { useCases } from '@/lib/constants'
import { useCasesData } from '@/lib/translations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

export default function UseCasesPage() {
  const { language } = useLanguage()

  // Create translated use cases by merging constants with translations
  const translatedUseCases = useCases.map((useCase, index) => {
    const translationData = useCasesData[index]
    return {
      ...useCase,
      title: language === 'en' ? translationData.titleEn : translationData.titleZh,
      subtitle: language === 'en' ? translationData.subtitleEn : translationData.subtitleZh,
      pain: language === 'en' ? translationData.painEn : translationData.painZh,
      action: language === 'en' ? translationData.actionEn : translationData.actionZh,
      value: language === 'en' ? translationData.valueEn : translationData.valueZh,
    }
  })

  return (
    <>
      {/* Hero */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="px-4 pt-24 pb-12 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl text-center">
          <motion.div variants={fadeInUp}>
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              {getTranslation('Use Cases', '场景案例', language)}
            </span>
          </motion.div>
          <motion.h1 variants={fadeInUp} className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl">
            {getTranslation('8 Intelligent', '8 大智能', language)}
            <span className="text-primary"> {getTranslation('Scenario Cases', '场景案例', language)}</span>
          </motion.h1>
          <motion.p variants={fadeInUp} className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto">
            {getTranslation(
              'From market intelligence to research analysis, AI agent solutions covering core business scenarios for enterprises.',
              '从市场情报到投研分析，覆盖企业核心业务场景的 AI 智能体解决方案',
              language
            )}
          </motion.p>
        </div>
      </motion.section>

      {/* Use case cards */}
      <Section>
        <div className="space-y-24">
          {translatedUseCases.map((useCase, index) => (
            <UseCaseCard key={useCase.id} useCase={useCase} index={index} />
          ))}
        </div>
      </Section>

      <CTASection />
    </>
  )
}
