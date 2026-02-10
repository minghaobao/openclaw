'use client'

import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { Section, SectionHeader } from '@/components/ui/section'
import { ArchitectureDiagram } from '@/components/technology/architecture-diagram'
import { PipelineFlow } from '@/components/technology/pipeline-flow'
import { DeploymentTiers } from '@/components/technology/deployment-tiers'
import { CTASection } from '@/components/home/cta-section'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

export default function TechnologyPage() {
  const { language } = useLanguage()

  const modelSupport = [
    { name: 'DeepSeek', type: getTranslation('Open Source Inference', '开源推理', language), badge: 'Open Source' },
    { name: 'Llama 3', type: getTranslation('Private Deployment', '私有化部署', language), badge: 'Self-Hosted' },
    { name: 'GPT-4o', type: getTranslation('Cloud API', '云端调用', language), badge: 'Cloud API' },
    { name: 'Claude 3.5', type: getTranslation('Cloud API', '云端调用', language), badge: 'Cloud API' },
    { name: getTranslation('Qwen', '通义千问', language), type: getTranslation('Domestic LLM', '国产大模型', language), badge: 'Domestic' },
    { name: getTranslation('Ernie', '文心一言', language), type: getTranslation('Domestic LLM', '国产大模型', language), badge: 'Domestic' },
  ]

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
              Technology
            </span>
          </motion.div>
          <motion.h1 variants={fadeInUp} className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl">
            {getTranslation('Technical', '技术', language)}
            <span className="text-primary">{getTranslation('Architecture', '架构', language)}</span>
            {getTranslation(' Solution', '方案', language)}
          </motion.h1>
          <motion.p variants={fadeInUp} className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto">
            {getTranslation(
              'From architecture design to deployment operations, a full-stack technical solution supporting enterprise-grade AI Agent platforms.',
              '从架构设计到部署运维，全栈技术方案支撑企业级 AI Agent 平台',
              language
            )}
          </motion.p>
        </div>
      </motion.section>

      <ArchitectureDiagram />
      <PipelineFlow />

      {/* Model support */}
      <Section>
        <SectionHeader
          badge={getTranslation('Model Ecosystem', '模型生态', language)}
          title={getTranslation('Multi-Model Adaptation Layer', '多模型适配层', language)}
          subtitle={getTranslation('Unified interface, freely switch mainstream large language models', '统一接口，自由切换主流大语言模型', language)}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {modelSupport.map((model) => (
            <motion.div
              key={model.name}
              variants={fadeInUp}
              className="rounded-xl border border-border bg-surface p-5 text-center transition-all hover:border-primary/30"
            >
              <div className="text-lg font-bold">{model.name}</div>
              <div className="mt-1 text-xs text-text-secondary">{model.type}</div>
              <div className="mt-2 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                {model.badge}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      <DeploymentTiers />
      <CTASection />
    </>
  )
}
