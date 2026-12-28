import type { SystemsPageData } from '@/v0-cms.config'

import { EvidenceSection, ExecutionSection, GoalsSection, GuardrailsSection, PipelineSection } from './roadmap-sections'
import { SubstratePanel } from './substrate-panel'

export function SystemPortfolio({ content }: { content: SystemsPageData }) {
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="systems-title" className="flex flex-col gap-5">
        <h1 id="systems-title" className="page-title">
          Systems map
        </h1>
        <div className="lede flex flex-col gap-3">
          <p>{content.heroCopy}</p>
          <p>{content.baselineDate}. The page shows what was reported on that date and is not connected to any device.</p>
        </div>
        <ul aria-label="Project links" className="flex flex-wrap gap-x-6 gap-y-1">
          {content.relatedLinks.slice(0, 3).map((link) => (
            <li key={link.url}>
              <a href={link.url} className="link">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <SubstratePanel content={content} />
      <PipelineSection data={content.pipeline} />
      <GoalsSection goals={content.goals} />
      <div className="grid gap-10 lg:grid-cols-2">
        <EvidenceSection content={content} />
        <ExecutionSection content={content} />
      </div>
      <GuardrailsSection content={content} />
    </div>
  )
}
