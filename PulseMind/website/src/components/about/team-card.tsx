'use client'

import { motion } from 'framer-motion'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { teamMembers } from '@/lib/constants'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

export function TeamSection() {
  const { language } = useLanguage()

  return (
    <Section>
      <SectionHeader
        badge={getTranslation('Core Team', '核心团队', language as 'en' | 'zh')}
        title={getTranslation('The People Behind PulseMind', '打造 PulseMind 的人', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'Senior engineers and product experts from top enterprises',
          '来自顶级企业的资深工程师与产品专家',
          language as 'en' | 'zh'
        )}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {teamMembers.map((member) => (
          <motion.div
            key={member.name}
            variants={fadeInUp}
            className="group rounded-xl border border-border bg-surface p-6 text-center transition-all hover:border-primary/30 hover:-translate-y-1"
          >
            {/* Avatar placeholder */}
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-border bg-background text-xl font-bold text-primary">
              {member.name.charAt(0)}
            </div>
            <h3 className="font-semibold text-lg">{member.name}</h3>
            <p className="mt-1 text-sm text-primary">
              {language === 'zh' ? member.role.zh : member.role.en}
            </p>
            <p className="mt-3 text-sm text-text-secondary leading-relaxed">
              {language === 'zh' ? member.bio.zh : member.bio.en}
            </p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
