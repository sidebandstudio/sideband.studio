import {
  APPLICATION_FIELDS,
  validateApplication,
  type ApplicationValues,
} from '@/components/contact/form'
import { formRoute } from '@/lib/forms'

/**
 * The careers application. Each one is emailed to Ali Younes, who answers
 * the applicant from his own address.
 */
export const POST = formRoute({
  to: 'aldo@sideband.studio',
  labels: Object.fromEntries(
    APPLICATION_FIELDS.map((f) => [f.id, f.label]),
  ) as ApplicationValues,
  validate: validateApplication,
  subject: (v) => `New application: ${v.name}, ${v.role}`,
  intro: 'New application from the careers page on sideband.studio.',
})
