'use client'

import { motion } from 'framer-motion'
import { ShieldCheck, Eye, Lock, Server } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { Card } from '@/components/ui/card'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getSecurityFeatures = (language: 'en' | 'zh') => [
  {
    icon: Server,
    title: getTranslation('Private Deployment', '私有化部署', language),
    description: getTranslation(
      'Support Docker/K8s private deployment, data stays completely within enterprise boundaries',
      '支持 Docker/K8s 私有化部署，数据完全不出企业边界',
      language
    ),
  },
  {
    icon: Eye,
    title: getTranslation('Hallucination Prevention', '幻觉防护', language),
    description: getTranslation(
      'Multi-layer fact verification + RAG validation, effectively reduces AI hallucination risk',
      '多层事实校验 + RAG 验证，有效降低 AI 幻觉风险',
      language
    ),
  },
  {
    icon: Lock,
    title: getTranslation('Data Encryption', '数据加密', language),
    description: getTranslation(
      'Transport encryption + storage encryption + key management, full-chain data security',
      '传输加密 + 存储加密 + 密钥管理，全链路数据安全',
      language
    ),
  },
  {
    icon: ShieldCheck,
    title: getTranslation('Compliance Audit', '合规审计', language),
    description: getTranslation(
      'Complete operation logs + audit trails, satisfies enterprise compliance requirements',
      '完整操作日志 + 审计链路，满足企业合规要求',
      language
    ),
  },
]

export function SecurityStack() {
  const { language } = useLanguage()
  const securityFeatures = getSecurityFeatures(language as 'en' | 'zh')

  return (
    <Section id="security">
      <SectionHeader
        badge={getTranslation('Security Governance', '安全治理', language as 'en' | 'zh')}
        title={getTranslation('Enterprise-grade Security Assurance', '企业级安全保障', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'Comprehensive security governance from deployment to operation',
          '从部署到运行，全方位安全治理体系',
          language as 'en' | 'zh'
        )}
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
