/** Facts about the app. */
export const APP_INFO = {
  /** From package.json, filled in when the app is built. */
  version: __APP_VERSION__,
  developer: 'Albany Buipe',
  website: 'isnaadinstitute.org',
  /** Each has its licence beside it in assets/fonts/. */
  fonts: [
    'Alkalami',
    'Amiri',
    'Aref Ruqaa',
    'Cormorant Garamond',
    'El Messiri',
    'IBM Plex Sans Arabic',
    'Katibeh',
    'Markazi Text',
    'Noto Kufi Arabic',
    'Noto Naskh Arabic',
    'Reem Kufi',
    'Ruwudu',
    'Scheherazade New',
  ],
} as const
