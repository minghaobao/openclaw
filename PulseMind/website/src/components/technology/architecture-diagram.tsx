'use client'

import { motion } from 'framer-motion'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getLayers = (language: 'en' | 'zh') => [
  {
    title: getTranslation('Source Layer — Data Source', 'Source Layer — 数据源层', language),
    color: 'border-accent-blue/30 bg-accent-blue/5',
    badgeColor: 'text-accent-blue bg-accent-blue/10',
    items: [
      getTranslation('RSS/News API', 'RSS/新闻 API', language),
      getTranslation('Policy Document Crawling', '政策文件爬取', language),
      getTranslation('Enterprise Internal Systems', '企业内部系统', language),
      getTranslation('Database/Knowledge Base', '数据库/知识库', language),
      getTranslation('Social Media API', '社交媒体 API', language)
    ],
  },
  {
    title: getTranslation('Core Engine — Intelligence Engine Layer', 'Core Engine — 智能引擎层', language),
    color: 'border-primary/30 bg-primary/5',
    badgeColor: 'text-primary bg-primary/10',
    items: [
      getTranslation('Data Cleaning & Deduplication', '数据清洗 & 去重', language),
      getTranslation('NLP Entity Recognition', 'NLP 实体识别', language),
      getTranslation('Event Clustering Analysis', '事件聚类分析', language),
      getTranslation('Knowledge Graph Construction', '知识图谱构建', language),
      getTranslation('Multi-model Inference Routing', '多模型推理路由', language)
    ],
  },
  {
    title: getTranslation('Action Layer — Action Output', 'Action Layer — 行动输出层', language),
    color: 'border-green-500/30 bg-green-500/5',
    badgeColor: 'text-green-400 bg-green-500/10',
    items: [
      getTranslation('Structured Reports', '结构化报告', language),
      getTranslation('Real-time Alert Push', '实时预警推送', language),
      getTranslation('Workflow Trigger', '工作流触发', language),
      getTranslation('API / Webhook', 'API / Webhook', language),
      getTranslation('IM Notification Integration', 'IM 通知集成', language)
    ],
  },
]

export function ArchitectureDiagram() {
  const { language } = useLanguage()
  const layers = getLayers(language as 'en' | 'zh')

  return (
    <Section>
      <SectionHeader
        badge={getTranslation('System Architecture', '系统架构', language as 'en' | 'zh')}
        title={getTranslation('Three-Layer Architecture Overview', '三层架构全景图', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'Modular design, each layer is independently scalable',
          '模块化设计，每一层独立可扩展',
          language as 'en' | 'zh'
        )}
      />

      <div className="space-y-4">
        {layers.map((layer, i) => (
          <motion.div
            key={layer.title}
            variants={fadeInUp}
            className={`rounded-xl border p-6 ${layer.color}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${layer.badgeColor}`}>
                L{i + 1}
              </div>
              <h3 className="font-semibold text-lg">{layer.title}</h3>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {layer.items.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-border/50 bg-background/50 px-3 py-1.5 text-sm text-text-secondary"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        ))}

        {/* Connecting arrows */}
        <div className="flex justify-center gap-4 py-2">
          <div className="text-text-secondary text-sm">
            {getTranslation('Data flow: L1 → L2 → L3', '数据流向：L1 → L2 → L3', language as 'en' | 'zh')}
          </div>
        </div>
      </div>
    </Section>
  )
}
