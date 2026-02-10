'use client'

import { motion } from 'framer-motion'
import { Shield, Activity, FileCode } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'

const innovations = [
  {
    icon: Shield,
    number: 'I',
    title: 'Gateway 统一控制平面',
    description: '企业级入口，统一管理所有 AI Agent 的权限、流量和审计。',
    features: [
      { label: '入口权限', desc: '基于角色的细粒度访问控制' },
      { label: '全链路审计', desc: '每一次 Agent 调用全程可追溯' },
      { label: '多模型适配', desc: '一个接口对接 DeepSeek/GPT/Claude 等' },
    ],
  },
  {
    icon: Activity,
    number: 'II',
    title: '主动唤醒心跳机制',
    description: 'Agent 不再被动等待，而是按设定节奏主动扫描、分析、上报。',
    features: [
      { label: 'Wake', desc: '定时/事件触发唤醒 Agent' },
      { label: 'Scan', desc: '多源数据扫描与异常检测' },
      { label: 'Report', desc: '结构化报告自动推送' },
    ],
  },
  {
    icon: FileCode,
    number: 'III',
    title: '受控模板与向导配置',
    description: '无代码创建 Agent，SKILL.md 模板引擎 + 容器沙箱执行。',
    features: [
      { label: 'SKILL.md', desc: '声明式 Agent 能力定义模板' },
      { label: '容器沙箱', desc: 'Docker/K8s 安全隔离执行环境' },
      { label: '3分钟配置', desc: '向导式界面零代码创建 Agent' },
    ],
  },
]

export function TechInnovation() {
  return (
    <Section>
      <SectionHeader
        badge="技术创新"
        title="三大核心技术创新"
        subtitle="构建企业级 AI Agent 基础设施的三大支柱"
      />

      <div className="space-y-12">
        {innovations.map((item, index) => (
          <motion.div
            key={item.number}
            variants={fadeInUp}
            className={`flex flex-col gap-8 lg:flex-row lg:items-center ${
              index % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}
          >
            {/* Text */}
            <div className="flex-1">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <span className="text-sm font-mono text-primary">{item.number}</span>
              </div>
              <h3 className="text-2xl font-bold">{item.title}</h3>
              <p className="mt-3 text-text-secondary leading-relaxed">{item.description}</p>
            </div>

            {/* Feature cards */}
            <div className="flex-1 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {item.features.map((feature) => (
                <div
                  key={feature.label}
                  className="rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/30"
                >
                  <div className="text-sm font-semibold text-primary">{feature.label}</div>
                  <p className="mt-2 text-sm text-text-secondary">{feature.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
