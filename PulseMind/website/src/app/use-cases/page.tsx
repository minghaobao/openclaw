'use client'

import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { Section } from '@/components/ui/section'
import { UseCaseCard } from '@/components/use-cases/use-case-card'
import { CTASection } from '@/components/home/cta-section'
import { useCases } from '@/lib/constants'

export default function UseCasesPage() {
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
              Use Cases
            </span>
          </motion.div>
          <motion.h1 variants={fadeInUp} className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl">
            8 大智能<span className="text-primary">场景案例</span>
          </motion.h1>
          <motion.p variants={fadeInUp} className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto">
            从市场情报到投研分析，覆盖企业核心业务场景的 AI 智能体解决方案
          </motion.p>
        </div>
      </motion.section>

      {/* Use case cards */}
      <Section>
        <div className="space-y-24">
          {useCases.map((useCase, index) => (
            <UseCaseCard key={useCase.id} useCase={useCase} index={index} />
          ))}
        </div>
      </Section>

      <CTASection />
    </>
  )
}
