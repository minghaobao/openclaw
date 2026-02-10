import enMessages from '../../messages/en.json'
import zhMessages from '../../messages/zh.json'

export type Language = 'en' | 'zh'

export const messages = {
  en: enMessages,
  zh: zhMessages,
}

export function t(key: string, lang: Language = 'en'): string {
  const keys = key.split('.')
  let value: any = messages[lang]

  for (const k of keys) {
    value = value?.[k]
  }

  return typeof value === 'string' ? value : key
}

// Hero section translations
export const heroTexts = {
  badge: { en: 'AI-Powered Enterprise Platform', zh: 'AI驱动的企业平台' },
  title: { en: 'Enterprise Agent Gateway', zh: '企业 Agent 网关' },
  subtitle: { en: 'Build secure, controllable AI agent infrastructure for your enterprise', zh: '为企业构建安全、可控的 AI 智能体基础设施' },
  cta1: { en: 'Book Demo', zh: '预约演示' },
  cta2: { en: 'Learn More', zh: '了解更多' },
  stats: {
    scenarios: { en: 'Use Cases', zh: '场景模板' },
    setup: { en: 'Setup Time', zh: '快速配置' },
    availability: { en: 'Availability', zh: '服务可用性' },
  },
}

// Pain comparison
export const painTexts = {
  badge: { en: 'Why Choose PulseMind', zh: '为什么选择 PulseMind' },
  title: { en: 'From Passive Noise to Active Asset', zh: '从被动噪点到主动资产化' },
  subtitle: { en: 'Transform information from cost center to profit center', zh: '让信息从成本中心变成利润中心' },
  before: { en: 'Before', zh: 'Before' },
  after: { en: 'After', zh: 'After' },
  beforeItems: [
    { en: 'Information scattered across channels, manual collection takes 3 hours daily', zh: '信息碎片化，手动搜集耗时' },
    { en: 'Analysis relies on experience, limited coverage', zh: '分析靠经验，覆盖面有限' },
    { en: 'Reports lag behind events, cannot respond in real-time', zh: '报告滞后，无法实时响应' },
    { en: 'Knowledge silos, impossible to reuse expertise', zh: '知识孤岛，无法有效复用' },
  ],
  afterItems: [
    { en: 'AI scans the entire web, auto-aggregates insights', zh: 'AI 全网扫描，自动聚合' },
    { en: 'Multi-model analysis, structured output', zh: '多模型分析，结构化输出' },
    { en: 'Real-time monitoring, tiered alerts pushed instantly', zh: '实时监控，分级推送预警' },
    { en: 'Private knowledge base, intelligent RAG Q&A', zh: '私有知识库，智能 RAG 问答' },
  ],
  tradition: { en: 'Traditional Mode', zh: '传统模式' },
  pulsemind: { en: 'PulseMind Mode', zh: 'PulseMind 模式' },
}

// Value props
export const valuePropsTexts = {
  badge: { en: 'Core Strengths', zh: '核心优势' },
  title: { en: 'Three Value Propositions', zh: '三大价值主张' },
  subtitle: { en: 'Empower every organization with their own AI agent army', zh: '让每一个企业都能拥有自己的 AI 智能体军团' },
  props: [
    {
      title: { en: 'Zero Code Barrier', zh: '无代码门槛' },
      description: { en: 'Visual wizard configuration enables business teams to create AI Agents in 3 minutes without writing a single line of code', zh: '可视化向导配置，业务人员 3 分钟即可创建 AI Agent，无需编写一行代码' },
      highlight: { en: '3 min setup', zh: '3 分钟上手' },
    },
    {
      title: { en: 'Lightning Fast Setup', zh: '极速配置' },
      description: { en: '8 built-in scenario templates and SKILL.md template engine enable rapid Agent behavior definition, plug-and-play', zh: '预置 8 大场景模板，SKILL.md 模板引擎快速定义 Agent 行为，开箱即用' },
      highlight: { en: '8 Templates', zh: '8 大模板' },
    },
    {
      title: { en: 'Results Oriented', zh: '结果导向' },
      description: { en: 'Not just data aggregation, but actionable insights. End-to-end value delivery from data to insights to decisions', zh: '不只是信息聚合，更是行动建议。从数据到洞察到决策，闭环交付价值' },
      highlight: { en: 'Closed-loop', zh: '闭环交付' },
    },
  ],
}

// Architecture
export const architectureTexts = {
  badge: { en: 'Product Architecture', zh: '产品架构' },
  title: { en: 'Three-Layer Intelligence Architecture', zh: '三层智能架构' },
  subtitle: { en: 'Source → Engine → Action, complete closed-loop from data to decision', zh: 'Source → Engine → Action，从数据到决策的完整闭环' },
}

// Use cases
export const useCasesTexts = {
  badge: { en: 'Use Cases', zh: '场景案例' },
  title: { en: '8 Smart Scenarios', zh: '8 大智能场景' },
  subtitle: { en: 'Covering enterprise market intelligence, risk management, sales enablement and other core business scenarios', zh: '覆盖企业市场洞察、风险管理、销售赋能等核心业务场景' },
  painLabel: { en: 'Pain Point', zh: '痛点' },
  actionLabel: { en: 'AI Action', zh: 'AI 动作' },
  valueLabel: { en: 'Value', zh: '价值产出' },
}

// Industries
export const industriesTexts = {
  badge: { en: 'Industry Coverage', zh: '行业覆盖' },
  title: { en: 'Deep Adaptation Across Industries', zh: '多行业深度适配' },
  subtitle: { en: 'From traditional manufacturing to financial investment research', zh: '从传统制造到金融投研，PulseMind 适配各行业场景需求' },
}

// CTA
export const ctaTexts = {
  title: { en: 'Ready to turn AI into your', zh: '准备好让 AI 成为您的' },
  highlight: { en: 'growth engine?', zh: '增长引擎了吗?' },
  subtitle: { en: 'Book a 1-on-1 demo to see how PulseMind can empower your team', zh: '预约一对一演示，了解 PulseMind 如何为您的团队赋能' },
  cta1: { en: 'Book Demo', zh: '预约演示' },
  cta2: { en: 'Download White Paper', zh: '下载技术白皮书' },
}

// Product page
export const productTexts = {
  badge: { en: 'Product', zh: 'Product' },
  title: { en: 'PulseMind Gateway', zh: 'PulseMind Gateway' },
  subtitle: { en: 'Unified control plane for enterprise AI agents. One platform to manage all Agents\' lifecycle, permissions, security and audit', zh: '企业 AI 智能体的统一控制平面。一个平台管理所有 Agent 的生命周期、权限、安全与审计' },
}

// About page
export const aboutTexts = {
  badge: { en: 'About Us', zh: 'About Us' },
  heroTitle: { en: 'Let AI become your organization\'s most loyal', zh: '让 AI 成为组织最忠诚的' },
  highlight: { en: 'growth engine', zh: '增长引擎' },
  subtitle: { en: 'Founded by engineers who believe AI should be controllable, auditable, and truly useful. We\'re committed to enabling every organization to safely embrace AI agent technology', zh: 'PulseMind 由一群相信 AI 应该可控、可审计、真正有用的技术人创立。我们致力于让每一个企业都能安全地拥抱 AI 智能体技术' },
}

// Contact page
export const contactTexts = {
  badge: { en: 'Contact', zh: 'Contact' },
  title: { en: 'Book a Demo', zh: '预约演示' },
  subtitle: { en: 'Leave your contact information and we\'ll reach out within 1 business day to schedule a 1-on-1 product demo', zh: '留下您的联系信息，我们将在 1 个工作日内与您联系，安排一对一产品演示' },
}

// Use cases page
export const useCasesPageTexts = {
  badge: { en: 'Use Cases', zh: 'Use Cases' },
  title: { en: '8 Smart Scenarios', zh: '8 大智能场景' },
  subtitle: { en: 'From market intelligence to investment research, covering enterprise core business scenarios with AI agent solutions', zh: '从市场情报到投研分析，覆盖企业核心业务场景的 AI 智能体解决方案' },
}

// Technology page
export const technologyPageTexts = {
  badge: { en: 'Technology', zh: 'Technology' },
  title: { en: 'Technology Architecture', zh: '技术架构方案' },
  subtitle: { en: 'From architecture design to deployment operations, full-stack technical solution supporting enterprise-grade AI Agent platform', zh: '从架构设计到部署运维，全栈技术方案支撑企业级 AI Agent 平台' },
}
