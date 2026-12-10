import { utils } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'

// The MAM Registration health check reads MouseHole's /state with this token.
// It is generated once and kept; nothing else uses it.
export const seedApiToken = sdk.setupOnInit(async (effects) => {
  const apiToken = await storeJson.read((s) => s.apiToken).const(effects)
  if (!apiToken) {
    await storeJson.merge(
      effects,
      { apiToken: utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 40 }) },
      { allowWriteAfterConst: true },
    )
  }
})
