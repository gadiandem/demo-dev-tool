import { sharedSuiteTemplates } from '../data/shared-templates'
import type {
  CreateSuiteTemplateInput,
  EcomV2Option,
  SuiteTemplate,
  SuiteTemplateDefaults,
  SuiteTemplateField,
} from '../types'

const STORAGE_KEY = 'flocash-demo.suite-templates.v1'
const templateFields: SuiteTemplateField[] = [
  'environment',
  'merchantProfileId',
  'option',
  'orderId',
  'custom',
  'currency',
  'productName',
  'price',
  'quantity',
  'firstName',
  'lastName',
  'mobile',
  'email',
]
const ecomV2Options: EcomV2Option[] = ['NONE', 'H2H', '3DS']

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function readCustomTemplates(): SuiteTemplate[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is SuiteTemplate =>
        Boolean(
          item &&
            typeof item === 'object' &&
            'id' in item &&
            'name' in item &&
            'scope' in item &&
            item.scope === 'custom'
        )
    )
  } catch {
    return []
  }
}

function writeCustomTemplates(templates: SuiteTemplate[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
  } catch {
    throw new Error('Could not save templates in this browser storage.')
  }
}

function sanitizeDefaults(defaults: SuiteTemplateDefaults) {
  const clean: SuiteTemplateDefaults = {}
  for (const field of templateFields) {
    const value = defaults[field]?.trim()
    if (value) clean[field] = value
  }
  return clean
}

function normalizeInput(input: CreateSuiteTemplateInput) {
  const name = input.name.trim().replace(/\s+/g, ' ')
  if (name.length < 3) {
    throw new Error('Template name must be at least 3 characters.')
  }
  if (name.length > 80) {
    throw new Error('Template name must be 80 characters or fewer.')
  }
  const description = input.description.trim()
  if (description.length > 240) {
    throw new Error('Template description must be 240 characters or fewer.')
  }
  const option =
    input.service === 'ecom-v2'
      ? (input.option ?? 'NONE')
      : undefined
  if (option && !ecomV2Options.includes(option)) {
    throw new Error('Choose a valid Ecom V2 payment option.')
  }
  const defaults = sanitizeDefaults(input.defaults)
  if (option) defaults.option = option
  if (defaults.environment === undefined) {
    defaults.environment = input.environment
  }
  return {
    ...input,
    name,
    description,
    option,
    environment: input.environment.trim() || 'SANDBOX',
    defaults,
  }
}

export function listVisibleSuiteTemplates(email?: string) {
  const normalizedEmail = email ? normalizeEmail(email) : null
  const custom = normalizedEmail
    ? readCustomTemplates().filter(
        (template) =>
          template.ownerEmail &&
          normalizeEmail(template.ownerEmail) === normalizedEmail
      )
    : []
  return structuredClone([...sharedSuiteTemplates, ...custom])
}

export function getVisibleSuiteTemplate(id: string, email?: string) {
  return listVisibleSuiteTemplates(email).find(
    (template) => template.id === id
  )
}

export async function createSuiteTemplate(
  input: CreateSuiteTemplateInput,
  ownerEmail: string,
  ownerName: string
) {
  if (!ownerEmail.trim()) {
    throw new Error('Sign in before saving a template.')
  }
  const normalized = normalizeInput(input)
  const custom = readCustomTemplates()
  const owner = normalizeEmail(ownerEmail)
  if (
    custom.some(
      (template) =>
        template.ownerEmail &&
        normalizeEmail(template.ownerEmail) === owner &&
        template.name.toLowerCase() === normalized.name.toLowerCase()
    )
  ) {
    throw new Error('You already have a template with that name.')
  }
  const template: SuiteTemplate = {
    id: `suite-template-${crypto.randomUUID()}`,
    ...normalized,
    scope: 'custom',
    ownerEmail: owner,
    ownerName: ownerName.trim() || ownerEmail,
    tags: input.tags?.filter(Boolean) ?? [
      input.service,
      normalized.option?.toLowerCase() ?? 'hosted',
      'custom',
    ],
    createdAt: 'Just now',
    updatedAt: 'Just now',
  }
  writeCustomTemplates([...custom, template])
  return template
}

export async function cloneSuiteTemplate(
  sourceId: string,
  ownerEmail: string,
  ownerName: string
) {
  const source = getVisibleSuiteTemplate(sourceId, ownerEmail)
  if (!source) throw new Error('Template not found.')
  const custom = readCustomTemplates()
  const owner = normalizeEmail(ownerEmail)
  const names = new Set(
    custom
      .filter(
        (template) =>
          template.ownerEmail &&
          normalizeEmail(template.ownerEmail) === owner
      )
      .map((template) => template.name.toLowerCase())
  )
  let name = `${source.name} (my copy)`
  let index = 2
  while (names.has(name.toLowerCase())) {
    name = `${source.name} (my copy ${index})`
    index += 1
  }
  return createSuiteTemplate(
    {
      name,
      description: source.description,
      service: source.service,
      option: source.option,
      environment: source.environment,
      caseId: source.caseId,
      tags: [...source.tags, 'cloned'],
      defaults: structuredClone(source.defaults),
    },
    ownerEmail,
    ownerName
  )
}

export async function deleteSuiteTemplate(id: string, ownerEmail: string) {
  const owner = normalizeEmail(ownerEmail)
  const custom = readCustomTemplates()
  const target = custom.find(
    (template) =>
      template.id === id &&
      template.ownerEmail &&
      normalizeEmail(template.ownerEmail) === owner
  )
  if (!target) throw new Error('Custom template not found.')
  writeCustomTemplates(custom.filter((template) => template.id !== id))
}
