'use client'

import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { TeamSection } from '@/components/about/team-card'
import { Roadmap } from '@/components/about/roadmap'
import { CTASection } from '@/components/home/cta-section'

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="px-4 pt-24 pb-12 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl text-center">
          <motion.div variants={fadeInUp}>
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              About Us
            </span>
          </motion.div>
          <motion.h1 variants={fadeInUp} className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl">
            让 AI 成为组织最忠诚的
            <span className="text-primary"> 增长引擎</span>
          </motion.h1>
          <motion.p variants={fadeInUp} className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
            PulseMind 由一群相信 AI 应该可控、可审计、真正有用的技术人创立。
            我们致力于让每一个企业都能安全地拥抱 AI 智能体技术。
          </motion.p>
        </div>
      </motion.section>

      <TeamSection />
      <Roadmap />

      {/* Partner section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
        className="px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl text-center">
          <motion.div variants={fadeInUp}>
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              生态合作
            </span>
          </motion.div>
          <motion.h2 variants={fadeInUp} className="mt-4 text-3xl font-bold">
            OpenClaw 开源生态
          </motion.h2>
          <motion.p variants={fadeInUp} className="mt-4 text-text-secondary text-lg">
            PulseMind 建立在 OpenClaw 开源框架之上，贡献并受益于活跃的开发者社区。
          </motion.p>
          <motion.div variants={fadeInUp} className="mt-8 rounded-xl border border-border bg-surface p-8">
            <div className="grid grid-cols-3 gap-8 text-center">
              {[
                { value: '500+', label: '开源贡献者' },
                { value: '10K+', label: 'GitHub Stars' },
                { value: '50+', label: '集成插件' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-3xl font-bold text-primary">{stat.value}</div>
                  <div className="mt-1 text-sm text-text-secondary">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.section>

      <CTASection />
    </>
  )
}
