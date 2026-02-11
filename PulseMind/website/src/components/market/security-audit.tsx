'use client'

import { AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react'
import { useState } from 'react'
import type { SecurityAuditSummary } from '@/lib/market-types'
import { getSecurityScoreColor, getSeverityColor, getSecurityStatusBadgeColor } from '@/lib/market-utils'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

interface SecurityAuditProps {
  audit?: SecurityAuditSummary
}

export function SecurityAudit({ audit }: SecurityAuditProps) {
  const { language } = useLanguage()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  if (!audit) {
    return (
      <section className="mt-12 rounded-xl border border-border bg-surface p-6">
        <h2 className="text-2xl font-bold text-primary mb-6">
          {getTranslation('security.title', 'Security Audit', language)}
        </h2>
        <div className="flex items-center gap-3 text-gray-400">
          <CheckCircle size={24} />
          <p>{getTranslation('security.no-issues', 'No known security issues', language)}</p>
        </div>
      </section>
    )
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertCircle size={20} className="text-red-500" />
      case 'medium':
        return <AlertTriangle size={20} className="text-yellow-500" />
      case 'low':
      case 'info':
      default:
        return <Info size={20} className="text-blue-400" />
    }
  }

  return (
    <section className="mt-12 rounded-xl border border-border bg-surface p-6">
      <h2 className="text-2xl font-bold text-primary mb-6">
        {getTranslation('security.title', 'Security Audit', language)}
      </h2>

      {/* Overall Score */}
      <div className="mb-8 flex items-start gap-8">
        <div className="flex flex-col items-center">
          <div className="relative h-24 w-24">
            <svg className="h-24 w-24 -rotate-90 transform">
              <circle
                cx="48"
                cy="48"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-gray-700"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray={`${(audit.overallScore / 100) * 251.3} 251.3`}
                className={`transition-all duration-300 ${getSecurityScoreColor(audit.overallScore)}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">{audit.overallScore}</span>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-400">
                {getTranslation('security.last-audit', 'Last Audit', language)}
              </p>
              <p className="text-lg font-semibold text-white">{new Date(audit.lastAuditDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">
                {getTranslation('security.auditor', 'Auditor', language)}
              </p>
              <p className="text-lg font-semibold text-white">{audit.auditor}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">
                {getTranslation('security.issues', 'Issues', language)}
              </p>
              <p className="text-lg font-semibold text-white">{audit.items.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Issues List */}
      {audit.items.length > 0 && (
        <div className="space-y-3 border-t border-gray-700 pt-6">
          <h3 className="font-semibold text-white">
            {getTranslation('security.issues', 'Issues', language)}
          </h3>
          {audit.items.map((item) => (
            <div
              key={item.id}
              className={`rounded-lg border border-gray-700 p-4 ${getSeverityColor(item.severity)}`}
            >
              <div className="flex items-start gap-3">
                {getSeverityIcon(item.severity)}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-white">
                      {language === 'zh' ? item.titleZh : item.titleEn}
                    </h4>
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${getSecurityStatusBadgeColor(item.status)}`}
                    >
                      {getTranslation(
                        `security.status.${item.status}`,
                        item.status.charAt(0).toUpperCase() + item.status.slice(1),
                        language
                      )}
                    </span>
                  </div>

                  {/* Expandable description */}
                  <button
                    onClick={() =>
                      setExpanded((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id]
                      }))
                    }
                    className="mt-2 text-left text-sm text-gray-300 hover:text-gray-200"
                  >
                    {expanded[item.id] ? (
                      <>
                        <p>{language === 'zh' ? item.descriptionZh : item.descriptionEn}</p>
                        {item.cwe && (
                          <a
                            href={`https://cwe.mitre.org/data/definitions/${item.cwe.split('-')[1]}.html`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-blue-400 hover:underline"
                          >
                            {getTranslation('security.cwe', 'CWE', language)}: {item.cwe}
                          </a>
                        )}
                        <button className="ml-2 text-gray-400 hover:text-gray-200">▲ Hide</button>
                      </>
                    ) : (
                      <>
                        <p className="line-clamp-1">
                          {language === 'zh' ? item.descriptionZh : item.descriptionEn}
                        </p>
                        <button className="mt-2 text-gray-400 hover:text-gray-200">▼ Show more</button>
                      </>
                    )}
                  </button>

                  {item.resolvedAt && (
                    <p className="mt-2 text-xs text-gray-400">
                      Resolved: {new Date(item.resolvedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
