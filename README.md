<p align="center">
  <img src="icon.svg" alt="MouseHole Logo" width="21%">
</p>

# MouseHole on StartOS

> Everything not listed in this document should behave the same as upstream MouseHole.
> If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section of
> `instructions.md` for links.

[MouseHole](https://github.com/t-mart/mousehole) keeps a MyAnonamouse (MAM) seedbox address current. Every five minutes it calls MAM's Dynamic Seedbox API (`https://t.myanonamouse.net/json/dynamicSeedbox.php`) with the user's `mam_id` session cookie, so MAM accepts announces from whatever address the service is seen from. On StartOS it is meant to share an outbound gateway (typically a VPN) with a torrent client, so the address it registers is the client's.

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

| Property      | Value                                                       |
| ------------- | ----------------------------------------------------------- |
| Image         | `tmmrtn/mousehole` (upstream's own, Docker Hub), unmodified |
| Architectures | x86_64, aarch64                                             |
| Entrypoint    | upstream's (`bun run src/index.ts`)                         |
| Subcontainer  | `mousehole`, one daemon                                     |

The daemon gets its whole configuration from environment variables set by `main.ts`:

| Variable                    | Value                                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| `MOUSEHOLE_PORT`            | `5010`                                                                                   |
| `MOUSEHOLE_STATE_DIR_PATH`  | `/var/lib/mousehole`                                                                     |
| `MOUSEHOLE_AUTH_PASSWORD`   | `authPassword` from `store.json`, once set                                               |
| `MOUSEHOLE_AUTH_TOKEN`      | `apiToken` from `store.json`                                                             |
| `MOUSEHOLE_ALLOWED_HOSTS`   | `localhost`, `127.0.0.1`, `[::1]`, and the `host` of every address of the `ui` interface |
| `MOUSEHOLE_ALLOWED_ORIGINS` | `http://localhost:5010` and the origin of every address of the `ui` interface            |

Everything else keeps upstream's default, including the five-minute update interval and session cookies without the `Secure` flag (StartOS also serves plain-HTTP LAN addresses).

## Volume and Data Layout

| Volume | Path in volume | Mount point          | Contents                                                                                    |
| ------ | -------------- | -------------------- | ------------------------------------------------------------------------------------------- |
| `main` | `state/`       | `/var/lib/mousehole` | MouseHole's state file: the MAM cookie in plain text, the last MAM contact, address history |
| `main` | `store.json`   | not mounted          | The package's store (below)                                                                 |

## File Models

`store.json` (`z.looseObject`):

| Field          | Written by                  | Purpose                                                                                   |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------- |
| `authPassword` | Set Password action         | The web interface password, in plain text because MouseHole reads it from the environment |
| `apiToken`     | init (`seedApiToken`), once | Bearer token for `GET /state`, used only by the MAM Registration health check             |

`main.ts` reads both reactively, so changing either restarts MouseHole.

## Dependencies

None. MouseHole needs to reach `t.myanonamouse.net`, through the gateway chosen on its **Outbound Traffic** tab. Nothing checks that this is the torrent client's gateway; if it is not, MAM either registers the wrong address or answers "ASN mismatch" for an ASN-locked session.

## Network Access and Interfaces

| Interface     | Id   | Port | Protocol | Purpose                                    |
| ------------- | ---- | ---- | -------- | ------------------------------------------ |
| Web Interface | `ui` | 5010 | HTTP     | Web UI and API (cookie, state, Update Now) |

MouseHole checks every request's `Host` against `MOUSEHOLE_ALLOWED_HOSTS` (403 `host-not-allowed` otherwise) and every changing request's `Origin` against `MOUSEHOLE_ALLOWED_ORIGINS` (403 `origin-not-allowed`). Its same-origin default cannot work behind StartOS's TLS proxy, so `main.ts` lists the interface's own addresses that a browser can use (`addressInfo.nonLocal.format('url')`: no loopback, IPv6 link-local or bridge address; a link-local address's zone, such as `%3`, is not a valid URL and makes `format('url')` throw), read with `.const()`: adding or removing an address, such as a domain, restarts MouseHole with the new lists. No other service's address is listed.

## Installation and First-Run Flow

1. On install, init generates `apiToken` and raises the critical **Set Password** task. The service cannot start until it is done.
2. The user runs **Set Password**, sets **Outbound Traffic** to the torrent client's gateway, and starts the service.
3. The user signs in and pastes a `mam_id` cookie from an ASN- or IP-locked MAM session that may set the Dynamic Seedbox. MouseHole calls MAM at once and every five minutes after.

Without a password MouseHole answers browser requests with `auth-not-configured`, so the interface is closed until step 2.

## Actions

| Action       | Id             | Notes                                                                                                                                                                  |
| ------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Set Password | `set-password` | Generates a 32-character password, stores it, and shows it masked. Named **Reset Password** once one exists, with a confirmation; MouseHole restarts with the new one. |

## Tasks

| Task         | Severity | When                                     |
| ------------ | -------- | ---------------------------------------- |
| Set Password | critical | While `store.json` has no `authPassword` |

## Health Checks

| Check            | Probe                                          | Meaning                                                                                                                                                                                                                                                                      |
| ---------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web Interface    | `GET http://localhost:5010/health` returns 2xx | The server is up                                                                                                                                                                                                                                                             |
| MAM Registration | `GET /state` with the API token                | Success: MAM accepted the address (`ipUpdate.success`), shown with its AS name. Loading: no cookie yet, no contact yet, or 429 (MAM allows one change an hour). Failure: MAM unreachable, or MAM refused (403), with MAM's message, such as "Invalid session - ASN mismatch" |

## Backups and Restore

The whole `main` volume is backed up: the MAM cookie, MouseHole's history, the password and the API token. After a restore MouseHole resumes with the saved cookie. If MAM no longer accepts it, paste a fresh cookie.

## Limitations and Differences

1. The MAM cookie and the web interface password are stored in plain text in the service's data and its backups.
2. MouseHole registers the address it is seen from. That is the torrent client's address only if both use the same outbound gateway.
3. The interval, timeouts, session length and the `Secure` cookie flag are not configurable.

---

## Quick Reference for AI Consumers

```yaml
package_id: 'mousehole'
image: 'tmmrtn/mousehole'
architectures: ['x86_64', 'aarch64']
subcontainers: ['mousehole']
volumes:
  main:
    'state/': '/var/lib/mousehole (MouseHole state, MAM cookie)'
    'store.json': 'authPassword, apiToken'
file_models: ['store.json']
startos_managed_env_vars:
  - MOUSEHOLE_PORT
  - MOUSEHOLE_STATE_DIR_PATH
  - MOUSEHOLE_AUTH_PASSWORD
  - MOUSEHOLE_AUTH_TOKEN
  - MOUSEHOLE_ALLOWED_HOSTS
  - MOUSEHOLE_ALLOWED_ORIGINS
dependencies: []
interfaces:
  ui: { port: 5010, protocol: http, type: ui }
actions: ['set-password']
tasks: ['set-password (critical, until a password is set)']
health_checks: ['Web Interface', 'MAM Registration']
```
