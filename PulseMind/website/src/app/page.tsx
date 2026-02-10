import { Hero } from '@/components/home/hero'
import { PainComparison } from '@/components/home/pain-comparison'
import { ValueProps } from '@/components/home/value-props'
import { ArchitecturePreview } from '@/components/home/architecture-preview'
import { UseCaseGrid } from '@/components/home/use-case-grid'
import { IndustryTabs } from '@/components/home/industry-tabs'
import { CTASection } from '@/components/home/cta-section'

export default function HomePage() {
  return (
    <>
      <Hero />
      <PainComparison />
      <ValueProps />
      <ArchitecturePreview />
      <UseCaseGrid />
      <IndustryTabs />
      <CTASection />
    </>
  )
}
