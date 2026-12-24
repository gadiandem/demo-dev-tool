export type SuiteService = 'ecom-v1' | 'ecom-v2'
export type EcomV2Option = 'NONE' | 'H2H' | '3DS'
export type SuiteTemplateScope = 'shared' | 'custom'

export type SuiteTemplateField =
  | 'environment'
  | 'merchantProfileId'
  | 'option'
  | 'orderId'
  | 'custom'
  | 'currency'
  | 'productName'
  | 'price'
  | 'quantity'
  | 'firstName'
  | 'lastName'
  | 'mobile'
  | 'email'

export type SuiteTemplateDefaults = Partial<
  Record<SuiteTemplateField, string>
>

export type SuiteTemplate = {
  id: string
  name: string
  description: string
  service: SuiteService
  option?: EcomV2Option
  environment: string
  caseId: string
  scope: SuiteTemplateScope
  ownerEmail: string | null
  ownerName: string
  tags: string[]
  defaults: SuiteTemplateDefaults
  createdAt: string
  updatedAt: string
}

export type CreateSuiteTemplateInput = {
  name: string
  description: string
  service: SuiteService
  option?: EcomV2Option
  environment: string
  caseId: string
  tags?: string[]
  defaults: SuiteTemplateDefaults
}
