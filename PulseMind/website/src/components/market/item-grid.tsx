'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { staggerContainer, fadeInUp } from '@/lib/animations'

interface ItemGridProps {
  items: readonly any[]
  renderCard: (item: any) => ReactNode
  emptyMessage?: string
}

export function ItemGrid({ items, renderCard, emptyMessage = 'No items found' }: ItemGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-border bg-surface p-12">
        <p className="text-gray-400">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((item, idx) => (
        <motion.div key={item.slug || idx} variants={fadeInUp}>
          {renderCard(item)}
        </motion.div>
      ))}
    </motion.div>
  )
}
