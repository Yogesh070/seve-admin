import { createFileRoute, redirect } from '@tanstack/react-router'
import { SignupPage } from '../components/SignupPage'
import { getSession } from '../lib/account-api'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    if (getSession()) throw redirect({ to: '/salon-profile' })
  },
  component: SignupPage,
})
