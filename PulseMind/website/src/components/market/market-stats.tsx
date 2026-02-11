'use client'

import { motion } from 'framer-motion'
import { Package, Zap, Download, Users } from 'lucide-react'
import type { MarketPlugin, MarketSkill } from '@/lib/market-types'
import { fadeInUp } from '@/lib/animations'

interface MarketStatsProps {
  plugins: readonly MarketPlugin[]
  skills: readonly MarketSkill[]
}

export function MarketStats({ plugins, skills }: MarketStatsProps) {
  const totalDownloads = plugins.reduce((sum, p) => sum + p.downloads, 0) +
                         skills.reduce((sum, s) => sum + s.downloads, 0)

  const stats = [
    {
      icon: Package,
      label: 'Plugins',
      value: plugins.length,
      color: 'text-blue-400'
    },
    {
      icon: Zap,
      label: 'Skills',
      value: skills.length,
      color: 'text-orange-400'
    },
    {
      icon: Download,
      label: 'Total Downloads',
      value: totalDownloads.toLocaleString(),
      color: 'text-green-400'
    },
    {
      icon: Users,
      label: 'Contributors',
      value: '20+',
      color: 'text-purple-400'
    }
  ]

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-12">
      {stats.map((stat, idx) => {
        const Icon = stat.icon
        return (
          <motion.div
            key={idx}
            variants={fadeInUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="rounded-xl border border-border bg-surface p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <Icon size={24} className={stat.color} />
              <p className="text-sm text-gray-400">{stat.label}</p>
            </div>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </motion.div>
        )
      })}
    </div>
  )
}
