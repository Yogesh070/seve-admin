import { createFileRoute } from '@tanstack/react-router'

import { InfoPage } from '@/components/info-page'

export const Route = createFileRoute('/privacy')({
  component: PrivacyPage,
})

function PrivacyPage() {
  return (
    <InfoPage title="Privacy">
      <p>
        This preview keeps your account and salon profile in this browser.
        Passwords are stored as a hash on this device and are not sent to a
        server.
      </p>
      <p>
        Clearing this site's data in the browser removes the account and
        profile.
      </p>
    </InfoPage>
  )
}
