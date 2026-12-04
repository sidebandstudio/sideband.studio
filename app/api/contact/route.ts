import {
  CONTACT_LABELS,
  STUDIO_EMAIL,
  validateContact,
} from '@/components/contact/form'
import { formRoute } from '@/lib/forms'

/** The contact form. Each message is emailed to the studio inbox. */
export const POST = formRoute({
  to: STUDIO_EMAIL,
  labels: CONTACT_LABELS,
  validate: validateContact,
  subject: (v) => `New message: ${v.name}`,
  intro: 'New message from the contact page on sideband.studio.',
})
