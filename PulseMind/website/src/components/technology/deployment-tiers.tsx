'use client'

import { motion } from 'framer-motion'
import { Monitor, Server, Cloud } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getTiers = (language: 'en' | 'zh') => [
  {
    icon: Monitor,
    title: getTranslation('Single Node Deployment', '单机部署', language),
    subtitle: getTranslation('Single Node', '单机', language),
    desc: getTranslation('Suitable for POC validation and quick trials by small teams', '适合 POC 验证和小型团队快速试用', language),
    specs: [
      getTranslation('1 Server', '1 台服务器', language),
      getTranslation('4 Cores / 8GB RAM', '4 核 / 8GB RAM', language),
      getTranslation('Docker Compose', 'Docker Compose', language),
      getTranslation('30 min deployment', '30 分钟部署', language)
    ],
    badge: getTranslation('Quick Start', '快速上手', language),
    badgeColor: 'text-green-400 bg-green-400/10',
  },
  {
    icon: Server,
    title: getTranslation('Small Cluster Deployment', '小集群部署', language),
    subtitle: getTranslation('Small Cluster', '小集群', language),
    desc: getTranslation('Suitable for medium enterprises production environment with high availability support', '适合中型企业生产环境，支持高可用', language),
    specs: [
      getTranslation('3~5 Servers', '3~5 台服务器', language),
      getTranslation('16 Cores / 32GB RAM', '16 核 / 32GB RAM', language),
      getTranslation('K8s / Docker Swarm', 'K8s / Docker Swarm', language),
      getTranslation('Failover support', '支持故障转移', language)
    ],
    badge: getTranslation('Recommended', '推荐方案', language),
    badgeColor: 'text-primary bg-primary/10',
  },
  {
    icon: Cloud,
    title: getTranslation('High Availability Deployment', '高可用部署', language),
    subtitle: getTranslation('High Availability', '高可用', language),
    desc: getTranslation('Suitable for large enterprises with 99.99% SLA and auto scaling', '适合大型企业，99.99% SLA，自动扩缩容', language),
    specs: [
      getTranslation('10+ Servers', '10+ 台服务器', language),
      getTranslation('Auto elastic scaling', '自动弹性扩容', language),
      getTranslation('K8s + Istio', 'K8s + Istio', language),
      getTranslation('Multi-active disaster recovery', '多活容灾', language)
    ],
    badge: getTranslation('Enterprise', '企业级', language),
    badgeColor: 'text-accent-blue bg-accent-blue/10',
  },
]

export function DeploymentTiers() {
  const { language } = useLanguage()
  const tiers = getTiers(language as 'en' | 'zh')

  return (
    <Section>
      <SectionHeader
        badge={getTranslation('Deployment Options', '部署方案', language as 'en' | 'zh')}
        title={getTranslation('Progressive Deployment Path', '渐进式部署路径', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'From POC to production, choose the deployment scale that fits best',
          '从 POC 到生产，按需选择最适合的部署规模',
          language as 'en' | 'zh'
        )}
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
