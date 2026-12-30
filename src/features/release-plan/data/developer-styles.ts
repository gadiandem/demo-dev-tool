import type { DeveloperId } from '../schemas'

export const developerStyles: Record<
  DeveloperId,
  {
    accentBorder: string
    headerTint: string
    avatar: string
    badge: string
    dot: string
  }
> = {
  huy: {
    accentBorder: 'border-t-sky-400',
    headerTint: 'bg-sky-50/70',
    avatar: 'bg-sky-100 text-sky-700',
    badge: 'border-sky-200 bg-sky-50 text-sky-700',
    dot: 'bg-sky-500',
  },
  quan: {
    accentBorder: 'border-t-emerald-400',
    headerTint: 'bg-emerald-50/70',
    avatar: 'bg-emerald-100 text-emerald-700',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  kamoza: {
    accentBorder: 'border-t-violet-400',
    headerTint: 'bg-violet-50/70',
    avatar: 'bg-violet-100 text-violet-700',
    badge: 'border-violet-200 bg-violet-50 text-violet-700',
    dot: 'bg-violet-500',
  },
}
