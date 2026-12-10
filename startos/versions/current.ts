import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.6.0:0',
  releaseNotes: {
    en_US: 'Initial release for StartOS, packaging MouseHole 0.6.0.',
    es_ES: 'Lanzamiento inicial para StartOS, con MouseHole 0.6.0.',
    de_DE: 'Erstveröffentlichung für StartOS mit MouseHole 0.6.0.',
    pl_PL: 'Pierwsze wydanie dla StartOS z MouseHole 0.6.0.',
    fr_FR: 'Version initiale pour StartOS, avec MouseHole 0.6.0.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
