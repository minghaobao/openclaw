import { notFound } from 'next/navigation'
import { mockSkills } from '@/lib/market-data'
import { loadSkills } from '@/lib/market-data-loader'
import { getAllSkillSlugs, loadSkillsFromFile } from '@/lib/market-data-server'
import { DetailHeader } from '@/components/market/detail-header'
import { DetailSidebar } from '@/components/market/detail-sidebar'
import { SecurityAudit } from '@/components/market/security-audit'
import { InstallCommand } from '@/components/market/install-command'

export async function generateStaticParams() {
  try {
    const slugs = await getAllSkillSlugs()
    return slugs.map((slug) => ({
      slug
    }))
  } catch {
    // Fallback to mock data if loading fails
    return mockSkills.map((skill) => ({
      slug: skill.slug
    }))
  }
}

interface SkillDetailPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  // Try file system first (build time), then fallback to fetch (runtime)
  let skills = await loadSkillsFromFile().catch(() => null)
  if (!skills) {
    skills = await loadSkills().catch(() => null)
  }
  if (!skills) {
    skills = mockSkills
  }

  const skill = skills.find((s) => s.slug === slug)

  return {
    title: skill ? `${skill.nameEn} | OpenClaw Market` : 'Skill Not Found',
    description: skill?.descriptionEn
  }
}

export default async function SkillDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  // Try file system first (build time), then fallback to fetch (runtime)
  let allSkills = await loadSkillsFromFile().catch(() => null)
  if (!allSkills) {
    allSkills = await loadSkills().catch(() => null)
  }
  if (!allSkills) {
    allSkills = mockSkills
  }

  const skill = allSkills.find((s) => s.slug === slug)

  if (!skill) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Detail Header */}
        <DetailHeader item={skill} />

        {/* Two-column layout */}
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {/* Main Content (2/3) */}
          <div className="lg:col-span-2">
            {/* Installation Section */}
            <section className="mb-12">
              <h2 className="mb-6 text-2xl font-bold text-white">Installation</h2>
              <InstallCommand command={skill.installCommand} />
            </section>

            {/* Security Audit Section */}
            <SecurityAudit audit={skill.securityAudit} />

            {/* README Section */}
            <section className="mt-12 rounded-xl border border-border bg-surface p-6">
              <h2 className="mb-6 text-2xl font-bold text-white">Documentation</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 whitespace-pre-wrap">{skill.readmeEn}</p>
              </div>
            </section>
          </div>

          {/* Sidebar (1/3) */}
          <div className="lg:col-span-1">
            <DetailSidebar item={skill} />
          </div>
        </div>
      </div>
    </main>
  )
}
