'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, CheckCircle } from 'lucide-react'
import { Button } from './button'
import { fadeInUp } from '@/lib/animations'

const companySize = ['1-50 people', '51-200 people', '201-500 people', '500+ people']
const scenarios = [
  'Competitor Intelligence',
  'Policy Monitoring',
  'Risk Warning',
  'Sales Lead Radar',
  'Executive Decision',
  'Investment Research',
  'Commodity Supply Chain',
  'Knowledge Base',
]

export function ContactForm() {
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
        <h3 className="text-2xl font-bold">Thank You!</h3>
        <p className="mt-3 text-text-secondary max-w-sm">
          We'll contact you within 1 business day to schedule a demo.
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
          <label className="block text-sm font-medium mb-2">Name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Email *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="your@company.com"
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-2">Company Name</label>
          <input
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Your company"
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Company Size</label>
          <select
            value={form.size}
            onChange={(e) => setForm({ ...form, size: e.target.value })}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          >
            <option value="">Select...</option>
            {companySize.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Interested Scenario</label>
        <select
          value={form.scenario}
          onChange={(e) => setForm({ ...form, scenario: e.target.value })}
          className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
        >
          <option value="">Select...</option>
          {scenarios.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Notes</label>
        <textarea
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your needs..."
          rows={4}
          className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-none"
        />
      </div>

      <Button type="submit" size="lg" className="w-full">
        Submit Demo Request
        <Send className="ml-2 h-4 w-4" />
      </Button>
    </motion.form>
  )
}
