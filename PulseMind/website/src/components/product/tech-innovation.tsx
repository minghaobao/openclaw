'use client'

import { motion } from 'framer-motion'
import { Shield, Activity, FileCode } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getInnovations = (language: 'en' | 'zh') => [
  {
    icon: Shield,
    number: 'I',
    title: getTranslation('Gateway Unified Control Plane', 'Gateway 统一控制平面', language),
    description: getTranslation(
      'Enterprise-grade entry point to unify permissions, traffic, and auditing for all AI Agents',
      '企业级入口，统一管理所有 AI Agent 的权限、流量和审计。',
      language
    ),
    features: [
      { 
        label: getTranslation('Entry Permissions', '入口权限', language), 
        desc: getTranslation('Role-based fine-grained access control', '基于角色的细粒度访问控制', language) 
      },
      { 
        label: getTranslation('End-to-end Audit', '全链路审计', language), 
        desc: getTranslation('Every Agent call is fully traceable', '每一次 Agent 调用全程可追溯', language) 
      },
      { 
        label: getTranslation('Multi-model Adaptation', '多模型适配', language), 
        desc: getTranslation('One interface for DeepSeek/GPT/Claude etc.', '一个接口对接 DeepSeek/GPT/Claude 等', language) 
      },
    ],
  },
  {
    icon: Activity,
    number: 'II',
    title: getTranslation('Active Wakeup Heartbeat Mechanism', '主动唤醒心跳机制', language),
    description: getTranslation(
      'Agents no longer wait passively; they actively scan, analyze, and report at a set rhythm',
      'Agent 不再被动等待，而是按设定节奏主动扫描、分析、上报。',
      language
    ),
    features: [
      {
        label: getTranslation('Wake', '唤醒', language),
        desc: getTranslation('Scheduled/event-triggered Agent activation', '定时/事件触发唤醒 Agent', language)
      },
      {
        label: getTranslation('Scan', '扫描', language),
        desc: getTranslation('Multi-source data scanning and anomaly detection', '多源数据扫描与异常检测', language)
      },
      {
        label: getTranslation('Report', '上报', language),
        desc: getTranslation('Structured reports auto-pushed', '结构化报告自动推送', language)
      },
    ],
  },
  {
    icon: FileCode,
    number: 'III',
    title: getTranslation('Controlled Templates & Wizard Configuration', '受控模板与向导配置', language),
    description: getTranslation(
      'Create Agents without code using SKILL.md template engine and containerized sandbox execution',
      '无代码创建 Agent，SKILL.md 模板引擎 + 容器沙箱执行。',
      language
    ),
    features: [
      {
        label: getTranslation('SKILL.md', 'SKILL.md', language),
        desc: getTranslation('Declarative Agent capability definition template', '声明式 Agent 能力定义模板', language)
      },
      { 
        label: getTranslation('Container Sandbox', '容器沙箱', language), 
        desc: getTranslation('Docker/K8s secure isolated execution environment', 'Docker/K8s 安全隔离执行环境', language) 
      },
      { 
        label: getTranslation('3-min Setup', '3分钟配置', language), 
        desc: getTranslation('Wizard-based zero-code Agent creation', '向导式界面零代码创建 Agent', language) 
      },
    ],
  },
]

export function TechInnovation() {
  const { language } = useLanguage()
  const innovations = getInnovations(language as 'en' | 'zh')

  return (
    <Section>
      <SectionHeader
        badge={getTranslation('Technical Innovation', '技术创新', language as 'en' | 'zh')}
        title={getTranslation('Three Core Technical Innovations', '三大核心技术创新', language as 'en' | 'zh')}
        subtitle={getTranslation(
          'Three pillars for building enterprise-grade AI Agent infrastructure',
          '构建企业级 AI Agent 基础设施的三大支柱',
          language as 'en' | 'zh'
        )}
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
