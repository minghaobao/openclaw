'use client'

import { motion } from 'framer-motion'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'

const layers = [
  {
    title: 'Source Layer — 数据源层',
    color: 'border-accent-blue/30 bg-accent-blue/5',
    badgeColor: 'text-accent-blue bg-accent-blue/10',
    items: ['RSS/新闻 API', '政策文件爬取', '企业内部系统', '数据库/知识库', '社交媒体 API'],
  },
  {
    title: 'Core Engine — 智能引擎层',
    color: 'border-primary/30 bg-primary/5',
    badgeColor: 'text-primary bg-primary/10',
    items: ['数据清洗 & 去重', 'NLP 实体识别', '事件聚类分析', '知识图谱构建', '多模型推理路由'],
  },
  {
    title: 'Action Layer — 行动输出层',
    color: 'border-green-500/30 bg-green-500/5',
    badgeColor: 'text-green-400 bg-green-500/10',
    items: ['结构化报告', '实时预警推送', '工作流触发', 'API / Webhook', 'IM 通知集成'],
  },
]

export function ArchitectureDiagram() {
  return (
    <Section>
      <SectionHeader
        badge="系统架构"
        title="三层架构全景图"
        subtitle="模块化设计，每一层独立可扩展"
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
          <div className="text-text-secondary text-sm">数据流向：L1 → L2 → L3</div>
        </div>
      </div>
    </Section>
  )
}
