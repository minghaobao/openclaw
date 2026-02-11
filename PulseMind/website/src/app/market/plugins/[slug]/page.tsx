import { notFound } from 'next/navigation'
import { mockPlugins } from '@/lib/market-data'
import { loadPlugins } from '@/lib/market-data-loader'
import { getAllPluginSlugs, loadPluginsFromFile } from '@/lib/market-data-server'
import { DetailHeader } from '@/components/market/detail-header'
import { DetailSidebar } from '@/components/market/detail-sidebar'
import { SecurityAudit } from '@/components/market/security-audit'
import { InstallCommand } from '@/components/market/install-command'

export async function generateStaticParams() {
  try {
    const slugs = await getAllPluginSlugs()
    return slugs.map((slug) => ({
      slug
    }))
  } catch {
    // Fallback to mock data if loading fails
    return mockPlugins.map((plugin) => ({
      slug: plugin.slug
    }))
  }
}

interface PluginDetailPageProps {
  params: {
    slug: string
  }
}

export async function generateMetadata({ params }: PluginDetailPageProps) {
  // Try file system first (build time), then fallback to fetch (runtime)
  let plugins = await loadPluginsFromFile().catch(() => null)
  if (!plugins) {
    plugins = await loadPlugins().catch(() => null)
  }
  if (!plugins) {
    plugins = mockPlugins
  }

  const plugin = plugins.find((p) => p.slug === params.slug)

  return {
    title: plugin ? `${plugin.nameEn} | OpenClaw Market` : 'Plugin Not Found',
    description: plugin?.descriptionEn
  }
}

export default async function PluginDetailPage({ params }: PluginDetailPageProps) {
  // Try file system first (build time), then fallback to fetch (runtime)
  let allPlugins = await loadPluginsFromFile().catch(() => null)
  if (!allPlugins) {
    allPlugins = await loadPlugins().catch(() => null)
  }
  if (!allPlugins) {
    allPlugins = mockPlugins
  }

  const plugin = allPlugins.find((p) => p.slug === params.slug)

  if (!plugin) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Detail Header */}
        <DetailHeader item={plugin} />

        {/* Two-column layout */}
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {/* Main Content (2/3) */}
          <div className="lg:col-span-2">
            {/* Installation Section */}
            <section className="mb-12">
              <h2 className="mb-6 text-2xl font-bold text-white">Installation</h2>
              <InstallCommand command={plugin.installCommand} />
            </section>

            {/* Security Audit Section */}
            <SecurityAudit audit={plugin.securityAudit} />

            {/* README Section */}
            <section className="mt-12 rounded-xl border border-border bg-surface p-6">
              <h2 className="mb-6 text-2xl font-bold text-white">Documentation</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 whitespace-pre-wrap">{plugin.readmeEn}</p>
              </div>
            </section>
          </div>

          {/* Sidebar (1/3) */}
          <div className="lg:col-span-1">
            <DetailSidebar item={plugin} />
          </div>
        </div>
      </div>
    </main>
  )
}
