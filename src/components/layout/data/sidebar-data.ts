import {
  BookOpen,
  Bot,
  Cpu,
  FileText,
  Globe,
  History,
  Info,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  UserCog,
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
        { title: 'Suites', url: '/suites', icon: ListChecks },
        { title: 'Runtime blueprint', url: '/runtime', icon: Cpu },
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
        { title: 'Access & OAuth2', url: '/access', icon: ShieldCheck },
      ],
    },
    {
      title: 'Documentation',
      items: [
        { title: 'Wiki / user guide', url: '/wiki', icon: BookOpen },
        { title: 'About & architecture', url: '/about', icon: Info },
      ],
    },
    {
      title: 'Assistance',
      items: [{ title: 'AI assistant', url: '/assistant', icon: Bot }],
    },
  ],
}
