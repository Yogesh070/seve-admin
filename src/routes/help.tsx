import { createFileRoute } from '@tanstack/react-router'

import { InfoPage } from '@/components/info-page'

export const Route = createFileRoute('/help')({
  component: HelpPage,
})

function HelpPage() {
  return (
    <InfoPage title="Help & support">
      <p>Use the email and password from your salon account to log in.</p>
      <p>
        Profile edits stay a draft until you publish them. Customers keep seeing
        the last published salon while you work.
      </p>
      <p>
        Already a partner?{' '}
        <a className="text-primary underline" href="/login">
          Log in
        </a>
      </p>
    </InfoPage>
  )
}
