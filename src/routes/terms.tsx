import { createFileRoute } from '@tanstack/react-router'

import { InfoPage } from '@/components/info-page'

export const Route = createFileRoute('/terms')({
  component: TermsPage,
})

function TermsPage() {
  return (
    <InfoPage title="Terms of Service">
      <p>
        Salon / Book Business is a preview for salon owners. You are responsible
        for the profile details you publish, including opening hours and contact
        information.
      </p>
      <p>
        The published salon page shows the last version you chose to make live.
      </p>
    </InfoPage>
  )
}
