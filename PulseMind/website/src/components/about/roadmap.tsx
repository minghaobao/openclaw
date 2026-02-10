'use client'

import { motion } from 'framer-motion'
import { Check, Loader, Clock } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { roadmapData } from '@/lib/translations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getStatusConfig = (language: 'en' | 'zh') => ({
  completed: { 
    icon: Check, 
    color: 'text-green-400', 
    bg: 'bg-green-400/10 border-green-400/30', 
    label: getTranslation('Completed', '已完成', language) 
  },
  current: { 
    icon: Loader, 
    color: 'text-primary', 
    bg: 'bg-primary/10 border-primary/30', 
    label: getTranslation('In Progress', '进行中', language) 
  },
  upcoming: { 
    icon: Clock, 
    color: 'text-text-secondary', 
    bg: 'bg-surface border-border', 
    label: getTranslation('Planned', '规划中', language) 
  },
})

export function Roadmap() {
  const { language } = useLanguage()
  const statusConfig = getStatusConfig(language as 'en' | 'zh')

  return (
    <Section id="roadmap">
      <SectionHeader
        badge={getTranslation('Development Roadmap', '发展路线', language as 'en' | 'zh')}
        title={getTranslation('Product Roadmap', '产品路线图', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'Three steps to build AI agent ecosystem from MVP to Agent OS',
          '从 MVP 到 Agent OS，三步构建 AI 智能体生态',
          language as 'en' | 'zh'
        )}
      />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {roadmapData.map((phase) => {
          const statusKey = language === 'en' ? phase.statusEn.toLowerCase().replace(' ', '') : phase.statusZh.toLowerCase().replace(' ', '')
          const statusMap: Record<string, 'completed' | 'current' | 'upcoming'> = {
            'completed': 'completed',
            'inprogress': 'current',
            'upcoming': 'upcoming',
            '已完成': 'completed',
            '进行中': 'current',
            '规划中': 'upcoming',
          }
          const status = statusMap[statusKey] || 'upcoming'
          const cfg = statusConfig[status]

          const phaseLabel = language === 'en' ? phase.phaseEn : phase.phaseZh
          const title = language === 'en' ? phase.titleEn : phase.titleZh
          const period = language === 'en' ? phase.periodEn : phase.periodZh
          const items = language === 'en' ? phase.itemsEn : phase.itemsZh

          return (
            <motion.div
              key={phaseLabel}
              variants={fadeInUp}
              className={`rounded-xl border p-8 ${cfg.bg}`}
            >
              {/* Phase label */}
              <div className={`mb-2 text-sm font-mono font-medium ${cfg.color}`}>
                {phaseLabel}
              </div>

              {/* Status badge */}
              <div className="mb-4 flex items-center gap-2">
                <cfg.icon className={`h-4 w-4 ${cfg.color}`} />
                <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
              </div>

              {/* Title + period */}
              <h3 className="text-xl font-bold text-white">{title}</h3>
              <p className="mt-1 text-sm text-text-secondary">{period}</p>

              {/* Divider */}
              <div className="my-5 h-px bg-border/50" />

              {/* Items */}
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-text-secondary">
                    <cfg.icon className={`h-3.5 w-3.5 shrink-0 ${cfg.color}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}
