import {
  MessageSquare,
  Mic,
  Database,
  Activity,
  Shield,
  Link2,
  BarChart3,
  MoreHorizontal,
  Search,
  PenTool,
  Code,
  LineChart,
  Zap,
  Users,
  DollarSign,
  LayoutGrid,
  type LucideIcon
} from 'lucide-react'
import type { PluginCategory, SkillCategory } from './market-types'

export const pluginCategories: Record<
  PluginCategory,
  {
    readonly labelEn: string
    readonly labelZh: string
    readonly icon: LucideIcon
    readonly colorClass: string
  }
> = {
  messaging: {
    labelEn: 'Messaging',
    labelZh: '消息通道',
    icon: MessageSquare,
    colorClass: 'text-blue-400'
  },
  voice: {
    labelEn: 'Voice',
    labelZh: '语音',
    icon: Mic,
    colorClass: 'text-purple-400'
  },
  storage: {
    labelEn: 'Storage',
    labelZh: '存储',
    icon: Database,
    colorClass: 'text-green-400'
  },
  monitoring: {
    labelEn: 'Monitoring',
    labelZh: '监控',
    icon: Activity,
    colorClass: 'text-yellow-400'
  },
  security: {
    labelEn: 'Security',
    labelZh: '安全',
    icon: Shield,
    colorClass: 'text-red-400'
  },
  integration: {
    labelEn: 'Integration',
    labelZh: '集成',
    icon: Link2,
    colorClass: 'text-cyan-400'
  },
  analytics: {
    labelEn: 'Analytics',
    labelZh: '分析',
    icon: BarChart3,
    colorClass: 'text-orange-400'
  },
  other: {
    labelEn: 'Other',
    labelZh: '其他',
    icon: MoreHorizontal,
    colorClass: 'text-gray-400'
  }
}

export const skillCategories: Record<
  SkillCategory,
  {
    readonly labelEn: string
    readonly labelZh: string
    readonly icon: LucideIcon
    readonly colorClass: string
  }
> = {
  research: {
    labelEn: 'Research',
    labelZh: '研究分析',
    icon: Search,
    colorClass: 'text-blue-400'
  },
  writing: {
    labelEn: 'Writing',
    labelZh: '写作创作',
    icon: PenTool,
    colorClass: 'text-purple-400'
  },
  coding: {
    labelEn: 'Coding',
    labelZh: '代码开发',
    icon: Code,
    colorClass: 'text-green-400'
  },
  'data-analysis': {
    labelEn: 'Data Analysis',
    labelZh: '数据分析',
    icon: LineChart,
    colorClass: 'text-yellow-400'
  },
  automation: {
    labelEn: 'Automation',
    labelZh: '自动化',
    icon: Zap,
    colorClass: 'text-orange-400'
  },
  communication: {
    labelEn: 'Communication',
    labelZh: '沟通协作',
    icon: Users,
    colorClass: 'text-cyan-400'
  },
  finance: {
    labelEn: 'Finance',
    labelZh: '金融财务',
    icon: DollarSign,
    colorClass: 'text-red-400'
  },
  other: {
    labelEn: 'Other',
    labelZh: '其他',
    icon: LayoutGrid,
    colorClass: 'text-gray-400'
  }
}
