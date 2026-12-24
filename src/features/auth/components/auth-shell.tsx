import * as React from 'react'
import { BrandLockup } from '@/components/brand'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

/**
 * Shared auth layout: one white page, one centered card, and brand-led header
 * above the form content. The title and description are optional by screen.
 */
export function AuthShell({
  description,
  showTitle = true,
  children,
}: {
  description?: string
  showTitle?: boolean
  children: React.ReactNode
}) {
  return (
    <main className='flex min-h-screen items-center justify-center bg-white p-4 text-slate-950 sm:p-8'>
      <div className='w-full max-w-md'>
        <Card className='border-slate-200 bg-white text-slate-950 shadow-xl shadow-slate-200/60'>
          <CardHeader className='items-center space-y-4 px-6 pb-4 pt-8 text-center sm:px-8'>
            <div className='flex justify-center'>
              <BrandLockup size='md' showEnvironment={false} />
            </div>
            {(showTitle || description) && (
              <div className='space-y-2'>
                {showTitle && (
                  <CardTitle className='text-2xl font-bold tracking-tight text-slate-950'>
                    Flocash Demo Tool
                  </CardTitle>
                )}
                {description && (
                  <CardDescription className='text-sm leading-relaxed text-slate-600'>
                    {description}
                  </CardDescription>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent className='px-6 pb-8 sm:px-8'>{children}</CardContent>
        </Card>
      </div>
    </main>
  )
}
