import { i18n } from './i18n'
import { sdk } from './sdk'
import { storeJson } from './fileModels/store.json'
import { loopbackHosts, stateDir, uiHostId, uiPort } from './utils'

// The subset of MouseHole's GET /state the MAM Registration check reads.
type MouseholeState = {
  hasCookie: boolean
  lastMamContact?:
    | {
        reached: true
        ip: string
        as: string
        ipUpdate?: { success: boolean; msg: string; httpStatus: number }
      }
    | { reached: false; error: { message: string } }
}

export const main = sdk.setupMain(async ({ effects }) => {
  const { authPassword, apiToken } =
    (await storeJson.read().const(effects)) ?? {}
  if (!apiToken)
    throw new Error('The API token is missing. Restart the service.')

  // MouseHole rejects any Host and, for changes, any Origin it does not know.
  // Behind StartOS's proxy its same-origin default cannot work (the browser is
  // on https, MouseHole sees http), so both lists are this interface's own
  // addresses a browser can use (.nonLocal: a link-local address's zone, such
  // as %3, is not a valid URL), re-read whenever they change, plus loopback for
  // the health check. No other service's address is ever added.
  const host = await sdk.host.getOwn(effects, uiHostId).const()
  const urls =
    Object.values(host?.bindings ?? {})
      .flatMap((b) => Object.values(b.interfaces))
      .find((i) => i.id === 'ui')
      ?.addressInfo.nonLocal.format('url') ?? []
  const allowedHosts = [
    ...new Set([...loopbackHosts, ...urls.map((u) => u.host)]),
  ]
  const allowedOrigins = [
    ...new Set([`http://localhost:${uiPort}`, ...urls.map((u) => u.origin)]),
  ]

  const env: Record<string, string> = {
    MOUSEHOLE_PORT: String(uiPort),
    MOUSEHOLE_STATE_DIR_PATH: stateDir,
    MOUSEHOLE_ALLOWED_HOSTS: allowedHosts.join(','),
    MOUSEHOLE_ALLOWED_ORIGINS: allowedOrigins.join(','),
    MOUSEHOLE_AUTH_TOKEN: apiToken,
  }
  // While unset, the critical Set Password task keeps the service from
  // starting; without it MouseHole would refuse browser logins anyway.
  if (authPassword) env.MOUSEHOLE_AUTH_PASSWORD = authPassword

  const stateUrl = `http://localhost:${uiPort}/state`

  return sdk.Daemons.of(effects)
    .addDaemon('mousehole', {
      subcontainer: await sdk.SubContainer.of(
        effects,
        { imageId: 'mousehole' },
        sdk.Mounts.of().mountVolume({
          volume: sdk.volumes.main,
          subpath: 'state',
          mountpoint: stateDir,
          readonly: false,
        }),
        'mousehole',
      ),
      exec: { command: sdk.useEntrypoint(), env },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://localhost:${uiPort}/health`,
            {
              accept: (r) => r.ok,
              successMessage: i18n('The web interface is ready'),
              errorMessage: i18n('The web interface is not ready'),
            },
          ),
      },
      requires: [],
    })
    .addHealthCheck('mam', {
      ready: {
        display: i18n('MAM Registration'),
        fn: async () => {
          let state: MouseholeState
          try {
            const res = await fetch(stateUrl, {
              headers: { Authorization: `Bearer ${apiToken}` },
              signal: AbortSignal.timeout(10_000),
            })
            if (!res.ok) throw new Error(String(res.status))
            state = (await res.json()) as MouseholeState
          } catch {
            return {
              result: 'loading' as const,
              message: i18n('Waiting for MouseHole to answer'),
            }
          }
          if (!state.hasCookie) {
            return {
              result: 'loading' as const,
              message: i18n(
                'Paste your MAM session cookie in the web interface',
              ),
            }
          }
          const contact = state.lastMamContact
          if (!contact) {
            return {
              result: 'loading' as const,
              message: i18n('Waiting for the first contact with MAM'),
            }
          }
          if (!contact.reached) {
            return {
              result: 'failure' as const,
              message: i18n('MAM could not be reached: ${error}', {
                error: contact.error.message,
              }),
            }
          }
          const update = contact.ipUpdate
          if (update?.success) {
            return {
              result: 'success' as const,
              message: i18n('MAM has ${ip} (${as})', {
                ip: contact.ip,
                as: contact.as,
              }),
            }
          }
          if (update?.httpStatus === 429) {
            return {
              result: 'loading' as const,
              message: i18n(
                'MAM allows one change an hour. MouseHole retries ${ip} (${as}) shortly.',
                { ip: contact.ip, as: contact.as },
              ),
            }
          }
          return {
            result: 'failure' as const,
            message: i18n('MAM refused ${ip} (${as}): ${reason}', {
              ip: contact.ip,
              as: contact.as,
              reason: update?.msg ?? '',
            }),
          }
        },
      },
      requires: ['mousehole'],
    })
})
