// What the contact form and the careers application share, in the browser
// and in the API routes that receive them (app/api/contact, app/api/apply).

export const STUDIO_EMAIL = 'hello@sideband.studio'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MIN_MESSAGE = 10

// Anything with a dotted host in it: a full URL or a bare github.com/name.
const LINK_PATTERN = /[a-z0-9-]+\.[a-z]{2,}/i

/**
 * What an applicant may attach. The files travel in the request and leave as
 * attachments on the notification email. Vercel refuses a request over
 * 4.5 MB, so together they stay under 4.
 */
export const MAX_FILES = 3
export const MAX_FILE_BYTES = 4 * 1024 * 1024
/** The endings a file may have, and the type each is emailed as. */
export const FILE_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx':
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain',
  '.rtf': 'application/rtf',
  '.md': 'text/markdown',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
}

/** The type a file is emailed as, or nothing when its ending is not allowed. */
export function fileType(name: string): string | undefined {
  const ending = Object.keys(FILE_TYPES).find((type) =>
    name.toLowerCase().endsWith(type),
  )
  return ending && FILE_TYPES[ending]
}

/** What the checks need to know about a file, in the browser or the API. */
export interface Upload {
  name: string
  size: number
}

/** "182 KB" or "1.4 MB". */
export function fileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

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
    hint: 'A project, an idea or a skill you’d like to share.',
  },
  {
    id: 'links',
    label: 'Links to your work',
    rows: 3,
    wide: true,
    hint: 'Portfolio, GitHub or LinkedIn.',
  },
  {
    id: 'message',
    label: 'About you',
    rows: 6,
    wide: true,
    hint: `What have you made? What brought you here? Use at least ${MIN_MESSAGE} characters.`,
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

export function validateFiles(files: Upload[]): string | undefined {
  if (files.length > MAX_FILES) return `Attach ${MAX_FILES} files or fewer.`
  if (!files.every((file) => fileType(file.name)))
    return 'Attach PDF, Word, text or image files only.'
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_FILE_BYTES)
    return 'Keep your files under 4 MB total.'
}

/** An applicant shows their work with a link, a file, or both. */
export function validateApplication(
  values: ApplicationValues,
  files: Upload[] = [],
): Errors<ApplicationValues> & { files?: string } {
  const errors: Errors<ApplicationValues> & { files?: string } = {}
  checkSender(values, errors)
  if (!values.role.trim()) errors.role = 'Tell us what you want to work on.'
  if (!LINK_PATTERN.test(values.links) && files.length === 0)
    errors.links = 'Add a link to your work or attach a file.'
  const fileError = validateFiles(files)
  if (fileError) errors.files = fileError
  if (values.message.trim().length < MIN_MESSAGE)
    errors.message = `Write at least ${MIN_MESSAGE} characters.`
  return errors
}
