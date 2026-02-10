'use client'

import { motion } from 'framer-motion'
import { ShieldCheck, Eye, Lock, Server } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { Card } from '@/components/ui/card'
import { fadeInUp } from '@/lib/animations'

const securityFeatures = [
  {
    icon: Server,
    title: '私有化部署',
    description: '支持 Docker/K8s 私有化部署，数据完全不出企业边界',
  },
  {
    icon: Eye,
    title: '幻觉防护',
    description: '多层事实校验 + RAG 验证，有效降低 AI 幻觉风险',
  },
  {
    icon: Lock,
    title: '数据加密',
    description: '传输加密 + 存储加密 + 密钥管理，全链路数据安全',
  },
  {
    icon: ShieldCheck,
    title: '合规审计',
    description: '完整操作日志 + 审计链路，满足企业合规要求',
  },
]

export function SecurityStack() {
  return (
    <Section id="security">
      <SectionHeader
        badge="安全治理"
        title="企业级安全保障"
        subtitle="从部署到运行，全方位安全治理体系"
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {securityFeatures.map((feature) => (
          <Card key={feature.title}>
            <motion.div variants={fadeInUp} className="flex gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{feature.title}</h3>
                <p className="mt-2 text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          </Card>
        ))}
      </div>
    </Section>
  )
}
