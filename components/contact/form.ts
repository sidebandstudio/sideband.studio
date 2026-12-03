// What the contact form and the careers application share.

/**
 * The Formspree form that forwards to the studio inbox. Both forms post here
 * and are told apart by `_subject`. Formspree's free plan takes 50
 * submissions a month in total and no file uploads.
 */
export const ENDPOINT = 'https://formspree.io/f/xkoperoj'
export const STUDIO_EMAIL = 'hello@sideband.studio'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const FIELD =
  'w-full rounded-inner border bg-sideband-surface-2 px-4 py-3 text-body text-sideband-text transition-colors duration-hover ease-standard placeholder:text-sideband-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-sideband-accent'
