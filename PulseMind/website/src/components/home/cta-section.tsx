'use client'

import { motion } from 'framer-motion'
import { ArrowRight, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { ctaTexts } from '@/lib/translations'

export function CTASection() {
  const { language } = useLanguage()

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.15 } },
        }}
        className="mx-auto max-w-4xl text-center"
      >
        {/* Decorative line */}
        <motion.div
          variants={fadeInUp}
          className="mb-8 flex justify-center"
        >
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-primary to-transparent" />
        </motion.div>

        <motion.h2
          variants={fadeInUp}
          className="text-3xl font-bold sm:text-4xl lg:text-5xl"
        >
          {getTranslation(ctaTexts.title.en, ctaTexts.title.zh, language)}
          <span className="text-primary"> {getTranslation(ctaTexts.highlight.en, ctaTexts.highlight.zh, language)} </span>
        </motion.h2>

        <motion.p
          variants={fadeInUp}
          className="mt-4 text-lg text-text-secondary"
        >
          {getTranslation(ctaTexts.subtitle.en, ctaTexts.subtitle.zh, language)}
        </motion.p>

        <motion.div
          variants={fadeInUp}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button size="lg" href="/contact">
            {getTranslation(ctaTexts.cta1.en, ctaTexts.cta1.zh, language)}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button variant="secondary" size="lg" href="#">
            <FileText className="mr-2 h-5 w-5" />
            {getTranslation(ctaTexts.cta2.en, ctaTexts.cta2.zh, language)}
          </Button>
        </motion.div>
      </motion.div>
    </section>
  )
}
