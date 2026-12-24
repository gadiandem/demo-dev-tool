import { getProduct, testCases } from '@/services/demo/mock-db'

export function getSuiteProductName(service: string) {
  return getProduct(service)?.name ?? service
}

export function getSuiteCaseName(caseId: string) {
  return (
    testCases.find((testCase) => testCase.id === caseId)?.name ??
    'Case not found'
  )
}
