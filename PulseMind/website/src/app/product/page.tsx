'use client'

import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { GatewayVisual } from '@/components/product/gateway-visual'
import { TechInnovation } from '@/components/product/tech-innovation'
import { ComparisonTable } from '@/components/ui/comparison-table'
import { SecurityStack } from '@/components/product/security-stack'
import { CTASection } from '@/components/home/cta-section'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

export default function ProductPage() {
  const { language } = useLanguage()

  return (
    <>
      {/* Product Hero */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="px-4 pt-24 pb-12 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl text-center">
          <motion.div variants={fadeInUp}>
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              Product
            </span>
          </motion.div>
          <motion.h1
            variants={fadeInUp}
            className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl"
          >
            PulseMind <span className="text-primary">Gateway</span>
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto"
          >
            {getTranslation(
              'A unified control plane for enterprise AI agents. One platform to manage the lifecycle, permissions, security and audit of all Agents.',
              '企业 AI 智能体的统一控制平面。一个平台管理所有 Agent 的生命周期、权限、安全与审计。',
              language
            )}
          </motion.p>
        </div>
      </motion.section>

      <GatewayVisual />
      <TechInnovation />
      <ComparisonTable />
      <SecurityStack />
      <CTASection />
    </>
  )
}
