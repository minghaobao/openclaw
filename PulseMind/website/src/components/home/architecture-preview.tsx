'use client'

import { motion } from 'framer-motion'
import { Rss, Brain, Rocket } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { architectureTexts } from '@/lib/translations'

export function ArchitecturePreview() {
  const { language } = useLanguage()

  const layers = [
    {
      icon: Rss,
      labelEn: 'Source Layer',
      labelZh: '源层',
      titleEn: 'Data Source Layer',
      titleZh: '数据源层',
      itemsEn: ['News Media', 'Policy Files', 'Industry Reports', 'Social Media', 'Enterprise Data'],
      itemsZh: ['新闻媒体', '政策文件', '行业报告', '社交媒体', '企业内部数据'],
      color: 'accent-blue',
      colorClass: 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
    },
    {
      icon: Brain,
      labelEn: 'Core Engine',
      labelZh: '引擎层',
      titleEn: 'Intelligence Engine',
      titleZh: '智能引擎层',
      itemsEn: ['NLP Parsing', 'Event Clustering', 'Impact Analysis', 'Knowledge Graph', 'Multi-Model Reasoning'],
      itemsZh: ['NLP 解析', '事件聚类', '影响分析', '知识图谱', '多模型推理'],
      color: 'primary',
      colorClass: 'text-primary bg-primary/10 border-primary/20',
    },
    {
      icon: Rocket,
      labelEn: 'Action Layer',
      labelZh: '行动层',
      titleEn: 'Action Output Layer',
      titleZh: '行动输出层',
      itemsEn: ['Structured Reports', 'Real-time Alerts', 'Decision Suggestions', 'Workflow Triggers', 'API Integration'],
      itemsZh: ['结构化报告', '实时预警', '决策建议', '工作流触发', 'API 集成'],
      color: 'green-400',
      colorClass: 'text-green-400 bg-green-400/10 border-green-400/20',
    },
  ]

  return (
    <Section>
      <SectionHeader
        badge={getTranslation(architectureTexts.badge.en, architectureTexts.badge.zh, language)}
        title={getTranslation(architectureTexts.title.en, architectureTexts.title.zh, language)}
        subtitle={getTranslation(architectureTexts.subtitle.en, architectureTexts.subtitle.zh, language)}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {layers.map((layer, index) => (
          <motion.div
            key={layer.labelEn}
            variants={fadeInUp}
            className={`group relative rounded-xl border p-8 transition-all duration-300 hover:scale-[1.02] ${layer.colorClass}`}
          >
            {/* Layer number */}
            <div className="absolute top-4 right-4 text-xs font-mono opacity-40">
              L{index + 1}
            </div>

            {/* Icon + Label */}
            <div className="mb-6">
              <layer.icon className="h-8 w-8 mb-3" />
              <div className="text-xs font-mono uppercase tracking-wider opacity-60">
                {getTranslation(layer.labelEn, layer.labelZh, language)}
              </div>
              <h3 className="mt-1 text-xl font-semibold text-white">
                {getTranslation(layer.titleEn, layer.titleZh, language)}
              </h3>
            </div>

            {/* Items */}
            <ul className="space-y-2">
              {(language === 'en' ? layer.itemsEn : layer.itemsZh).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 text-sm text-text-secondary"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" />
                  {item}
                </li>
              ))}
            </ul>

            {/* Connection arrow (except last) */}
            {index < 2 && (
              <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                <div className="h-6 w-6 rotate-45 border-t-2 border-r-2 border-border" />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
