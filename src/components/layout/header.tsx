import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Header({ className, fixed, children, ...props }: HeaderProps) {
  const [offset, setOffset] = useState(0)
  const [hidden, setHidden] = useState(false)
  const lastOffset = useRef(0)
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  useEffect(() => {
    const onScroll = () => {
      const current = Math.max(
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop,
        0
      )
      setOffset(current)

      const delta = current - lastOffset.current
      if (current <= 32) {
        setHidden(false)
        lastOffset.current = current
        return
      }
      if (delta > 8) {
        setHidden(true)
        lastOffset.current = current
      } else if (delta < -8) {
        setHidden(false)
        lastOffset.current = current
      }
    }

    lastOffset.current = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop
    setOffset(lastOffset.current)
    setHidden(false)
    onScroll()

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  const isHidden = Boolean(fixed && hidden)

  return (
    <header
      data-scroll-state={isHidden ? 'hidden' : 'visible'}
      aria-hidden={isHidden || undefined}
      inert={isHidden}
      className={cn(
        'z-50 h-16 shrink-0',
        fixed &&
          'peer/header sticky top-0 w-[inherit] bg-background/90 backdrop-blur-md transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none',
        offset > 10 && fixed ? 'shadow-sm' : 'shadow-none',
        isHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0',
        className
      )}
      {...props}
    >
      <div className='relative flex h-full items-center gap-3 p-4 sm:gap-4'>
        <SidebarTrigger variant='outline' className='max-md:scale-125' />
        <Separator orientation='vertical' className='h-6' />
        {children}
      </div>
    </header>
  )
}
