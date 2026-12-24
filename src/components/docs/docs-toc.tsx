export type DocsTocItem = {
  id: string
  label: string
}

export function DocsToc({ items }: { items: DocsTocItem[] }) {
  return (
    <nav aria-label='Page sections' className='rounded-2xl border bg-card p-4'>
      <div className='text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground'>
        On this page
      </div>
      <ul className='mt-3 space-y-1.5 text-sm'>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className='block rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
