'use client'

import { motion } from 'framer-motion'
import {
  Radar, Shield, AlertTriangle, Target,
  Briefcase, TrendingUp, Container, Database,
  ArrowRight,
} from 'lucide-react'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { useCasesTexts } from '@/lib/translations'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Radar, Shield, AlertTriangle, Target,
  Briefcase, TrendingUp, Container, Database,
}

interface UseCaseCardProps {
  useCase: {
    id: string
    icon: string
    title: string
    subtitle: string
    pain: string
    action: string
    value: string
  }
  index: number
}

export function UseCaseCard({ useCase, index }: UseCaseCardProps) {
  const { language } = useLanguage()
  const Icon = iconMap[useCase.icon]

  return (
    <motion.div
      id={useCase.id}
      variants={fadeInUp}
      className={`flex flex-col gap-8 lg:flex-row lg:items-start ${
        index % 2 === 1 ? 'lg:flex-row-reverse' : ''
      }`}
    >
      {/* Info panel */}
      <div className="flex-1 space-y-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
            {Icon && <Icon className="h-7 w-7 text-primary" />}
          </div>
          <div>
            <h3 className="text-2xl font-bold">{useCase.title}</h3>
            <p className="text-sm text-text-secondary">{useCase.subtitle}</p>
          </div>
        </div>

        {/* Pain */}
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-red-400">
            {getTranslation(useCasesTexts.painLabel.en, useCasesTexts.painLabel.zh, language)}
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{useCase.pain}</p>
        </div>

        {/* Action */}
        <div className="rounded-xl border border-accent-blue/20 bg-accent-blue/5 p-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-accent-blue">
            {getTranslation(useCasesTexts.actionLabel.en, useCasesTexts.actionLabel.zh, language)}
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{useCase.action}</p>
        </div>

        {/* Value */}
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
            {getTranslation(useCasesTexts.valueLabel.en, useCasesTexts.valueLabel.zh, language)}
          </div>
          <p className="text-sm font-medium text-white">{useCase.value}</p>
        </div>
      </div>

      {/* Mock UI panel */}
      <div className="flex-1">
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          {/* Fake window chrome */}
          <div className="flex items-center gap-1.5 border-b border-border bg-background/50 px-4 py-3">
            <div className="h-2.5 w-2.5 rounded-full bg-red-400/60" />
            <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/60" />
            <div className="h-2.5 w-2.5 rounded-full bg-green-400/60" />
            <span className="ml-2 text-xs text-text-secondary font-mono">
              PulseMind Agent — {useCase.subtitle}
            </span>
          </div>

          {/* Fake content */}
          <div className="p-6 space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-primary font-mono">
                {getTranslation('Agent Running...', 'Agent 运行中...', language)}
              </span>
            </div>
            {[
              language === 'en'
                ? `[Scan] Scanning ${useCase.title} data sources...`
                : `[Scan] 正在扫描 ${useCase.title} 数据源...`,
              language === 'en'
                ? '[Process] AI analysis and structured processing...'
                : '[Process] AI 分析与结构化处理中...',
              language === 'en'
                ? `[Output] Generate ${useCase.title} report`
                : `[Output] 生成${useCase.title}报告`,
            ].map((line, i) => (
              <div key={i} className="flex items-start gap-2 rounded bg-background/50 px-3 py-2">
                <span className="text-xs text-text-secondary font-mono">{`0${i + 1}`}</span>
                <span className="text-xs text-text-secondary font-mono">{line}</span>
              </div>
            ))}
            <div className="mt-4 flex items-center gap-2 text-xs text-primary font-medium">
              <ArrowRight className="h-3.5 w-3.5" />
              {useCase.value.split('，')[0]}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
