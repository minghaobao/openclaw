import type { MarketPlugin, MarketSkill } from './market-types'

// 构建时从 public/data 目录加载真实数据
// 注：这些导入将在编译时被替换为实际数据
let allPluginsData: MarketPlugin[] = []
let allSkillsData: MarketSkill[] = []

// 运行时加载数据
async function loadRealData() {
  try {
    if (allPluginsData.length === 0) {
      const pluginsRes = await fetch('/data/plugins.json')
      allPluginsData = (await pluginsRes.json()) as MarketPlugin[]
    }
    if (allSkillsData.length === 0) {
      const skillsRes = await fetch('/data/skills.json')
      allSkillsData = (await skillsRes.json()) as MarketSkill[]
    }
  } catch (error) {
    console.warn('Failed to load real data, using fallback')
  }
}

export const mockPlugins: readonly MarketPlugin[] = [
  {
    slug: 'msteams',
    nameEn: 'Microsoft Teams',
    nameZh: 'Microsoft Teams',
    descriptionEn: 'Connect OpenClaw with Microsoft Teams for messaging and collaboration',
    descriptionZh: '将 OpenClaw 连接到 Microsoft Teams 进行消息传递和协作',
    category: 'messaging',
    author: {
      name: 'OpenClaw Contributors',
      githubUrl: 'https://github.com/openclaw/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.2.0',
    npmPackage: '@openclaw/msteams',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/msteams',
    license: 'MIT',
    tags: ['teams', 'collaboration', 'messaging'],
    downloads: 15420,
    stars: 342,
    lastUpdated: '2025-12-10',
    installCommand: 'pnpm add @openclaw/msteams',
    readmeEn:
      'Microsoft Teams plugin for OpenClaw enables seamless integration with Teams channels. Send messages, create threads, and manage conversations directly from OpenClaw.',
    readmeZh:
      'OpenClaw 的 Microsoft Teams 插件可实现与 Teams 频道的无缝集成。直接从 OpenClaw 发送消息、创建线程和管理对话。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-15',
      auditor: 'OpenClaw Security Team',
      overallScore: 92,
      items: [
        {
          id: 'audit-1',
          severity: 'medium',
          titleEn: 'Token validation',
          titleZh: '令牌验证',
          descriptionEn: 'Access tokens should be validated on every API call',
          descriptionZh: '每次 API 调用都应验证访问令牌',
          status: 'resolved',
          cwe: 'CWE-347',
          detectedAt: '2025-10-20',
          resolvedAt: '2025-11-01'
        }
      ]
    },
    screenshots: [],
    dependencies: ['@microsoft/teamsfx'],
    compatibleVersions: '>=1.0.0'
  },
  {
    slug: 'matrix',
    nameEn: 'Matrix Protocol',
    nameZh: 'Matrix 协议',
    descriptionEn: 'Open decentralized messaging protocol integration',
    descriptionZh: '开放式去中心化消息协议集成',
    category: 'messaging',
    author: {
      name: 'Matrix Foundation',
      githubUrl: 'https://github.com/matrix-org',
      avatarUrl: 'https://avatars.githubusercontent.com/u/matrix?v=4'
    },
    version: '0.8.1',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/matrix',
    license: 'Apache 2.0',
    tags: ['matrix', 'decentralized', 'messaging', 'protocol'],
    downloads: 8234,
    stars: 156,
    lastUpdated: '2025-12-05',
    installCommand: 'pnpm add matrix-js-sdk',
    readmeEn: 'Matrix protocol plugin enables OpenClaw to communicate via Matrix homeservers.',
    readmeZh: 'Matrix 协议插件使 OpenClaw 能够通过 Matrix 家服务器通信。',
    featured: false,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-10',
      auditor: 'OpenClaw Security Team',
      overallScore: 88,
      items: []
    },
    screenshots: [],
    dependencies: [],
    compatibleVersions: '>=0.8.0'
  },
  {
    slug: 'zalo',
    nameEn: 'Zalo Messaging',
    nameZh: 'Zalo 消息',
    descriptionEn: 'Vietnamese messaging platform integration',
    descriptionZh: '越南消息平台集成',
    category: 'messaging',
    author: {
      name: 'OpenClaw Contributors',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.0.5',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/zalo',
    license: 'MIT',
    tags: ['zalo', 'vietnam', 'messaging'],
    downloads: 4210,
    stars: 89,
    lastUpdated: '2025-11-28',
    installCommand: 'pnpm add @openclaw/zalo',
    readmeEn: 'Connect to Zalo for messaging in Vietnamese markets.',
    readmeZh: '连接到 Zalo 以在越南市场中进行消息传递。',
    featured: false,
    verified: false,
    securityAudit: undefined,
    screenshots: [],
    dependencies: [],
    compatibleVersions: '>=1.0.0'
  },
  {
    slug: 'voice-call',
    nameEn: 'Voice Call Plugin',
    nameZh: '语音通话插件',
    descriptionEn: 'Enable voice calls and audio communication',
    descriptionZh: '启用语音通话和音频通信',
    category: 'voice',
    author: {
      name: 'OpenClaw Audio Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '2.1.0',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/voice-call',
    license: 'MIT',
    tags: ['voice', 'audio', 'webrtc', 'communication'],
    downloads: 6543,
    stars: 201,
    lastUpdated: '2025-12-08',
    installCommand: 'pnpm add @openclaw/voice-call',
    readmeEn: 'WebRTC-based voice calling plugin for peer-to-peer audio communication.',
    readmeZh: '基于 WebRTC 的语音通话插件，用于点对点音频通信。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-12-01',
      auditor: 'OpenClaw Security Team',
      overallScore: 95,
      items: [
        {
          id: 'audit-2',
          severity: 'low',
          titleEn: 'DTLS configuration',
          titleZh: 'DTLS 配置',
          descriptionEn: 'Ensure DTLS is properly configured for all connections',
          descriptionZh: '确保为所有连接正确配置 DTLS',
          status: 'acknowledged',
          cwe: 'CWE-311',
          detectedAt: '2025-11-25'
        }
      ]
    },
    screenshots: [],
    dependencies: ['webrtc', 'peerjs'],
    compatibleVersions: '>=2.0.0'
  },
  {
    slug: 'ruleos-dou',
    nameEn: 'RuleOS DOU',
    nameZh: 'RuleOS DOU',
    descriptionEn: 'Web3 DAO and token management integration',
    descriptionZh: 'Web3 DAO 和代币管理集成',
    category: 'integration',
    author: {
      name: 'RuleOS Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '0.1.0',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/ruleos-dou',
    license: 'MIT',
    tags: ['web3', 'dao', 'token', 'blockchain'],
    downloads: 3421,
    stars: 145,
    lastUpdated: '2025-12-09',
    installCommand: 'pnpm add @openclaw/ruleos-dou',
    readmeEn:
      'Create and manage DAOs, issue tokens, and interact with blockchain networks through OpenClaw.',
    readmeZh: '通过 OpenClaw 创建和管理 DAO、发行代币并与区块链网络交互。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-20',
      auditor: 'Web3 Security Auditor',
      overallScore: 85,
      items: [
        {
          id: 'audit-3',
          severity: 'high',
          titleEn: 'Private key exposure risk',
          titleZh: '私钥泄露风险',
          descriptionEn: 'Keys should never be stored in browser localStorage',
          descriptionZh: '密钥不应存储在浏览器 localStorage 中',
          status: 'resolved',
          cwe: 'CWE-798',
          detectedAt: '2025-10-15',
          resolvedAt: '2025-11-10'
        },
        {
          id: 'audit-4',
          severity: 'medium',
          titleEn: 'Contract verification',
          titleZh: '合约验证',
          descriptionEn: 'Smart contract addresses should be verified on every deployment',
          descriptionZh: '每次部署都应验证智能合约地址',
          status: 'open',
          cwe: 'CWE-347',
          detectedAt: '2025-11-18'
        }
      ]
    },
    screenshots: [],
    dependencies: ['ethers', 'web3.js'],
    compatibleVersions: '>=0.1.0'
  },
  {
    slug: 'blockchain-pos',
    nameEn: 'Blockchain PoS',
    nameZh: '区块链权益证明',
    descriptionEn: 'Proof of Stake blockchain implementation',
    descriptionZh: '权益证明区块链实现',
    category: 'integration',
    author: {
      name: 'Blockchain Community',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.5.2',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/blockchain-pos',
    license: 'Apache 2.0',
    tags: ['blockchain', 'pos', 'consensus', 'distributed'],
    downloads: 2156,
    stars: 98,
    lastUpdated: '2025-12-06',
    installCommand: 'pnpm add @openclaw/blockchain-pos',
    readmeEn: 'Full Proof of Stake consensus implementation for building decentralized networks.',
    readmeZh: '用于构建去中心化网络的完整权益证明共识实现。',
    featured: false,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-05',
      auditor: 'Crypto Security Lab',
      overallScore: 91,
      items: [
        {
          id: 'audit-5',
          severity: 'info',
          titleEn: 'Documentation suggestion',
          titleZh: '文档建议',
          descriptionEn: 'Add more examples for validator setup',
          descriptionZh: '为验证器设置添加更多示例',
          status: 'acknowledged',
          detectedAt: '2025-11-05'
        }
      ]
    },
    screenshots: [],
    dependencies: ['libp2p', 'merkle-tree'],
    compatibleVersions: '>=1.5.0'
  },
  {
    slug: 'xhs-publisher',
    nameEn: 'XHS Publisher',
    nameZh: '小红书发布器',
    descriptionEn: 'Automated content publishing to Xiaohongshu',
    descriptionZh: '自动发布内容到小红书',
    category: 'analytics',
    author: {
      name: 'OpenClaw Contributors',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '0.1.0',
    githubRepo: 'https://github.com/openclaw/openclaw/tree/main/extensions/xhs-publisher',
    license: 'MIT',
    tags: ['social-media', 'xiaohongshu', 'automation', 'publishing'],
    downloads: 892,
    stars: 34,
    lastUpdated: '2025-02-11',
    installCommand: 'pnpm add @openclaw/xhs-publisher',
    readmeEn:
      'Playwright-based automation for publishing images and text content to Xiaohongshu platform.',
    readmeZh: '基于 Playwright 的自动化工具，用于在小红书平台上发布图片和文本内容。',
    featured: false,
    verified: false,
    securityAudit: undefined,
    screenshots: [],
    dependencies: ['playwright'],
    compatibleVersions: '>=0.1.0'
  }
]

// 导出函数供页面使用，支持运行时加载真实数据
export async function getAllPlugins(): Promise<readonly MarketPlugin[]> {
  await loadRealData()
  return allPluginsData.length > 0 ? allPluginsData : mockPlugins
}

export async function getAllSkills(): Promise<readonly MarketSkill[]> {
  await loadRealData()
  return allSkillsData.length > 0 ? allSkillsData : mockSkills
}

export const mockSkills: readonly MarketSkill[] = [
  {
    slug: 'github-research',
    nameEn: 'GitHub Repository Research',
    nameZh: 'GitHub 仓库研究',
    descriptionEn: 'Analyze GitHub repositories for trends, activity, and security insights',
    descriptionZh: '分析 GitHub 仓库的趋势、活动和安全见解',
    category: 'research',
    author: {
      name: 'OpenClaw Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.0.0',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['github', 'research', 'analytics', 'open-source'],
    downloads: 5643,
    stars: 234,
    lastUpdated: '2025-12-08',
    installCommand: 'openclaw skills install github-research',
    skillFilePath: 'skills/github/SKILL.md',
    readmeEn: 'Use this skill to search and analyze GitHub repositories.',
    readmeZh: '使用此技能搜索和分析 GitHub 仓库。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-20',
      auditor: 'OpenClaw Security Team',
      overallScore: 94,
      items: []
    },
    triggers: ['analyze github repo', 'search open source', 'find trending projects'],
    requiredTools: ['github-api', 'data-analyzer'],
    compatibleVersions: '>=1.0.0'
  },
  {
    slug: 'document-writer',
    nameEn: 'Technical Documentation Writer',
    nameZh: '技术文档编写',
    descriptionEn: 'Write comprehensive technical documentation with examples and diagrams',
    descriptionZh: '编写包含示例和图表的全面技术文档',
    category: 'writing',
    author: {
      name: 'Writing Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '2.1.0',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['writing', 'documentation', 'technical', 'education'],
    downloads: 8921,
    stars: 412,
    lastUpdated: '2025-12-10',
    installCommand: 'openclaw skills install document-writer',
    skillFilePath: 'skills/writing/SKILL.md',
    readmeEn: 'Generate API docs, guides, and tutorials automatically.',
    readmeZh: '自动生成 API 文档、指南和教程。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-15',
      auditor: 'OpenClaw Security Team',
      overallScore: 89,
      items: [
        {
          id: 'audit-6',
          severity: 'low',
          titleEn: 'Input sanitization',
          titleZh: '输入清理',
          descriptionEn: 'Ensure all user inputs are sanitized for markdown generation',
          descriptionZh: '确保为 markdown 生成清理所有用户输入',
          status: 'resolved',
          cwe: 'CWE-79',
          detectedAt: '2025-10-30',
          resolvedAt: '2025-11-12'
        }
      ]
    },
    triggers: ['write documentation', 'create api docs', 'generate guide'],
    requiredTools: ['markdown-renderer', 'code-analyzer'],
    compatibleVersions: '>=2.0.0'
  },
  {
    slug: 'code-reviewer',
    nameEn: 'AI Code Reviewer',
    nameZh: 'AI 代码审查',
    descriptionEn: 'Analyze code quality, security issues, and best practices',
    descriptionZh: '分析代码质量、安全问题和最佳实践',
    category: 'coding',
    author: {
      name: 'Code Quality Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.5.0',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['code-review', 'security', 'quality', 'best-practices'],
    downloads: 12453,
    stars: 567,
    lastUpdated: '2025-12-09',
    installCommand: 'openclaw skills install code-reviewer',
    skillFilePath: 'skills/coding/SKILL.md',
    readmeEn: 'Review pull requests and identify potential issues.',
    readmeZh: '审查拉取请求并识别潜在问题。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-12-01',
      auditor: 'Security Audit Team',
      overallScore: 96,
      items: []
    },
    triggers: ['review code', 'analyze pull request', 'check code quality'],
    requiredTools: ['ast-parser', 'security-scanner'],
    compatibleVersions: '>=1.5.0'
  },
  {
    slug: 'data-analyst',
    nameEn: 'Data Analysis',
    nameZh: '数据分析',
    descriptionEn: 'Analyze datasets and generate insights with visualization',
    descriptionZh: '分析数据集并通过可视化生成见解',
    category: 'data-analysis',
    author: {
      name: 'Data Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.2.0',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['data-analysis', 'visualization', 'statistics', 'insights'],
    downloads: 7834,
    stars: 298,
    lastUpdated: '2025-12-07',
    installCommand: 'openclaw skills install data-analyst',
    skillFilePath: 'skills/analytics/SKILL.md',
    readmeEn: 'Load, process, and visualize data in multiple formats.',
    readmeZh: '以多种格式加载、处理和可视化数据。',
    featured: false,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-25',
      auditor: 'OpenClaw Security Team',
      overallScore: 90,
      items: [
        {
          id: 'audit-7',
          severity: 'medium',
          titleEn: 'Data privacy',
          titleZh: '数据隐私',
          descriptionEn: 'Sensitive data should not be logged or cached',
          descriptionZh: '不应记录或缓存敏感数据',
          status: 'resolved',
          cwe: 'CWE-532',
          detectedAt: '2025-11-10',
          resolvedAt: '2025-11-22'
        }
      ]
    },
    triggers: ['analyze data', 'visualize dataset', 'generate report'],
    requiredTools: ['csv-parser', 'charting-lib'],
    compatibleVersions: '>=1.2.0'
  },
  {
    slug: 'workflow-automation',
    nameEn: 'Workflow Automation',
    nameZh: '工作流自动化',
    descriptionEn: 'Automate repetitive tasks and complex workflows',
    descriptionZh: '自动化重复任务和复杂工作流',
    category: 'automation',
    author: {
      name: 'Automation Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '2.0.0',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['automation', 'workflow', 'productivity', 'integration'],
    downloads: 6234,
    stars: 287,
    lastUpdated: '2025-12-06',
    installCommand: 'openclaw skills install workflow-automation',
    skillFilePath: 'skills/automation/SKILL.md',
    readmeEn: 'Create and manage automated workflows without coding.',
    readmeZh: '无需编码即可创建和管理自动化工作流。',
    featured: true,
    verified: false,
    securityAudit: undefined,
    triggers: ['automate task', 'create workflow', 'schedule job'],
    requiredTools: ['scheduler', 'task-runner'],
    compatibleVersions: '>=2.0.0'
  },
  {
    slug: 'slack-communicator',
    nameEn: 'Slack Communication',
    nameZh: 'Slack 通信',
    descriptionEn: 'Send messages and manage Slack workflows',
    descriptionZh: '发送消息和管理 Slack 工作流',
    category: 'communication',
    author: {
      name: 'Communication Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.3.0',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['slack', 'communication', 'notifications', 'collaboration'],
    downloads: 9876,
    stars: 456,
    lastUpdated: '2025-12-08',
    installCommand: 'openclaw skills install slack-communicator',
    skillFilePath: 'skills/communication/SKILL.md',
    readmeEn: 'Integrate with Slack for team communication.',
    readmeZh: '与 Slack 集成以进行团队通信。',
    featured: true,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-12-02',
      auditor: 'OpenClaw Security Team',
      overallScore: 93,
      items: []
    },
    triggers: ['send slack message', 'notify team', 'post update'],
    requiredTools: ['slack-api'],
    compatibleVersions: '>=1.3.0'
  },
  {
    slug: 'crypto-analyzer',
    nameEn: 'Cryptocurrency Analysis',
    nameZh: '加密货币分析',
    descriptionEn: 'Analyze cryptocurrency markets and trends',
    descriptionZh: '分析加密货币市场和趋势',
    category: 'finance',
    author: {
      name: 'Finance Team',
      githubUrl: 'https://github.com/openclaw',
      avatarUrl: 'https://avatars.githubusercontent.com/u/openclaw?v=4'
    },
    version: '1.0.1',
    githubRepo: 'https://github.com/openclaw/openclaw-skills',
    license: 'MIT',
    tags: ['crypto', 'finance', 'trading', 'analysis'],
    downloads: 4532,
    stars: 189,
    lastUpdated: '2025-12-05',
    installCommand: 'openclaw skills install crypto-analyzer',
    skillFilePath: 'skills/finance/SKILL.md',
    readmeEn: 'Get real-time crypto prices and market analysis.',
    readmeZh: '获取实时加密货币价格和市场分析。',
    featured: false,
    verified: true,
    securityAudit: {
      lastAuditDate: '2025-11-30',
      auditor: 'Security Audit Team',
      overallScore: 87,
      items: [
        {
          id: 'audit-8',
          severity: 'high',
          titleEn: 'API key exposure',
          titleZh: 'API 密钥泄露',
          descriptionEn: 'API keys should be stored in environment variables',
          descriptionZh: 'API 密钥应存储在环境变量中',
          status: 'acknowledged',
          cwe: 'CWE-798',
          detectedAt: '2025-11-28'
        }
      ]
    },
    triggers: ['analyze crypto', 'check price', 'market report'],
    requiredTools: ['crypto-api', 'chart-generator'],
    compatibleVersions: '>=1.0.0'
  }
]
