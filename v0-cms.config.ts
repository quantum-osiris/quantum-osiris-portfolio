import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

const evidenceTier = z.enum(['VERIFIED', 'AUDIT-REPORTED', 'CLAIMED', 'TODO'])
const executionClass = z.enum(['EDGE_MOBILE', 'CLASSICAL_SIMULATOR', 'HARDWARE_EMULATOR', 'PHYSICAL_QPU'])

export const systemsSchema = defaultSchema.extend({
  eyebrow: fields.text(),
  heroTitle: fields.text(),
  heroCopy: fields.textarea(),
  baselineDate: fields.text(),
  labTitle: fields.text(),
  labSummary: fields.textarea(),
  sourceNote: fields.textarea(),
  beta: z.object({
    label: fields.text(),
    name: fields.text(),
    description: fields.textarea(),
    specs: z.array(z.string()),
    evidence: evidenceTier,
  }),
  alpha: z.object({
    label: fields.text(),
    name: fields.text(),
    description: fields.textarea(),
    specs: z.array(z.string()),
    evidence: evidenceTier,
  }),
  pairingLabel: fields.text(),
  pipeline: z.array(
    z.object({
      code: z.enum(['L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']),
      title: fields.text(),
      detail: fields.textarea(),
      state: z.enum(['PROOF', 'REPORTED', 'GATE', 'HUMAN GATE']),
    }),
  ),
  goals: z.array(
    z.object({
      id: fields.text(),
      title: fields.text(),
      summary: fields.textarea(),
      owner: fields.text(),
      status: evidenceTier,
      evidenceNote: fields.textarea(),
      acceptance: fields.textarea(),
    }),
  ),
  evidenceModel: z.array(z.object({ tier: evidenceTier, meaning: fields.textarea() })),
  executionClasses: z.array(z.object({ name: executionClass, meaning: fields.textarea() })),
  guardrails: z.array(z.object({ title: fields.text(), detail: fields.textarea() })),
  relatedLinks: z.array(z.object({ label: fields.text(), url: fields.url() })),
})

export type SystemsPageData = z.infer<typeof systemsSchema>

const labNoteSchema = defaultSchema.extend({
  category: z.enum(['ENGINEERING', 'RESEARCH', 'EXPERIMENT']),
  evidence: evidenceTier,
  execution: executionClass.optional(),
  featured: z.boolean().default(false),
  excerpt: fields.textarea(),
  sourceNote: fields.textarea(),
})

export type LabNoteData = z.infer<typeof labNoteSchema>

export default defineConfig({
  collections: {
    systems: defineCollection({
      label: 'Systems portfolio',
      schema: systemsSchema,
    }),
    labNotes: defineCollection({
      label: 'Lab notes',
      schema: labNoteSchema,
      sortBy: 'date',
    }),
  },
})
