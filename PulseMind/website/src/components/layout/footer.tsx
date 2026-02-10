'use client'

import Link from 'next/link'
import { useLanguage, getTranslation } from '@/lib/useLanguage'

const footerLinksData = {
  product: [
    { label: { en: 'Gateway Platform', zh: 'Gateway 平台' }, href: '/product' },
    { label: { en: 'Use Cases', zh: '场景案例' }, href: '/use-cases' },
    { label: { en: 'Technology', zh: '技术方案' }, href: '/technology' },
    { label: { en: 'Security', zh: '安全合规' }, href: '/product#security' },
  ],
  company: [
    { label: { en: 'About Us', zh: '关于我们' }, href: '/about' },
    { label: { en: 'Roadmap', zh: '发展路线' }, href: '/about#roadmap' },
    { label: { en: 'Contact Us', zh: '联系我们' }, href: '/contact' },
  ],
  resources: [
    { label: { en: 'Technical White Paper', zh: '技术白皮书' }, href: '#' },
    { label: { en: 'Developer Docs', zh: '开发者文档' }, href: '#' },
    { label: { en: 'OpenClaw Open Source', zh: 'OpenClaw 开源' }, href: '#' },
  ],
}

const footerTexts = {
  tagline: {
    en: 'Build secure, controllable AI agent infrastructure for your enterprise. Let AI become your organization\'s most loyal and controllable growth engine.',
    zh: '为企业构建安全、可控的 AI 智能体基础设施。让 AI 成为组织最忠诚且可控的增长引擎。',
  },
  product: { en: 'Product', zh: '产品' },
  company: { en: 'Company', zh: '公司' },
  resources: { en: 'Resources', zh: '资源' },
  copyright: { en: 'All rights reserved.', zh: '版权所有。' },
  privacy: { en: 'Privacy Policy', zh: '隐私政策' },
  terms: { en: 'Terms of Service', zh: '服务条款' },
}

export function Footer() {
  const { language } = useLanguage()
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="col-span-1">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold">
              <span className="text-primary">(~)</span>
              <span>PulseMind</span>
            </Link>
            <p className="mt-4 text-sm text-text-secondary leading-relaxed">
              {getTranslation(footerTexts.tagline.en, footerTexts.tagline.zh, language)}
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
              {getTranslation(footerTexts.product.en, footerTexts.product.zh, language)}
            </h3>
            <ul className="mt-4 space-y-3">
              {footerLinksData.product.map((link) => (
                <li key={link.label.en}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-secondary transition-colors hover:text-white"
                  >
                    {getTranslation(link.label.en, link.label.zh, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
              {getTranslation(footerTexts.company.en, footerTexts.company.zh, language)}
            </h3>
            <ul className="mt-4 space-y-3">
              {footerLinksData.company.map((link) => (
                <li key={link.label.en}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-secondary transition-colors hover:text-white"
                  >
                    {getTranslation(link.label.en, link.label.zh, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
              {getTranslation(footerTexts.resources.en, footerTexts.resources.zh, language)}
            </h3>
            <ul className="mt-4 space-y-3">
              {footerLinksData.resources.map((link) => (
                <li key={link.label.en}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-secondary transition-colors hover:text-white"
                  >
                    {getTranslation(link.label.en, link.label.zh, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-text-secondary">
            &copy; {new Date().getFullYear()} PulseMind. {getTranslation(footerTexts.copyright.en, footerTexts.copyright.zh, language)}
          </p>
          <div className="flex items-center gap-6 text-sm text-text-secondary">
            <Link href="#" className="hover:text-white transition-colors">{getTranslation(footerTexts.privacy.en, footerTexts.privacy.zh, language)}</Link>
            <Link href="#" className="hover:text-white transition-colors">{getTranslation(footerTexts.terms.en, footerTexts.terms.zh, language)}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
