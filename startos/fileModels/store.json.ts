import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

// MouseHole reads its credentials from the environment, so they are kept here
// in plain text and passed to the daemon on start. Both are read reactively in
// main.ts: changing either restarts MouseHole.
const shape = z.looseObject({
  // The web interface password (MOUSEHOLE_AUTH_PASSWORD). Set by the Set
  // Password action; while unset, a critical task blocks the service.
  authPassword: z.string().optional().catch(undefined),
  // The API token (MOUSEHOLE_AUTH_TOKEN). Generated on init and used only by
  // the MAM Registration health check; never shown to the user.
  apiToken: z.string().optional().catch(undefined),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: './store.json' },
  shape,
)
