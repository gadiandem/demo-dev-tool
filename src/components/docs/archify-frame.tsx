import { ExternalLink, Network } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ArchifyFrameProps = {
  title: string
  description: string
  src: string
  height?: number
}

export function ArchifyFrame({
  title,
  description,
  src,
  height = 760,
}: ArchifyFrameProps) {
  return (
    <figure className='overflow-hidden rounded-2xl border bg-card shadow-sm'>
      <figcaption className='flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-start sm:justify-between'>
        <div className='max-w-3xl'>
          <div className='flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700'>
            <Network className='size-3.5' />
            Archify · interactive diagram
          </div>
          <div className='mt-1.5 text-base font-semibold'>{title}</div>
          <p className='mt-1 text-sm leading-relaxed text-muted-foreground'>
            {description}
          </p>
          <p className='mt-2 text-xs text-muted-foreground'>
            Interactive diagram · scroll inside the frame or open full screen for more detail.
          </p>
        </div>
        <Button asChild variant='outline' size='sm' className='shrink-0'>
          <a href={src} target='_blank' rel='noreferrer'>
            Open full screen
            <ExternalLink />
          </a>
        </Button>
      </figcaption>
      <iframe
        title={title}
        src={src}
        loading='lazy'
        allowFullScreen
        className='w-full bg-slate-50'
        style={{ height }}
      />
    </figure>
  )
}
