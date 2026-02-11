'use client'

import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

interface InstallCommandProps {
  command: string
}

export function InstallCommand({ command }: InstallCommandProps) {
  const { language } = useLanguage()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(command)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <h3 className="mb-4 font-semibold text-white">
        {getTranslation('install.command', 'Install Command', language)}
      </h3>

      <div className="relative rounded-lg bg-gray-950 p-4">
        <code className="text-sm text-gray-300">{command}</code>
        <button
          onClick={handleCopy}
          className="absolute right-4 top-4 rounded p-2 hover:bg-gray-800"
          title={getTranslation('install.copy', 'Copy', language)}
        >
          {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} className="text-gray-400" />}
        </button>
      </div>

      {copied && (
        <p className="mt-2 text-sm text-green-400">{getTranslation('install.copied', 'Copied!', language)}</p>
      )}
    </div>
  )
}
