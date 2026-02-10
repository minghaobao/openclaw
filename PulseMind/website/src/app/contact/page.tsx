'use client'

import { motion } from 'framer-motion'
import { Mail, MessageSquare, Clock } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import { ContactForm } from '@/components/ui/contact-form'

const contactInfo = [
  {
    icon: Mail,
    label: '邮件联系',
    value: 'hello@pulsemind.ai',
  },
  {
    icon: MessageSquare,
    label: '微信咨询',
    value: '扫码添加商务微信',
  },
  {
    icon: Clock,
    label: '响应时间',
    value: '1 个工作日内回复',
  },
]

export default function ContactPage() {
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
            预约<span className="text-primary">演示</span>
          </h1>
          <p className="mt-4 text-lg text-text-secondary max-w-xl mx-auto">
            留下您的联系信息，我们将在 1 个工作日内与您联系，安排一对一产品演示。
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          {/* Form */}
          <motion.div
            variants={fadeInUp}
            className="lg:col-span-3 rounded-xl border border-border bg-surface p-8"
          >
            <h2 className="text-xl font-semibold mb-6">填写预约信息</h2>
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
              <h3 className="font-semibold text-primary mb-3">我们承诺</h3>
              <ul className="space-y-2">
                {[
                  '1 个工作日内响应',
                  '免费 30 分钟产品演示',
                  '专属解决方案顾问',
                  '14 天免费试用',
                ].map((item) => (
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
