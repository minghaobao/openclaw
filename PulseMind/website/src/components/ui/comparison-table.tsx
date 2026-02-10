'use client'

import { motion } from 'framer-motion'
import { Check, X, Minus } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'

interface ComparisonRow {
  feature: string
  pulsemind: 'yes' | 'no' | 'partial'
  others: 'yes' | 'no' | 'partial'
}

const rows: ComparisonRow[] = [
  { feature: '无代码 Agent 配置', pulsemind: 'yes', others: 'partial' },
  { feature: '主动唤醒心跳机制', pulsemind: 'yes', others: 'no' },
  { feature: '全链路审计追溯', pulsemind: 'yes', others: 'partial' },
  { feature: '私有化部署', pulsemind: 'yes', others: 'partial' },
  { feature: '多模型自由切换', pulsemind: 'yes', others: 'no' },
  { feature: '行业场景模板', pulsemind: 'yes', others: 'partial' },
  { feature: '幻觉防护机制', pulsemind: 'yes', others: 'no' },
  { feature: '企业级安全认证', pulsemind: 'yes', others: 'partial' },
]

function StatusIcon({ status }: { status: 'yes' | 'no' | 'partial' }) {
  if (status === 'yes') return <Check className="h-5 w-5 text-primary" />
  if (status === 'no') return <X className="h-5 w-5 text-red-400" />
  return <Minus className="h-5 w-5 text-yellow-400" />
}

export function ComparisonTable() {
  return (
    <Section>
      <SectionHeader
        badge="对比分析"
        title="为什么选择 PulseMind"
        subtitle="与传统 AI 平台的全方位对比"
      />

      <motion.div
        variants={fadeInUp}
        className="overflow-x-auto rounded-xl border border-border"
      >
        <table className="w-full min-w-[500px]">
          <thead>
            <tr className="border-b border-border bg-surface">
              <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">
                功能对比
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-primary">
                PulseMind
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-text-secondary">
                传统平台
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.feature}
                className={`border-b border-border/50 ${
                  i % 2 === 0 ? 'bg-background' : 'bg-surface/30'
                }`}
              >
                <td className="px-6 py-4 text-sm">{row.feature}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <StatusIcon status={row.pulsemind} />
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <StatusIcon status={row.others} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </Section>
  )
}
