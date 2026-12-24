import brandMark from '@/assets/brand/flocash-mark.png'
import wordmarkDark from '@/assets/brand/flocash-wordmark-dark.png'
import wordmarkLight from '@/assets/brand/flocash-wordmark-light.png'
import taglineDark from '@/assets/brand/flocash-tagline-dark.png'
import taglineLight from '@/assets/brand/flocash-tagline-light.png'
import { appEnvironment, appEnvironmentTone } from '@/config/environment'
import { cn } from '@/lib/utils'

type BrandSize = 'sm' | 'md' | 'lg'
type BrandSurface = 'light' | 'dark'

const markSize: Record<BrandSize, string> = {
  sm: 'h-8 w-auto',
  md: 'h-10 w-auto',
  lg: 'h-14 w-auto',
}

const wordmarkSize: Record<BrandSize, string> = {
  sm: 'h-4 w-auto',
  md: 'h-5 w-auto',
  lg: 'h-7 w-auto',
}

const gapSize: Record<BrandSize, string> = {
  sm: 'gap-1.5',
  md: 'gap-2.5',
  lg: 'gap-3',
}

const taglineSize: Record<BrandSize, string> = {
  sm: 'h-3.5 w-auto',
  md: 'h-[18px] w-auto',
  lg: 'h-6 w-auto',
}

const environmentBadgeSize: Record<BrandSize, string> = {
  sm: 'px-1.5 py-0.5 text-[8px]',
  md: 'px-1.5 py-0.5 text-[9px]',
  lg: 'px-2 py-1 text-[10px]',
}

export function BrandIcon({
  className,
  alt = 'FloCash',
}: {
  className?: string
  alt?: string
}) {
  return (
    <img
      src={brandMark}
      alt={alt}
      className={cn('shrink-0 object-contain', className)}
      draggable={false}
    />
  )
}

export function EnvironmentBadge({
  size = 'md',
  className,
}: {
  size?: BrandSize
  className?: string
}) {
  return (
    <span
      title={`Application environment: ${appEnvironment}`}
      className={cn(
        'inline-flex shrink-0 items-center rounded-md font-extrabold uppercase leading-none',
        environmentBadgeSize[size],
        appEnvironmentTone,
        className
      )}
    >
      {appEnvironment}
    </span>
  )
}

type BrandLockupProps = {
  className?: string
  surface?: BrandSurface
  size?: BrandSize
  showEnvironment?: boolean
  showTagline?: boolean
  hideTextOnCollapse?: boolean
}

/**
 * Reusable FloCash lockup: bird mark + wordmark + "Let your cash flow" tagline + environment badge.
 * Use BrandIcon alone for favicons or compact icon-only surfaces.
 */
export function BrandLockup({
  className,
  surface = 'light',
  size = 'md',
  showEnvironment = true,
  showTagline = true,
  hideTextOnCollapse = false,
}: BrandLockupProps) {
  return (
    <span className={cn('inline-flex items-center', gapSize[size], className)}>
      <BrandIcon alt='' className={markSize[size]} />
      <span
        className={cn(
          'flex min-w-0 flex-col',
          hideTextOnCollapse && 'group-data-[collapsible=icon]:hidden'
        )}
      >
        <span className='flex items-center gap-1.5'>
          <img
            src={surface === 'dark' ? wordmarkLight : wordmarkDark}
            alt='FloCash'
            className={cn('shrink-0', wordmarkSize[size])}
            draggable={false}
          />
          {showEnvironment && <EnvironmentBadge size={size} />}
        </span>
        {showTagline && (
          <img
            src={surface === 'dark' ? taglineLight : taglineDark}
            alt='Let your cash flow'
            className={cn('mt-0.5 shrink-0', taglineSize[size])}
            draggable={false}
          />
        )}
      </span>
    </span>
  )
}
