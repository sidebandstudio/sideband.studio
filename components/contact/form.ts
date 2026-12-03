// What the contact form and the careers application share, in the browser
// and in the API routes that receive them (app/api/contact, app/api/apply).

export const STUDIO_EMAIL = 'hello@sideband.studio'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MIN_MESSAGE = 10

// Anything with a dotted host in it: a full URL or a bare github.com/name.
const LINK_PATTERN = /[a-z0-9-]+\.[a-z]{2,}/i

export const FIELD =
  'w-full rounded-inner border bg-sideband-surface-2 px-4 py-3 text-body text-sideband-text transition-colors duration-hover ease-standard placeholder:text-sideband-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-sideband-accent'

/**
 * The careers application's fields, in order. The labels are also the ones
 * the notification email uses. `rows` makes the field a textarea. `wide`
 * spans both columns.
 */
export const APPLICATION_FIELDS = [
  { id: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    id: 'role',
    label: 'What you want to work on',
    type: 'text',
    wide: true,
    hint: 'A role, a product, or a skill you bring.',
  },
  {
    id: 'links',
    label: 'Links to your work',
    rows: 3,
    wide: true,
    hint: 'Resume, portfolio, GitHub or LinkedIn. At least one link.',
  },
  {
    id: 'message',
    label: 'About you',
    rows: 6,
    wide: true,
    hint: `What you have built and why Sideband. At least ${MIN_MESSAGE} characters.`,
  },
] as const

export const CONTACT_LABELS = {
  name: 'Name',
  email: 'Email',
  message: 'Message',
}

export type ContactValues = Record<keyof typeof CONTACT_LABELS, string>
export type ApplicationValues = Record<
  (typeof APPLICATION_FIELDS)[number]['id'],
  string
>
type Errors<V> = Partial<Record<keyof V, string>>

function checkSender(
  values: { name: string; email: string },
  errors: Errors<{ name: string; email: string }>,
) {
  if (!values.name.trim()) errors.name = 'Enter your name.'
  if (!values.email.trim()) errors.email = 'Enter your email address.'
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Enter an email address like name@example.com.'
}

export function validateContact(values: ContactValues): Errors<ContactValues> {
  const errors: Errors<ContactValues> = {}
  checkSender(values, errors)
  if (values.message.trim().length < MIN_MESSAGE)
    errors.message = `Write at least ${MIN_MESSAGE} characters.`
  return errors
}

export function validateApplication(
  values: ApplicationValues,
): Errors<ApplicationValues> {
  const errors: Errors<ApplicationValues> = {}
  checkSender(values, errors)
  if (!values.role.trim()) errors.role = 'Say what you want to work on.'
  if (!LINK_PATTERN.test(values.links))
    errors.links = 'Add at least one link to your work.'
  if (values.message.trim().length < MIN_MESSAGE)
    errors.message = `Write at least ${MIN_MESSAGE} characters.`
  return errors
}
