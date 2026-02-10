'use client'

import { motion } from 'framer-motion'
import { Monitor, Server, Cloud } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'

const tiers = [
  {
    icon: Monitor,
    title: '单机部署',
    subtitle: 'Single Node',
    desc: '适合 POC 验证和小型团队快速试用',
    specs: ['1 台服务器', '4 核 / 8GB RAM', 'Docker Compose', '30 分钟部署'],
    badge: '快速上手',
    badgeColor: 'text-green-400 bg-green-400/10',
  },
  {
    icon: Server,
    title: '小集群部署',
    subtitle: 'Small Cluster',
    desc: '适合中型企业生产环境，支持高可用',
    specs: ['3~5 台服务器', '16 核 / 32GB RAM', 'K8s / Docker Swarm', '支持故障转移'],
    badge: '推荐方案',
    badgeColor: 'text-primary bg-primary/10',
  },
  {
    icon: Cloud,
    title: '高可用部署',
    subtitle: 'High Availability',
    desc: '适合大型企业，99.99% SLA，自动扩缩容',
    specs: ['10+ 台服务器', '自动弹性扩容', 'K8s + Istio', '多活容灾'],
    badge: '企业级',
    badgeColor: 'text-accent-blue bg-accent-blue/10',
  },
]

export function DeploymentTiers() {
  return (
    <Section>
      <SectionHeader
        badge="部署方案"
        title="渐进式部署路径"
        subtitle="从 POC 到生产，按需选择最适合的部署规模"
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {tiers.map((tier) => (
          <motion.div
            key={tier.title}
            variants={fadeInUp}
            className="relative rounded-xl border border-border bg-surface p-8 transition-all hover:border-primary/30 hover:-translate-y-1"
          >
            {/* Badge */}
            <div className={`mb-4 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${tier.badgeColor}`}>
              {tier.badge}
            </div>

            {/* Icon + title */}
            <div className="flex items-center gap-3 mb-4">
              <tier.icon className="h-6 w-6 text-text-secondary" />
              <div>
                <h3 className="font-bold text-lg">{tier.title}</h3>
                <p className="text-xs text-text-secondary font-mono">{tier.subtitle}</p>
              </div>
            </div>

            <p className="text-sm text-text-secondary mb-6">{tier.desc}</p>

            {/* Specs */}
            <ul className="space-y-2">
              {tier.specs.map((spec) => (
                <li key={spec} className="flex items-center gap-2 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary/40 shrink-0" />
                  <span className="text-text-secondary">{spec}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
