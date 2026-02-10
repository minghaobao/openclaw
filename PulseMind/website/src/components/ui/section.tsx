'use client'

import { motion } from 'framer-motion'
import { staggerContainer } from '@/lib/animations'
import type { ReactNode } from 'react'

interface SectionProps {
  children: ReactNode
  className?: string
  id?: string
}

export function Section({ children, className = '', id }: SectionProps) {
  return (
    <section
      id={id}
      className={`px-4 py-20 sm:px-6 lg:px-8 ${className}`}
    >
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={staggerContainer}
        className="mx-auto max-w-7xl"
      >
        {children}
      </motion.div>
    </section>
  )
}

interface SectionHeaderProps {
  title: string
  subtitle?: string
  badge?: string
  center?: boolean
}

export function SectionHeader({ title, subtitle, badge, center = true }: SectionHeaderProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
      }}
      className={`mb-16 ${center ? 'text-center' : ''}`}
    >
      {badge && (
        <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
          {badge}
        </span>
      )}
      <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-lg text-text-secondary max-w-3xl mx-auto">
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
