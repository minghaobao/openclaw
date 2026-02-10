'use client'

import { motion } from 'framer-motion'
import { Check, X, Minus } from 'lucide-react'
import { Section, SectionHeader } from '@/components/ui/section'
import { fadeInUp } from '@/lib/animations'
import { useLanguage, getTranslation } from '@/lib/useLanguage'
import { comparisonTableData } from '@/lib/translations'

interface ComparisonRow {
  featureEn: string
  featureZh: string
  pulsemind: boolean | 'partial'
  traditional: boolean | 'partial'
}

function StatusIcon({ status }: { status: boolean | 'partial' }) {
  if (status === true) return <Check className="h-5 w-5 text-primary" />
  if (status === false) return <X className="h-5 w-5 text-red-400" />
  return <Minus className="h-5 w-5 text-yellow-400" />
}

export function ComparisonTable() {
  const { language } = useLanguage()

  const rows: ComparisonRow[] = comparisonTableData.features.map(f => ({
    featureEn: f.en,
    featureZh: f.zh,
    pulsemind: f.pulsemind ? true : false,
    traditional: f.traditional ? true : false,
  }))

  return (
    <Section>
      <SectionHeader
        badge={getTranslation(comparisonTableData.titleEn, comparisonTableData.titleZh, language)}
        title={getTranslation(comparisonTableData.subtitleEn, comparisonTableData.subtitleZh, language)}
        subtitle={getTranslation('With traditional AI platforms, comprehensive feature comparison', '与传统 AI 平台的全方位对比', language)}
      />

      <motion.div
        variants={fadeInUp}
        className="overflow-x-auto rounded-xl border border-border"
      >
        <table className="w-full min-w-[500px]">
          <thead>
            <tr className="border-b border-border bg-surface">
              <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">
                {getTranslation('Feature Comparison', '功能对比', language)}
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-primary">
                PulseMind
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-text-secondary">
                {getTranslation('Traditional Platform', '传统平台', language)}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`border-b border-border/50 ${
                  i % 2 === 0 ? 'bg-background' : 'bg-surface/30'
                }`}
              >
                <td className="px-6 py-4 text-sm">
                  {getTranslation(row.featureEn, row.featureZh, language)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <StatusIcon status={row.pulsemind} />
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <StatusIcon status={row.traditional} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </Section>
  )
}
