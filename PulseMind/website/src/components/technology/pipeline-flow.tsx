'use client'

import { motion } from 'framer-motion'
import { Zap, Layers, AlertCircle, BarChart2, Send } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getSteps = (language: 'en' | 'zh') => [
  {
    icon: Zap,
    label: getTranslation('Event Trigger', '事件触发', language),
    desc: getTranslation('Scheduled/threshold/manual Agent activation', '定时/阈值/手动触发 Agent 启动', language),
    color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  },
  {
    icon: Layers,
    label: getTranslation('Data Clustering', '数据聚类', language),
    desc: getTranslation('NLP cluster related events, eliminate noise', 'NLP 聚类相关事件，消除噪点', language),
    color: 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
  },
  {
    icon: AlertCircle,
    label: getTranslation('Tiered Assessment', '分级评估', language),
    desc: getTranslation('AI evaluates importance, generates priority', 'AI 评估重要性，生成优先级', language),
    color: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  },
  {
    icon: BarChart2,
    label: getTranslation('Impact Analysis', '影响分析', language),
    desc: getTranslation('Link business metrics, quantify potential impact', '关联业务指标，量化潜在影响', language),
    color: 'text-primary bg-primary/10 border-primary/20',
  },
  {
    icon: Send,
    label: getTranslation('Output Delivery', '输出交付', language),
    desc: getTranslation('Structured reports pushed to designated channels', '结构化报告推送到指定渠道', language),
    color: 'text-green-400 bg-green-400/10 border-green-400/20',
  },
]

export function PipelineFlow() {
  const { language } = useLanguage()
  const steps = getSteps(language as 'en' | 'zh')

  return (
    <Section>
      <SectionHeader
        badge={getTranslation('NewsOps Pipeline', 'NewsOps 流水线', language as 'en' | 'zh')}
        title={getTranslation('Intelligent Information Processing Pipeline', '智能信息处理流水线', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'Fully automated pipeline from raw data to actionable insights',
          '从原始数据到可行动洞察的全自动流水线',
          language as 'en' | 'zh'
        )}
      />

      {/* Desktop: horizontal flow */}
      <div className="hidden md:flex items-center gap-2">
        {steps.map((step, i) => (
          <motion.div key={step.label} variants={fadeInUp} className="flex items-center flex-1">
            <div className={`flex-1 rounded-xl border p-5 text-center ${step.color}`}>
              <step.icon className="h-6 w-6 mx-auto mb-2" />
              <div className="font-semibold text-sm text-white">{step.label}</div>
              <p className="mt-1 text-xs text-text-secondary">{step.desc}</p>
            </div>
            {i < steps.length - 1 && (
              <div className="mx-2 text-text-secondary shrink-0">→</div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Mobile: vertical list */}
      <div className="md:hidden space-y-4">
        {steps.map((step, i) => (
          <motion.div
            key={step.label}
            variants={fadeInUp}
            className="flex items-start gap-4"
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${step.color}`}>
              <step.icon className="h-6 w-6" />
            </div>
            <div>
              <div className="font-semibold">{step.label}</div>
              <p className="text-sm text-text-secondary">{step.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
