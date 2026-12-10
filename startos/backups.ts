import { sdk } from './sdk'

// The whole volume: MouseHole's state (with the MAM cookie) and store.json
// (the web interface password and the internal API token).
export const { createBackup, restoreInit } = sdk.setupBackups(
  async ({ effects }) => sdk.Backups.ofVolumes('main'),
)
