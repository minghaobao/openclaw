'use client'

import { motion } from 'framer-motion'
import { Mail, MessageSquare, Clock } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { ContactForm } from '@/components/ui/contact-form'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

export default function ContactPage() {
  const { language } = useLanguage()

  const contactInfo = [
    {
      icon: Mail,
      label: getTranslation('Email Contact', '邮件联系', language),
      value: 'hello@pulsemind.ai',
    },
    {
      icon: MessageSquare,
      label: getTranslation('WeChat Consultation', '微信咨询', language),
      value: getTranslation('Scan to add business WeChat', '扫码添加商务微信', language),
    },
    {
      icon: Clock,
      label: getTranslation('Response Time', '响应时间', language),
      value: getTranslation('Reply within 1 business day', '1 个工作日内回复', language),
    },
  ]

  const promises = [
    getTranslation('Respond within 1 business day', '1 个工作日内响应', language),
    getTranslation('Free 30-minute product demo', '免费 30 分钟产品演示', language),
    getTranslation('Dedicated solution consultant', '专属解决方案顾问', language),
    getTranslation('14 days free trial', '14 天免费试用', language),
  ]

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="px-4 pt-24 pb-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-16 text-center">
          <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Contact
          </span>
          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
            {getTranslation('Schedule a', '预约', language)}
            <span className="text-primary">{getTranslation('Demo', '演示', language)}</span>
          </h1>
          <p className="mt-4 text-lg text-text-secondary max-w-xl mx-auto">
            {getTranslation(
              'Leave your contact information and we will contact you within 1 business day to schedule a one-on-one product demo.',
              '留下您的联系信息，我们将在 1 个工作日内与您联系，安排一对一产品演示。',
              language
            )}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          {/* Form */}
          <motion.div
            variants={fadeInUp}
            className="lg:col-span-3 rounded-xl border border-border bg-surface p-8"
          >
            <h2 className="text-xl font-semibold mb-6">
              {getTranslation('Fill in booking information', '填写预约信息', language)}
            </h2>
            <ContactForm />
          </motion.div>

          {/* Contact Info */}
          <motion.div
            variants={fadeInUp}
            className="lg:col-span-2 space-y-6"
          >
            {/* Info cards */}
            {contactInfo.map((info) => (
              <div
                key={info.label}
                className="flex items-start gap-4 rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <info.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm font-medium text-text-secondary">{info.label}</div>
                  <div className="mt-0.5 font-semibold">{info.value}</div>
                </div>
              </div>
            ))}

            {/* Promise card */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-6">
              <h3 className="font-semibold text-primary mb-3">
                {getTranslation('Our Promise', '我们承诺', language)}
              </h3>
              <ul className="space-y-2">
                {promises.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-text-secondary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
