export const brand = {
  name: 'PulseMind',
  logo: '(~) PulseMind',
  tagline: 'Enterprise Agent Gateway',
  subtitle: '为企业构建安全、可控的 AI 智能体基础设施',
} as const

export const colors = {
  primary: '#FF6B00',
  primaryHover: '#FF8533',
  background: '#0A0A0F',
  surface: '#141419',
  surfaceHover: '#1A1A22',
  border: '#2A2A35',
  borderHover: '#3A3A48',
  textPrimary: '#FFFFFF',
  textSecondary: '#9CA3AF',
  accentBlue: '#3B82F6',
} as const

export const navLinks = [
  { label: '首页', href: '/' },
  { label: '产品', href: '/product' },
  { label: '场景案例', href: '/use-cases' },
  { label: '技术方案', href: '/technology' },
  { label: '关于我们', href: '/about' },
  { label: '联系我们', href: '/contact' },
] as const

export const useCases = [
  {
    id: 'competitor-intelligence',
    icon: 'Radar',
    title: '竞品动态日报',
    subtitle: 'Competitor Intelligence',
    pain: '信息分散在数十个渠道，分析师每天花 3 小时手动搜集，仍遗漏关键动态',
    action: 'AI 全网扫描 → 自动聚类 → 生成结构化日报，实时推送到企业微信/钉钉',
    value: '节省 80% 情报搜集时间，遗漏率从 40% 降至 5%',
  },
  {
    id: 'policy-monitoring',
    icon: 'Shield',
    title: '政策与宏观环境监控',
    subtitle: 'Policy Monitoring',
    pain: '政策发布分散在各部委网站，解读滞后，无法及时评估业务影响',
    action: '持续监控政策源 → NLP 解读 → 关联业务影响评估 → 分级预警',
    value: '政策响应时间从 3 天缩短至 2 小时',
  },
  {
    id: 'risk-warning',
    icon: 'AlertTriangle',
    title: '风险预警与分级管理',
    subtitle: 'Risk Warning',
    pain: '风险信号淹没在海量信息中，无法有效分级和快速响应',
    action: '多源信号采集 → AI 分级评估 → 关联分析 → 自动触发响应工作流',
    value: '风险识别准确率提升 60%，平均响应时间缩短 75%',
  },
  {
    id: 'sales-lead',
    icon: 'Target',
    title: '渠道机会与销售线索',
    subtitle: 'Sales Lead Radar',
    pain: '销售线索分散在多个平台，无法统一管理和优先级排序',
    action: '全渠道线索聚合 → AI 评分 → 智能分配 → 跟进提醒',
    value: '线索转化率提升 35%，销售效率提升 50%',
  },
  {
    id: 'executive-decision',
    icon: 'Briefcase',
    title: '老板早报与高管决策',
    subtitle: 'Executive Decision',
    pain: '高管每天需要浏览大量报告，无法快速获得关键决策信息',
    action: '多维数据聚合 → AI 摘要 → 个性化早报 → 决策建议',
    value: '高管每日信息处理时间减少 70%，决策质量显著提升',
  },
  {
    id: 'investment-research',
    icon: 'TrendingUp',
    title: '投研事件驱动分析',
    subtitle: 'Investment Research',
    pain: '市场事件影响判断依赖经验，分析覆盖面有限，反应滞后',
    action: '事件检测 → 历史关联 → 影响量化 → 投资建议生成',
    value: '事件响应速度提升 10 倍，分析覆盖面扩大 5 倍',
  },
  {
    id: 'commodity-supply',
    icon: 'Container',
    title: '大宗商品专题跟踪',
    subtitle: 'Commodity Supply Chain',
    pain: '大宗商品价格波动受多因素影响，供应链信息碎片化',
    action: '供应链全链路监控 → 价格预测模型 → 库存优化建议',
    value: '采购成本降低 8-15%，库存周转率提升 25%',
  },
  {
    id: 'knowledge-base',
    icon: 'Database',
    title: '私有知识库与 RAG',
    subtitle: 'Internal Knowledge Base',
    pain: '企业知识散落在文档、邮件、聊天中，新人上手慢，经验无法复用',
    action: '自动知识抽取 → 向量化存储 → RAG 问答 → 持续学习',
    value: '知识检索效率提升 90%，新人培训周期缩短 60%',
  },
] as const

export const industries = {
  traditional: {
    label: '传统行业',
    description: '制造、零售、物流等传统行业的数字化转型',
    features: ['供应链智能监控', '市场动态追踪', '风险预警系统', '自动化报告'],
  },
  investment: {
    label: '投研交易',
    description: '金融机构、投资公司的智能化研究与交易辅助',
    features: ['事件驱动分析', '量化信号生成', '研报自动撰写', '合规监控'],
  },
  commodity: {
    label: '大宗商品',
    description: '大宗商品贸易、期货市场的全链路智能分析',
    features: ['价格预测模型', '供应链追踪', '库存优化', '套期保值建议'],
  },
} as const

export const teamMembers = [
  {
    name: 'Peter Chen',
    role: { en: 'CEO & Co-founder', zh: 'CEO & 联合创始人' },
    bio: { en: 'Serial entrepreneur with 15 years of enterprise AI implementation experience', zh: '连续创业者，15年企业 AI 落地经验' },
  },
  {
    name: 'Alex Wang',
    role: { en: 'CTO & Co-founder', zh: 'CTO & 联合创始人' },
    bio: { en: 'Former tech director at major tech companies, distributed systems expert', zh: '前大厂技术总监，分布式系统专家' },
  },
  {
    name: 'Lisa Zhang',
    role: { en: 'Head of Product', zh: '产品负责人' },
    bio: { en: 'Senior product manager focused on B2B SaaS', zh: '资深产品经理，专注 B2B SaaS' },
  },
  {
    name: 'David Liu',
    role: { en: 'Head of AI Research', zh: 'AI 研究负责人' },
    bio: { en: 'PhD in NLP with multiple top-tier conference publications', zh: 'NLP 博士，多篇顶会论文' },
  },
] as const

export const roadmapPhases = [
  {
    phase: 'Phase 1',
    title: 'MVP',
    period: '2024 Q4 - 2025 Q1',
    items: ['核心 Agent 引擎', '5 个标准场景模板', '企业微信集成', '基础安全框架'],
    status: 'completed' as const,
  },
  {
    phase: 'Phase 2',
    title: 'Standardization',
    period: '2025 Q2 - 2025 Q3',
    items: ['Gateway 统一控制平面', '多模型适配层', '可视化配置中心', '企业级安全认证'],
    status: 'current' as const,
  },
  {
    phase: 'Phase 3',
    title: 'Agent OS',
    period: '2025 Q4 - 2026',
    items: ['Agent 应用市场', '开发者 SDK', '跨组织协作', 'Agent OS 生态'],
    status: 'upcoming' as const,
  },
] as const
