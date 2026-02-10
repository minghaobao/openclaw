'use client'

import { motion } from 'framer-motion'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { teamMembers } from '@/lib/constants'

export function TeamSection() {
  return (
    <Section>
      <SectionHeader
        badge="核心团队"
        title="打造 PulseMind 的人"
        subtitle="来自顶级企业的资深工程师与产品专家"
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
            <p className="mt-1 text-sm text-primary">{member.role}</p>
            <p className="mt-3 text-sm text-text-secondary leading-relaxed">{member.bio}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
