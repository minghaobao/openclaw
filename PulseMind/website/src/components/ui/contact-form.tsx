'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, CheckCircle } from 'lucide-react'
import { Button } from './button'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const getCompanySize = (language: 'en' | 'zh') => [
  getTranslation('1-50 people', '1-50 人', language),
  getTranslation('51-200 people', '51-200 人', language),
  getTranslation('201-500 people', '201-500 人', language),
  getTranslation('500+ people', '500+ 人', language),
]

const getScenarios = (language: 'en' | 'zh') => [
  getTranslation('Competitor Intelligence', '竞争情报', language),
  getTranslation('Policy Monitoring', '政策监控', language),
  getTranslation('Risk Warning', '风险预警', language),
  getTranslation('Sales Lead Radar', '销售线索雷达', language),
  getTranslation('Executive Decision', '高管决策', language),
  getTranslation('Investment Research', '投资研究', language),
  getTranslation('Commodity Supply Chain', '商品供应链', language),
  getTranslation('Knowledge Base', '知识库', language),
]

export function ContactForm() {
  const { language } = useLanguage()
  const companySizeOptions = getCompanySize(language as 'en' | 'zh')
  const scenarioOptions = getScenarios(language as 'en' | 'zh')

  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    size: '',
    scenario: '',
    message: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <CheckCircle className="h-16 w-16 text-primary mb-6" />
        <h3 className="text-2xl font-bold">
          {getTranslation('Thank You!', '感谢您！', language as 'en' | 'zh')}
        </h3>
        <p className="mt-3 text-text-secondary max-w-sm">
          {getTranslation(
            "We'll contact you within 1 business day to schedule a demo.",
            '我们将在 1 个工作日内联系您安排演示。',
            language as 'en' | 'zh'
          )}
        </p>
      </motion.div>
    )
  }

  return (
    <motion.form
      variants={fadeInUp}
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-2">
            {getTranslation('Name', '名称', language as 'en' | 'zh')} *
          </label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={getTranslation('Your name', '您的名称', language as 'en' | 'zh')}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">
            {getTranslation('Email', '邮箱', language as 'en' | 'zh')} *
          </label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder={getTranslation('your@company.com', 'your@company.com', language as 'en' | 'zh')}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-2">
            {getTranslation('Company Name', '公司名称', language as 'en' | 'zh')}
          </label>
          <input
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder={getTranslation('Your company', '您的公司', language as 'en' | 'zh')}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">
            {getTranslation('Company Size', '公司规模', language as 'en' | 'zh')}
          </label>
          <select
            value={form.size}
            onChange={(e) => setForm({ ...form, size: e.target.value })}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          >
            <option value="">{getTranslation('Select...', '选择...', language as 'en' | 'zh')}</option>
            {companySizeOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          {getTranslation('Interested Scenario', '感兴趣的场景', language as 'en' | 'zh')}
        </label>
        <select
          value={form.scenario}
          onChange={(e) => setForm({ ...form, scenario: e.target.value })}
          className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
        >
          <option value="">{getTranslation('Select...', '选择...', language as 'en' | 'zh')}</option>
          {scenarioOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          {getTranslation('Additional Notes', '补充说明', language as 'en' | 'zh')}
        </label>
        <textarea
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder={getTranslation('Tell us about your needs...', '告诉我们您的需求...', language as 'en' | 'zh')}
          rows={4}
          className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-none"
        />
      </div>

      <Button type="submit" size="lg" className="w-full">
        {getTranslation('Submit Demo Request', '提交演示申请', language as 'en' | 'zh')}
        <Send className="ml-2 h-4 w-4" />
      </Button>
    </motion.form>
  )
}
