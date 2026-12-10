import { utils } from '@start9labs/start-sdk'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'

export const setPassword = sdk.Action.withoutInput(
  'set-password',
  async ({ effects }) => {
    const alreadySet = !!(await storeJson
      .read((s) => s.authPassword)
      .const(effects))
    return {
      name: alreadySet ? i18n('Reset Password') : i18n('Set Password'),
      description: i18n(
        'Generate a new random password for the MouseHole web interface.',
      ),
      warning: alreadySet
        ? i18n(
            'This replaces the current password. The old password stops working, and MouseHole restarts.',
          )
        : null,
      allowedStatuses: 'any',
      group: null,
      visibility: 'enabled',
    }
  },
  async ({ effects }) => {
    const authPassword = utils.getDefaultString({
      charset: 'a-z,A-Z,0-9',
      len: 32,
    })
    // main.ts reads the password reactively and passes it to MouseHole as
    // MOUSEHOLE_AUTH_PASSWORD, so storing it restarts MouseHole with it.
    await storeJson.merge(effects, { authPassword })

    return {
      version: '1',
      title: i18n('Web Interface Password'),
      message: i18n(
        'Use this password to sign in to the MouseHole web interface.',
      ),
      result: {
        type: 'single',
        value: authPassword,
        masked: true,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
