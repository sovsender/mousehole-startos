export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Web Interface': 0,
  'The web interface is ready': 1,
  'The web interface is not ready': 2,
  'MAM Registration': 3,
  'Waiting for MouseHole to answer': 4,
  'Paste your MAM session cookie in the web interface': 5,
  'Waiting for the first contact with MAM': 6,
  'MAM could not be reached: ${error}': 7,
  'MAM has ${ip} (${as})': 8,
  'MAM allows one change an hour. MouseHole retries ${ip} (${as}) shortly.': 9,
  'MAM refused ${ip} (${as}): ${reason}': 10,

  // interfaces.ts
  'Paste your MAM session cookie and see what MouseHole last told MAM': 11,

  // actions/setPassword.ts
  'Set Password': 12,
  'Reset Password': 13,
  'Generate a new random password for the MouseHole web interface.': 14,
  'This replaces the current password. The old password stops working, and MouseHole restarts.': 15,
  'Web Interface Password': 16,
  'Use this password to sign in to the MouseHole web interface.': 17,

  // init/watchPassword.ts
  'Set a password before signing in to MouseHole': 18,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
