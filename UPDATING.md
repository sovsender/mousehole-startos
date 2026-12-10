# Updating the upstream version

The application is the upstream image `tmmrtn/mousehole` on Docker Hub, pinned by its semver tag. Upstream publishes the same version as a GitHub release of [t-mart/mousehole](https://github.com/t-mart/mousehole).

## Determining the upstream version

The pin is `dockerTag` in `startos/manifest/index.ts`. The latest release:

```bash
gh release view -R t-mart/mousehole --json tagName -q .tagName
curl -s "https://hub.docker.com/v2/repositories/tmmrtn/mousehole/tags?page_size=20" | jq -r '.results[].name'
```

Use the full `X.Y.Z` tag (never `latest`, `edge` or `pr-*`), and confirm it lists both `amd64` and `arm64`. Read the release's `CHANGELOG.md` entry for renamed or removed `MOUSEHOLE_*` environment variables and changes to `GET /state`, which `main.ts` reads.

## Applying the bump

Set `dockerTag` to `tmmrtn/mousehole:<X.Y.Z>` in `startos/manifest/index.ts`, and `version` to `<X.Y.Z>:0` in `startos/versions/current.ts`, with `releaseNotes` in all five locales.

## Releasing

Push `master` with the bumped `version`. The **Tag and Release** workflow publishes any `version` the registry in `REFERENCE_REGISTRY` does not have yet; a push that keeps the version publishes nothing. Keep `version` a quoted string literal, because the workflow reads it from the file's text.
