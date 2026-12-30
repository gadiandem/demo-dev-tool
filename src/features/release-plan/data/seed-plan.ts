import type { ReleasePlan } from '../schemas'

/**
 * Baseline delivery plan grouped by screen. Every developer starts with two
 * research days (04–05 Jan 2027); fullstack implementation starts 06 Jan 2027.
 */
export const seedReleasePlan: ReleasePlan = {
  version: 5,
  developers: [
    {
      id: 'huy',
      name: 'Huy',
      role: 'Administration menu screens',
    },
    {
      id: 'quan',
      name: 'Quan',
      role: 'New run · Test results · Checkout orders · Test suites',
    },
    {
      id: 'kamoza',
      name: 'Kamoza',
      role: 'Workflows · Wiki / user guide · About & architecture',
    },
  ],
  tasks: [
    {
      id: 'plan-huy-research',
      title: 'Research system, brief & technology',
      function: 'Research',
      description:
        'Two-day team research: map the system, requirements and stack, then agree the shared fullstack conventions for each screen package.',
      scope: 'Fullstack',
      startDate: '2027-01-04',
      endDate: '2027-01-05',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-huy-test-case-library',
      title: 'Screen: Test case library',
      function: 'Test case library',
      description:
        'Fullstack Administration screen package: case search/filter, visibility, version history, create/edit flows and related results.',
      scope: 'Fullstack',
      startDate: '2027-01-06',
      endDate: '2027-01-07',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-huy-environments',
      title: 'Screen: Environments',
      function: 'Environments',
      description:
        'Fullstack Administration screen package: environment registry, allowed services, risk/status rules and environment selector data.',
      scope: 'Fullstack',
      startDate: '2027-01-08',
      endDate: '2027-01-08',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-huy-merchant-profiles',
      title: 'Screen: Merchant profiles',
      function: 'Merchant profiles',
      description:
        'Fullstack Administration screen package: account-owned merchant profiles, service/environment matching, Active status and CRUD.',
      scope: 'Fullstack',
      startDate: '2027-01-11',
      endDate: '2027-01-11',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-huy-system-config',
      title: 'Screen: System config',
      function: 'System config',
      description:
        'Fullstack Administration screen package: environment-scoped dynamic config, static values and secret-safe configuration editing.',
      scope: 'Fullstack',
      startDate: '2027-01-12',
      endDate: '2027-01-13',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-huy-dynamic-parameters',
      title: 'Screen: Dynamic parameters',
      function: 'Dynamic parameters',
      description:
        'Fullstack Administration screen package: flocash_category dictionary CRUD, validation, search, pagination and active/order rules.',
      scope: 'Fullstack',
      startDate: '2027-01-14',
      endDate: '2027-01-14',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-huy-roles-permissions',
      title: 'Screen: Roles & permissions',
      function: 'Roles & permissions',
      description:
        'Fullstack Administration screen package: account × environment × service × feature scope matrix and permission-aware access rules.',
      scope: 'Fullstack',
      startDate: '2027-01-15',
      endDate: '2027-01-15',
      status: 'planned',
      developerId: 'huy',
    },
    {
      id: 'plan-quan-research',
      title: 'Research Ecom V1/V2 checkout & result flows',
      function: 'Research',
      description:
        'Two-day research: map Ecom V1 hosted and Ecom V2 NONE/H2H/3DS flows, run inputs, result states and reusable suite requirements.',
      scope: 'Fullstack',
      startDate: '2027-01-04',
      endDate: '2027-01-05',
      status: 'planned',
      developerId: 'quan',
    },
    {
      id: 'plan-quan-new-run',
      title: 'Screen: New run',
      function: 'New run',
      description:
        'Fullstack screen package: Ecom V1 hosted and Ecom V2 REST run builder, scoped credentials, request defaults, validation and run simulation.',
      scope: 'Fullstack',
      startDate: '2027-01-06',
      endDate: '2027-01-07',
      status: 'planned',
      developerId: 'quan',
    },
    {
      id: 'plan-quan-test-results',
      title: 'Screen: Test results',
      function: 'Test results',
      description:
        'Fullstack screen package: result history, filters, classifications, assertions/evidence, run detail and read-only workflow snapshots.',
      scope: 'Fullstack',
      startDate: '2027-01-08',
      endDate: '2027-01-11',
      status: 'planned',
      developerId: 'quan',
    },
    {
      id: 'plan-quan-checkout-orders',
      title: 'Screen: Checkout orders',
      function: 'Checkout orders',
      description:
        'Fullstack screen package: unified Ecom checkout-order register, service-aware columns, filters, detail dialog and order creation from runs.',
      scope: 'Fullstack',
      startDate: '2027-01-12',
      endDate: '2027-01-13',
      status: 'planned',
      developerId: 'quan',
    },
    {
      id: 'plan-quan-test-suites',
      title: 'Screen: Test suites',
      function: 'Test suites',
      description:
        'Fullstack screen package: shared and owner-private suite templates, save/clone/use/delete flows, prefill for New run and template library.',
      scope: 'Fullstack',
      startDate: '2027-01-14',
      endDate: '2027-01-15',
      status: 'planned',
      developerId: 'quan',
    },
    {
      id: 'plan-kamoza-research',
      title: 'Research workflows, wiki & architecture scope',
      function: 'Research',
      description:
        'Two-day research: map workflow graph requirements, user-guide structure, architecture references and the visual conventions for three screens.',
      scope: 'Fullstack',
      startDate: '2027-01-04',
      endDate: '2027-01-05',
      status: 'planned',
      developerId: 'kamoza',
    },
    {
      id: 'plan-kamoza-workflows',
      title: 'Screen: Workflows',
      function: 'Workflows',
      description:
        'Fullstack screen package: action-only workflow graphs, designer canvas, collapsible Palette/Step editor, run/step controls and snapshots.',
      scope: 'Fullstack',
      startDate: '2027-01-06',
      endDate: '2027-01-08',
      status: 'planned',
      developerId: 'kamoza',
    },
    {
      id: 'plan-kamoza-wiki',
      title: 'Screen: Wiki / user guide',
      function: 'Wiki / user guide',
      description:
        'Fullstack screen package: role-based onboarding, feature map, run flow, FAQs, result guidance and searchable documentation navigation.',
      scope: 'Fullstack',
      startDate: '2027-01-11',
      endDate: '2027-01-12',
      status: 'planned',
      developerId: 'kamoza',
    },
    {
      id: 'plan-kamoza-about',
      title: 'Screen: About & architecture',
      function: 'About & architecture',
      description:
        'Fullstack screen package: as-built/target architecture diagrams, legacy flow mapping, result classification reference and delivery guardrails.',
      scope: 'Fullstack',
      startDate: '2027-01-13',
      endDate: '2027-01-14',
      status: 'planned',
      developerId: 'kamoza',
    },
  ],
}
