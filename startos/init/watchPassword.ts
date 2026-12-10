import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { setPassword } from '../actions/setPassword'
import { storeJson } from '../fileModels/store.json'

// Without a password MouseHole refuses every browser request
// ("auth-not-configured"), so the service is closed until the user sets one.
export const watchPassword = sdk.setupOnInit(async (effects) => {
  const authPassword = await storeJson
    .read((s) => s.authPassword)
    .const(effects)
  if (!authPassword) {
    await sdk.action.createOwnTask(effects, setPassword, 'critical', {
      reason: i18n('Set a password before signing in to MouseHole'),
    })
  }
})
