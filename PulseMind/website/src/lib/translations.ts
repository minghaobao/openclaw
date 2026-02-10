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

// Navigation links
export const navTexts = {
  home: { en: 'Home', zh: '首页' },
  product: { en: 'Product', zh: '产品' },
  useCases: { en: 'Use Cases', zh: '场景案例' },
  technology: { en: 'Technology', zh: '技术方案' },
  about: { en: 'About Us', zh: '关于我们' },
  contact: { en: 'Contact Us', zh: '联系我们' },
  bookDemo: { en: 'Book Demo', zh: '预约演示' },
}

// Use cases data (8 scenarios)
export const useCasesData = [
  {
    id: 'competitor-intelligence',
    titleEn: 'Competitor Intelligence Daily Report',
    titleZh: '竞品动态日报',
    subtitleEn: 'Competitor Intelligence',
    subtitleZh: 'Competitor Intelligence',
    painEn: 'Information scattered across dozens of channels, analysts spend 3 hours daily on manual collection, still missing key moves',
    painZh: '信息分散在数十个渠道，分析师每天花 3 小时手动搜集，仍遗漏关键动态',
    actionEn: 'AI scans entire web → auto-cluster → generate structured daily report, push to WeChat Work/DingTalk in real-time',
    actionZh: 'AI 全网扫描 → 自动聚类 → 生成结构化日报，实时推送到企业微信/钉钉',
    valueEn: 'Save 80% of intelligence collection time, reduce missing rate from 40% to 5%',
    valueZh: '节省 80% 情报搜集时间，遗漏率从 40% 降至 5%',
  },
  {
    id: 'policy-monitoring',
    titleEn: 'Policy & Macro Environment Monitoring',
    titleZh: '政策与宏观环境监控',
    subtitleEn: 'Policy Monitoring',
    subtitleZh: 'Policy Monitoring',
    painEn: 'Policy releases scattered across ministry websites, interpretation lags, unable to timely assess business impact',
    painZh: '政策发布分散在各部委网站，解读滞后，无法及时评估业务影响',
    actionEn: 'Continuous policy monitoring → NLP interpretation → business impact assessment → tiered alerts',
    actionZh: '持续监控政策源 → NLP 解读 → 关联业务影响评估 → 分级预警',
    valueEn: 'Reduce policy response time from 3 days to 2 hours',
    valueZh: '政策响应时间从 3 天缩短至 2 小时',
  },
  {
    id: 'risk-warning',
    titleEn: 'Risk Warning & Tiered Management',
    titleZh: '风险预警与分级管理',
    subtitleEn: 'Risk Warning',
    subtitleZh: 'Risk Warning',
    painEn: 'Risk signals drowned in massive information, unable to effectively grade and respond quickly',
    painZh: '风险信号淹没在海量信息中，无法有效分级和快速响应',
    actionEn: 'Multi-source signal collection → AI grading assessment → correlation analysis → auto-trigger workflow',
    actionZh: '多源信号采集 → AI 分级评估 → 关联分析 → 自动触发响应工作流',
    valueEn: 'Improve risk identification accuracy by 60%, reduce avg response time by 75%',
    valueZh: '风险识别准确率提升 60%，平均响应时间缩短 75%',
  },
  {
    id: 'sales-lead',
    titleEn: 'Channel Opportunity & Sales Leads',
    titleZh: '渠道机会与销售线索',
    subtitleEn: 'Sales Lead Radar',
    subtitleZh: 'Sales Lead Radar',
    painEn: 'Sales leads scattered across multiple platforms, unable to unified management and priority sorting',
    painZh: '销售线索分散在多个平台，无法统一管理和优先级排序',
    actionEn: 'Omni-channel lead aggregation → AI scoring → intelligent assignment → follow-up reminders',
    actionZh: '全渠道线索聚合 → AI 评分 → 智能分配 → 跟进提醒',
    valueEn: 'Improve lead conversion by 35%, boost sales efficiency by 50%',
    valueZh: '线索转化率提升 35%，销售效率提升 50%',
  },
  {
    id: 'executive-decision',
    titleEn: 'Executive Daily Brief & Decision',
    titleZh: '老板早报与高管决策',
    subtitleEn: 'Executive Decision',
    subtitleZh: 'Executive Decision',
    painEn: 'Executives need to browse numerous reports daily, unable to quickly get critical decision info',
    painZh: '高管每天需要浏览大量报告，无法快速获得关键决策信息',
    actionEn: 'Multi-dimensional data aggregation → AI summarization → personalized daily brief → decision suggestions',
    actionZh: '多维数据聚合 → AI 摘要 → 个性化早报 → 决策建议',
    valueEn: 'Reduce daily info processing time by 70%, significantly improve decision quality',
    valueZh: '高管每日信息处理时间减少 70%，决策质量显著提升',
  },
  {
    id: 'investment-research',
    titleEn: 'Event-Driven Investment Analysis',
    titleZh: '投研事件驱动分析',
    subtitleEn: 'Investment Research',
    subtitleZh: 'Investment Research',
    painEn: 'Market event impact relies on experience, limited analysis coverage, lagged response',
    painZh: '市场事件影响判断依赖经验，分析覆盖面有限，反应滞后',
    actionEn: 'Event detection → historical correlation → impact quantification → investment suggestion generation',
    actionZh: '事件检测 → 历史关联 → 影响量化 → 投资建议生成',
    valueEn: 'Improve event response speed 10x, expand analysis coverage 5x',
    valueZh: '事件响应速度提升 10 倍，分析覆盖面扩大 5 倍',
  },
  {
    id: 'commodity-supply',
    titleEn: 'Commodity Supply Chain Tracking',
    titleZh: '大宗商品专题跟踪',
    subtitleEn: 'Commodity Supply Chain',
    subtitleZh: 'Commodity Supply Chain',
    painEn: 'Commodity price fluctuations affected by multiple factors, supply chain info fragmented',
    painZh: '大宗商品价格波动受多因素影响，供应链信息碎片化',
    actionEn: 'Supply chain full-link monitoring → price prediction model → inventory optimization suggestions',
    actionZh: '供应链全链路监控 → 价格预测模型 → 库存优化建议',
    valueEn: 'Reduce procurement cost by 8-15%, improve inventory turnover by 25%',
    valueZh: '采购成本降低 8-15%，库存周转率提升 25%',
  },
  {
    id: 'knowledge-base',
    titleEn: 'Private Knowledge Base & RAG',
    titleZh: '私有知识库与 RAG',
    subtitleEn: 'Internal Knowledge Base',
    subtitleZh: 'Internal Knowledge Base',
    painEn: 'Enterprise knowledge scattered in documents, emails, chats; new hires take long to onboard, expertise hard to reuse',
    painZh: '企业知识散落在文档、邮件、聊天中，新人上手慢，经验无法复用',
    actionEn: 'Auto knowledge extraction → vectorization storage → RAG Q&A → continuous learning',
    actionZh: '自动知识抽取 → 向量化存储 → RAG 问答 → 持续学习',
    valueEn: 'Improve knowledge retrieval efficiency by 90%, shorten new hire training period by 60%',
    valueZh: '知识检索效率提升 90%，新人培训周期缩短 60%',
  },
]

// Industries data
export const industriesData = {
  traditional: {
    labelEn: 'Traditional Industries',
    labelZh: '传统行业',
    descriptionEn: 'Digital transformation of manufacturing, retail, logistics and other traditional industries',
    descriptionZh: '制造、零售、物流等传统行业的数字化转型',
    featuresEn: ['Supply chain smart monitoring', 'Market dynamics tracking', 'Risk warning system', 'Automated reporting'],
    featuresZh: ['供应链智能监控', '市场动态追踪', '风险预警系统', '自动化报告'],
  },
  investment: {
    labelEn: 'Investment Research & Trading',
    labelZh: '投研交易',
    descriptionEn: 'Intelligent research and trading assistance for financial institutions and investment companies',
    descriptionZh: '金融机构、投资公司的智能化研究与交易辅助',
    featuresEn: ['Event-driven analysis', 'Quantitative signal generation', 'Auto research report writing', 'Compliance monitoring'],
    featuresZh: ['事件驱动分析', '量化信号生成', '研报自动撰写', '合规监控'],
  },
  commodity: {
    labelEn: 'Commodity Trading',
    labelZh: '大宗商品',
    descriptionEn: 'Full-chain intelligent analysis for commodity trading and futures market',
    descriptionZh: '大宗商品贸易、期货市场的全链路智能分析',
    featuresEn: ['Price prediction model', 'Supply chain tracking', 'Inventory optimization', 'Hedging suggestions'],
    featuresZh: ['价格预测模型', '供应链追踪', '库存优化', '套期保值建议'],
  },
}

// Team members
export const teamData = [
  {
    nameEn: 'Peter Chen',
    nameZh: 'Peter Chen',
    roleEn: 'CEO & Co-founder',
    roleZh: 'CEO & Co-founder',
    bioEn: 'Serial entrepreneur with 15 years of enterprise AI deployment experience',
    bioZh: '连续创业者，15年企业 AI 落地经验',
  },
  {
    nameEn: 'Alex Wang',
    nameZh: 'Alex Wang',
    roleEn: 'CTO & Co-founder',
    roleZh: 'CTO & Co-founder',
    bioEn: 'Former tech director at major tech company, distributed systems expert',
    bioZh: '前大厂技术总监，分布式系统专家',
  },
  {
    nameEn: 'Lisa Zhang',
    nameZh: 'Lisa Zhang',
    roleEn: 'Head of Product',
    roleZh: 'Head of Product',
    bioEn: 'Senior product manager, specialist in B2B SaaS',
    bioZh: '资深产品经理，专注 B2B SaaS',
  },
  {
    nameEn: 'David Liu',
    nameZh: 'David Liu',
    roleEn: 'Head of AI Research',
    roleZh: 'Head of AI Research',
    bioEn: 'NLP PhD, multiple top-tier conference papers',
    bioZh: 'NLP 博士，多篇顶会论文',
  },
]

// Roadmap phases
export const roadmapData = [
  {
    phaseEn: 'Phase 1',
    phaseZh: 'Phase 1',
    titleEn: 'MVP',
    titleZh: 'MVP',
    periodEn: '2024 Q4 - 2025 Q1',
    periodZh: '2024 Q4 - 2025 Q1',
    itemsEn: ['Core Agent Engine', '5 Standard Scenario Templates', 'WeChat Work Integration', 'Basic Security Framework'],
    itemsZh: ['核心 Agent 引擎', '5 个标准场景模板', '企业微信集成', '基础安全框架'],
    statusEn: 'Completed',
    statusZh: 'Completed',
  },
  {
    phaseEn: 'Phase 2',
    phaseZh: 'Phase 2',
    titleEn: 'Standardization',
    titleZh: 'Standardization',
    periodEn: '2025 Q2 - 2025 Q3',
    periodZh: '2025 Q2 - 2025 Q3',
    itemsEn: ['Gateway Unified Control Plane', 'Multi-Model Adaptation Layer', 'Visual Config Center', 'Enterprise Security Auth'],
    itemsZh: ['Gateway 统一控制平面', '多模型适配层', '可视化配置中心', '企业级安全认证'],
    statusEn: 'In Progress',
    statusZh: 'In Progress',
  },
  {
    phaseEn: 'Phase 3',
    phaseZh: 'Phase 3',
    titleEn: 'Agent OS',
    titleZh: 'Agent OS',
    periodEn: '2025 Q4 - 2026',
    periodZh: '2025 Q4 - 2026',
    itemsEn: ['Agent App Marketplace', 'Developer SDK', 'Cross-Organization Collaboration', 'Agent OS Ecosystem'],
    itemsZh: ['Agent 应用市场', '开发者 SDK', '跨组织协作', 'Agent OS 生态'],
    statusEn: 'Upcoming',
    statusZh: 'Upcoming',
  },
]

// Product tech innovations
export const techInnovationData = [
  {
    titleEn: 'Gateway Unified Control Plane',
    titleZh: 'Gateway 统一控制平面',
    features: [
      { en: 'Unified Entry Point', zh: '统一入口' },
      { en: 'Access Control', zh: '权限管控' },
      { en: 'Usage Monitoring', zh: '用量监控' },
      { en: 'Multi-Model Routing', zh: '多模型路由' },
      { en: 'Lifecycle Management', zh: '生命周期管理' },
      { en: 'Complete Audit Trail', zh: '完整审计链路' },
    ],
  },
  {
    titleEn: 'Proactive Heartbeat Wake Mechanism',
    titleZh: '主动唤醒心跳机制',
    features: [
      { en: 'Event Detection', zh: '事件检测' },
      { en: 'Scheduled Wake-up', zh: '定时唤醒' },
      { en: 'Context Preservation', zh: '上下文保留' },
      { en: 'Real-time Response', zh: '实时响应' },
      { en: 'Intelligent Scheduling', zh: '智能排期' },
      { en: 'Resource Optimization', zh: '资源优化' },
    ],
  },
  {
    titleEn: 'Controlled Templates & Wizard Config',
    titleZh: '受控模板与向导配置',
    features: [
      { en: 'Visual Wizard', zh: '可视化向导' },
      { en: 'SKILL.md Template Engine', zh: 'SKILL.md 模板引擎' },
      { en: 'Sandbox Isolation', zh: '容器沙箱' },
      { en: '3-Min Quick Start', zh: '3 分钟快速启动' },
      { en: '8 Built-in Templates', zh: '8 大内置模板' },
      { en: 'Behavior Definition', zh: '行为定义' },
    ],
  },
]

// Security features
export const securityData = [
  {
    titleEn: 'Private Deployment',
    titleZh: '私有化部署',
    descEn: 'Deploy on your own infrastructure with complete data sovereignty',
    descZh: '在自有基础设施部署，完整的数据主权控制',
  },
  {
    titleEn: 'Hallucination Protection',
    titleZh: '幻觉防护',
    descEn: 'Multi-layer validation prevents AI model hallucinations',
    descZh: '多层验证机制，防止 AI 模型幻觉',
  },
  {
    titleEn: 'Data Encryption',
    titleZh: '数据加密',
    descEn: 'End-to-end encryption for all data in transit and at rest',
    descZh: '传输中和存储中的所有数据加密',
  },
  {
    titleEn: 'Compliance Audit',
    titleZh: '合规审计',
    descEn: 'Complete audit trail and compliance reporting',
    descZh: '完整审计链路和合规报告',
  },
]

// Deployment tiers
export const deploymentTiersData = [
  {
    titleEn: 'Single Machine',
    titleZh: '单机部署',
    tagEn: 'Quick Start',
    tagZh: '快速上手',
    specEn: 'Get started in minutes, perfect for POC and testing',
    specZh: '数分钟快速启动，适合 POC 和测试',
    configEn: ['1 Server', 'Standard Config', 'Single LLM Model'],
    configZh: ['1 台服务器', '标准配置', '单个 LLM 模型'],
  },
  {
    titleEn: 'Small Cluster',
    titleZh: '小集群部署',
    tagEn: 'Recommended',
    tagZh: '推荐方案',
    specEn: 'Production-ready with load balancing and redundancy',
    specZh: '生产级配置，具备负载均衡和冗余',
    configEn: ['3-5 Servers', 'Load Balancer', 'Multi-Model Support'],
    configZh: ['3-5 台服务器', '负载均衡', '多模型支持'],
  },
  {
    titleEn: 'High Availability',
    titleZh: '高可用部署',
    tagEn: 'Enterprise',
    tagZh: '企业级',
    specEn: 'Fully resilient with automatic failover and disaster recovery',
    specZh: '完整容灾能力，自动故障转移和灾难恢复',
    configEn: ['10+ Servers', 'Multi-Region', 'Auto Failover'],
    configZh: ['10+ 台服务器', '多区域部署', '自动故障转移'],
  },
]

// Pipeline flow steps
export const pipelineFlowData = [
  {
    numEn: '01',
    numZh: '01',
    titleEn: 'Event Trigger',
    titleZh: '事件触发',
    descEn: 'Detect and capture data source events',
    descZh: '检测和捕获数据源事件',
  },
  {
    numEn: '02',
    numZh: '02',
    titleEn: 'Data Clustering',
    titleZh: '数据聚类',
    descEn: 'Aggregate and cluster similar information',
    descZh: '聚合和聚类相似信息',
  },
  {
    numEn: '03',
    numZh: '03',
    titleEn: 'Grading Assessment',
    titleZh: '分级评估',
    descEn: 'AI evaluates importance and impact level',
    descZh: 'AI 评估重要程度和影响等级',
  },
  {
    numEn: '04',
    numZh: '04',
    titleEn: 'Impact Analysis',
    titleZh: '影响分析',
    descEn: 'Correlate with business context',
    descZh: '关联业务背景进行分析',
  },
  {
    numEn: '05',
    numZh: '05',
    titleEn: 'Output Delivery',
    titleZh: '输出交付',
    descEn: 'Push structured insights and recommendations',
    descZh: '推送结构化洞察和建议',
  },
]

// Architecture layers detail
export const architectureLayersData = [
  {
    labelEn: 'Source Layer',
    labelZh: 'Source Layer',
    titleEn: 'Data Source Layer',
    titleZh: '数据源层',
    itemsEn: ['News Media', 'Policy Files', 'Industry Reports', 'Social Media', 'Enterprise Data'],
    itemsZh: ['新闻媒体', '政策文件', '行业报告', '社交媒体', '企业内部数据'],
  },
  {
    labelEn: 'Core Engine',
    labelZh: 'Core Engine',
    titleEn: 'Intelligence Engine',
    titleZh: '智能引擎层',
    itemsEn: ['NLP Parsing', 'Event Clustering', 'Impact Analysis', 'Knowledge Graph', 'Multi-Model Reasoning'],
    itemsZh: ['NLP 解析', '事件聚类', '影响分析', '知识图谱', '多模型推理'],
  },
  {
    labelEn: 'Action Layer',
    labelZh: 'Action Layer',
    titleEn: 'Action Output Layer',
    titleZh: '行动输出层',
    itemsEn: ['Structured Reports', 'Real-time Alerts', 'Decision Suggestions', 'Workflow Triggers', 'API Integration'],
    itemsZh: ['结构化报告', '实时预警', '决策建议', '工作流触发', 'API 集成'],
  },
]

// Comparison table features
export const comparisonTableData = {
  titleEn: 'Feature Comparison',
  titleZh: '对比分析',
  subtitleEn: 'Why Choose PulseMind',
  subtitleZh: '为什么选择 PulseMind',
  headerEn: 'Traditional Platform',
  headerZh: '传统平台',
  headerCols: [
    { en: 'Feature', zh: '功能' },
    { en: 'Traditional Platform', zh: '传统平台' },
    { en: 'PulseMind', zh: 'PulseMind' },
  ],
  features: [
    { en: 'No-Code Agent Configuration', zh: '无代码 Agent 配置', traditional: false, pulsemind: true },
    { en: 'Proactive Heartbeat Wake Mechanism', zh: '主动唤醒心跳机制', traditional: false, pulsemind: true },
    { en: 'Complete Full-Chain Audit Trail', zh: '全链路审计追踪', traditional: false, pulsemind: true },
    { en: 'Multi-Model Adaptation', zh: '多模型适配', traditional: true, pulsemind: true },
    { en: 'Real-time Monitoring', zh: '实时监控', traditional: false, pulsemind: true },
    { en: 'Intelligent RAG Q&A', zh: '智能 RAG 问答', traditional: false, pulsemind: true },
    { en: 'Visual Configuration Center', zh: '可视化配置中心', traditional: false, pulsemind: true },
    { en: 'Enterprise Security Certification', zh: '企业级安全认证', traditional: true, pulsemind: true },
  ],
}

// Contact form labels and options
export const contactFormData = {
  titleEn: 'Fill in Demo Request',
  titleZh: '填写预约信息',
  formLabels: [
    { en: 'Name *', zh: '姓名 *' },
    { en: 'Email *', zh: '邮箱 *' },
    { en: 'Company Name', zh: '公司名称' },
    { en: 'Company Size', zh: '公司规模' },
    { en: 'Use Case Interest', zh: '感兴趣的场景' },
    { en: 'Message', zh: '留言' },
    { en: 'Submit', zh: '提交' },
  ],
  companySizes: [
    { en: '1-50 people', zh: '1-50 人' },
    { en: '51-200 people', zh: '51-200 人' },
    { en: '201-500 people', zh: '201-500 人' },
    { en: '500+ people', zh: '500+ 人' },
  ],
  scenarios: [
    { en: 'Market Intelligence', zh: '市场情报' },
    { en: 'Risk Management', zh: '风险管理' },
    { en: 'Sales Enablement', zh: '销售赋能' },
    { en: 'Research & Analysis', zh: '投研分析' },
    { en: 'Supply Chain', zh: '供应链' },
    { en: 'Knowledge Base', zh: '知识库' },
    { en: 'Other', zh: '其他' },
  ],
  successTitle: { en: 'Thank You!', zh: '感谢您！' },
  successMsg: { en: 'We\'ll contact you within 1 business day to schedule a demo.', zh: '我们将在 1 个工作日内与您联系，安排产品演示。' },
}

// Contact page channels
export const contactChannelsData = [
  {
    titleEn: 'Email Contact',
    titleZh: '邮件联系',
    descEn: 'Send us your inquiry anytime',
    descZh: '随时发送您的咨询',
  },
  {
    titleEn: 'WeChat Consultation',
    titleZh: '微信咨询',
    descEn: 'Scan to add business WeChat',
    descZh: '扫码添加商务微信',
  },
]

// About page sections
export const aboutSectionsData = {
  visionEn: 'Let AI become your organization\'s most loyal',
  visionZh: '让 AI 成为组织最忠诚的',
  visionHighEn: 'growth engine',
  visionHighZh: '增长引擎',
  ecosystemEn: 'Ecosystem Partnership',
  ecosystemZh: '生态合作',
  ecosystemDescEn: 'PulseMind is built on the OpenClaw open-source framework, contributing to and benefiting from an active developer community.',
  ecosystemDescZh: 'PulseMind 建立在 OpenClaw 开源框架之上，贡献并受益于活跃的开发者社区。',
}

// Technology page sections
export const technologySectionsData = {
  modelsSectionEn: 'Multi-Model Support',
  modelsSectionZh: '多模型支持',
  modelsSubEn: 'Seamless integration with leading LLMs',
  modelsSubZh: '与业界领先 LLM 的无缝集成',
  models: [
    { en: 'Open Source Inference', zh: '开源推理', sub: { en: 'Llama, Mistral, DeepSeek', zh: 'Llama、Mistral、DeepSeek' } },
    { en: 'Private Deployment', zh: '私有化部署', sub: { en: 'On-premise LLM', zh: '本地 LLM 部署' } },
    { en: 'Cloud API Calls', zh: '云端调用', sub: { en: 'OpenAI, Anthropic', zh: 'OpenAI、Anthropic' } },
    { en: 'Domestic LLMs', zh: '国产大模型', sub: { en: '通义、文心、智谱', zh: '通义、文心、智谱' } },
  ],
}
