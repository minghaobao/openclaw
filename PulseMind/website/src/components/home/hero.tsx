'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { heroTexts } from '@/lib/translations'

function PulseLineBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background z-10" />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,107,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,107,0,0.3) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Pulse lines */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="pulse-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B00" stopOpacity="0" />
            <stop offset="30%" stopColor="#FF6B00" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#FF6B00" stopOpacity="1" />
            <stop offset="70%" stopColor="#FF6B00" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FF6B00" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* EKG-style pulse line 1 */}
        <motion.path
          d="M0,300 L200,300 L230,300 L250,240 L270,360 L290,200 L310,400 L330,280 L350,320 L380,300 L600,300 L630,300 L650,260 L670,340 L690,220 L710,380 L730,290 L750,310 L780,300 L1200,300"
          fill="none"
          stroke="url(#pulse-gradient)"
          strokeWidth="2"
          strokeDasharray="1000"
          initial={{ strokeDashoffset: 1000 }}
          animate={{ strokeDashoffset: [1000, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          opacity={0.3}
        />

        {/* Pulse line 2 - offset */}
        <motion.path
          d="M0,400 L300,400 L330,400 L350,360 L370,440 L390,330 L410,470 L430,380 L450,420 L480,400 L800,400 L830,400 L850,370 L870,430 L890,340 L910,460 L930,390 L950,410 L980,400 L1200,400"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="1.5"
          strokeDasharray="1000"
          initial={{ strokeDashoffset: 1000 }}
          animate={{ strokeDashoffset: [1000, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear', delay: 1 }}
          opacity={0.15}
        />

        {/* Floating dots */}
        {[
          { cx: 290, cy: 200, delay: 0.5 },
          { cx: 690, cy: 220, delay: 1.5 },
          { cx: 410, cy: 470, delay: 2.5 },
          { cx: 890, cy: 340, delay: 3 },
        ].map((dot, i) => (
          <motion.circle
            key={i}
            cx={dot.cx}
            cy={dot.cy}
            r="3"
            fill="#FF6B00"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: dot.delay }}
          />
        ))}
      </svg>

      {/* Radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[100px]" />
    </div>
  )
}

export function Hero() {
  const { language } = useLanguage()

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <PulseLineBackground />

      <div className="relative z-20 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2"
          >
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium text-primary">
              {getTranslation(heroTexts.badge.en, heroTexts.badge.zh, language)}
            </span>
          </motion.div>

          {/* Title */}
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <span className="text-white">
              {getTranslation(heroTexts.title.en, heroTexts.title.zh, language)}
            </span>
          </h1>

          <p className="mt-6 text-lg text-text-secondary sm:text-xl max-w-2xl mx-auto leading-relaxed">
            {getTranslation(heroTexts.subtitle.en, heroTexts.subtitle.zh, language)}
          </p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button size="lg" href="/contact">
              {getTranslation(heroTexts.cta1.en, heroTexts.cta1.zh, language)}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="secondary" size="lg" href="/product">
              <Play className="mr-2 h-5 w-5" />
              {getTranslation(heroTexts.cta2.en, heroTexts.cta2.zh, language)}
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto"
          >
            {[
              { value: '8+', label: getTranslation(heroTexts.stats.scenarios.en, heroTexts.stats.scenarios.zh, language) },
              { value: '3min', label: getTranslation(heroTexts.stats.setup.en, heroTexts.stats.setup.zh, language) },
              { value: '99.9%', label: getTranslation(heroTexts.stats.availability.en, heroTexts.stats.availability.zh, language) },
            ].map((stat) => (
              <div key={stat.value} className="text-center">
                <div className="text-2xl font-bold text-primary sm:text-3xl">{stat.value}</div>
                <div className="mt-1 text-sm text-text-secondary">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-20" />
    </section>
  )
}
