import type { ReactNode } from 'react'

import { getSession } from '@/lib/account-api'

export function InfoPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const back = getSession() ? '/salon-profile' : '/'

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-16 items-center border-b-4 border-gold bg-primary px-6">
        <a href={back} className="font-semibold tracking-wide text-white">
          SALON / <span className="text-gold">BOOK</span>
        </a>
      </header>
      <main className="mx-auto max-w-3xl p-6 sm:p-8">
        <h1 className="text-3xl text-primary">{title}</h1>
        <div className="mt-3 h-1 w-16 rounded bg-gold" />
        <div className="mt-6 space-y-3 text-sm leading-relaxed">{children}</div>
      </main>
    </div>
  )
}
