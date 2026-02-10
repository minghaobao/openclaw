'use client'

import { motion } from 'framer-motion'
import { Server, Lock, BarChart3, Layers } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'

const features = [
  { icon: Server, label: '统一入口', desc: '所有 Agent 通过 Gateway 统一调度' },
  { icon: Lock, label: '权限管控', desc: 'RBAC + API Key + IP 白名单' },
  { icon: BarChart3, label: '用量监控', desc: '实时 Token 消耗、调用频率仪表盘' },
  { icon: Layers, label: '多模型路由', desc: '智能路由到最优模型' },
]

export function GatewayVisual() {
  return (
    <Section>
      <SectionHeader
        badge="PulseMind Gateway"
        title="企业 AI 的统一控制中心"
        subtitle="一个 Gateway 管理所有 Agent，安全、可控、可审计"
      />

      {/* Gateway diagram */}
      <motion.div
        variants={fadeInUp}
        className="relative rounded-2xl border border-border bg-surface p-8 lg:p-12"
      >
        {/* Center gateway box */}
        <div className="mx-auto max-w-md text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-primary/40 bg-primary/5 px-8 py-4">
            <div className="h-3 w-3 rounded-full bg-primary animate-pulse" />
            <span className="text-lg font-bold text-primary">PulseMind Gateway</span>
          </div>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <motion.div
              key={feature.label}
              variants={fadeInUp}
              className="group text-center"
            >
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-surface border border-border transition-all group-hover:border-primary/30 group-hover:bg-primary/5">
                <feature.icon className="h-6 w-6 text-text-secondary transition-colors group-hover:text-primary" />
              </div>
              <h4 className="font-semibold">{feature.label}</h4>
              <p className="mt-1 text-sm text-text-secondary">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}
