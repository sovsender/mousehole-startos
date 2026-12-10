# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Never set `MOUSEHOLE_ALLOWED_HOSTS` or `MOUSEHOLE_ALLOWED_ORIGINS` to `*`, and never disable auth.** It would fix any "host not allowed" report, but the web UI holds the MAM cookie; add the missing address source in `main.ts` instead.
- **`main.ts` reads `GET /state` for the MAM Registration check.** On an upstream bump, compare its shape with upstream's `docs/API.md`.
