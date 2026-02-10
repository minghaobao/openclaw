'use client'

import { motion } from 'framer-motion'
import { fadeInUp } from '@/lib/animations'
import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: boolean
}

export function Card({ children, className = '', hover = true, glow = false }: CardProps) {
  return (
    <motion.div
      variants={fadeInUp}
      className={`
        rounded-xl border border-border bg-surface p-6
        ${hover ? 'transition-all duration-300 hover:border-primary/50 hover:-translate-y-1' : ''}
        ${glow ? 'glow-orange' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  )
}
