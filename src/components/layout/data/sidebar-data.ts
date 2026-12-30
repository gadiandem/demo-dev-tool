import {
  BookOpen,
  Bot,
  CalendarRange,
  FileText,
  Globe,
  History,
  Info,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Settings2,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  UserCog,
  Workflow,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Workspace',
      items: [
        { title: 'Overview', url: '/', icon: LayoutDashboard },
        { title: 'New run', url: '/runs/new', icon: PlusCircle },
        { title: 'Test results', url: '/runs', icon: History },
        { title: 'Checkout orders', url: '/checkouts', icon: ShoppingCart },
        { title: 'Test suites', url: '/suites', icon: ListChecks },
        { title: 'Workflows', url: '/workflows', icon: Workflow },
      ],
    },
    {
      title: 'Administration',
      items: [
        { title: 'Test case library', url: '/cases', icon: FileText },
        { title: 'Environments', url: '/admin/environments', icon: Globe },
        { title: 'Merchant profiles', url: '/admin/merchants', icon: Store },
        { title: 'System config', url: '/admin/system-config', icon: Settings2 },
        {
          title: 'Dynamic parameters',
          url: '/admin/dynamic-params',
          icon: SlidersHorizontal,
        },
        { title: 'Roles & permissions', url: '/admin/roles', icon: UserCog },
      ],
    },
    {
      title: 'Documentation',
      items: [
        { title: 'Wiki / user guide', url: '/wiki', icon: BookOpen },
        { title: 'About & architecture', url: '/about', icon: Info },
        { title: 'Release plan', url: '/release-plan', icon: CalendarRange },
      ],
    },
    {
      title: 'Assistance',
      items: [{ title: 'AI assistant', url: '/assistant', icon: Bot }],
    },
  ],
}
