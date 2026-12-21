# Newbe - Agent Configuration

## Root Configuration

Inherits all behavior from `/AGENTS.md` at the monorepo root. Local rules extend or override the root file for this repository.

## Project Context

`newbe` is a Docusaurus-based static site served at [newbe.hagicode.com](https://newbe.hagicode.com).

## Working Directory

Run commands from `repos/newbe/`.

## Key Commands

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run typecheck
pnpm test
node --test tests/*.test.cjs
pnpm run check:registry
pnpm run test:registry
node scripts/convert-to-avif.mjs <file...>   # PNG/WebP/JPEG under src/assets -> AVIF next to the source
```

Requires Node.js 24+. `pnpm test` runs `vp test run` (the Vite+ test runner, after the Vite+ migration) and only picks up `src/**/*.test.{ts,tsx}`. The `node --test` suites (HagiLight integration, footer, image format and PWA icon checks) have no npm script and are not run by `pnpm test`. Other scripts: `pnpm run serve` (preview a built site), `pnpm run clear`, `pnpm run write-heading-ids`, `pnpm run write-translations`.

## Key Paths

- `docs/`: Docusaurus content; `docs/Mirrors/` is generated output
- `i18n/zh/`: Chinese translations
- `src/`: site customizations
- `tests/`: `node:test` suites (`*.test.cjs`) guarding the HagiLight plugin integration, footer, image format, PWA icon wiring and the ESA 404 strategy (`esa-not-found.test.cjs`)
- `tools/`: Python (Pipenv/invoke) mirror generator, with its own `unittest` tests in `tools/tests/` (modules import from `tools/`, so run from there, e.g. `python -m unittest discover -s tests`)
- `.github/workflows/`: `newbe-deploy-gh-pages.yml` (deploy) and `mirror-update.yml` (daily mirror regeneration that commits to `main`); `labeler.yml` (PR labeler)
- `docusaurus.config.mjs`: Docusaurus configuration (ESM; `@hagicode/hagilight-docusaurus` is ESM-only)
- `esa.jsonc`: Alibaba Cloud ESA build config (`installCommand` uses `pnpm install --frozen-lockfile`, output is `./build`). `assets.notFoundStrategy` must be `404Page` here and in `.github/gh-pages/esa.jsonc` (the copy the deploy workflow publishes), so a missing path answers 404 instead of `index.html`.

## Agent Guidelines

- Keep content in Markdown/MDX patterns following Docusaurus conventions.
- Production publishing is handled by GitHub Actions, not `docusaurus deploy`.
- Treat this as a static documentation site; avoid adding server-side logic.
- The footer, Google Analytics and 51LA, the promotion banner, SEO metadata and RSS come from `@hagicode/hagilight-docusaurus`; configure them through `hagilightDocusaurus()` in `docusaurus.config.mjs`, and put newbe's own footer links in `links.extraLinks`.
- Do not re-add `src/theme/Footer`, `themeConfig.footer`, `themeConfig.gtag` or a preset `gtag` option; they duplicate the plugin's footer and analytics.
- Run `pnpm run typecheck` to validate TypeScript before building.
- Do not hand-edit `docs/Mirrors/`; change the generator in `tools/` (or its definition JSON) and let `mirror-update` regenerate the pages. `build/` and `.docusaurus/` are gitignored output.
- Git: workflow form `local-hub-source-2way` (see `hagi:repo-workflow`). Commit on `main`, run `git pull --rebase origin main`, then `git push origin main` to the NAS hub. A bot also commits to GitHub's `main` (`mirror-update.yml`, daily), and `.gitea/workflows/sync-main-2way.yml` merges both ways every 30 minutes. After a relay conflict, merge GitHub's `main` into the clone, fix it, and push to `origin`. Never force-push, and never push to the GitHub remote yourself.

## Images

- Raster images are AVIF and live in `src/assets/` (`src/assets/images/`, `src/assets/img/`, ...), never in `static/`. A file under `static/` is published at a fixed address, so a client that cached it never sees a newer copy.
- Reference them through the build so the emitted name carries a content hash (`assets/images/x-<contenthash>.avif`): in Markdown `![alt](@site/src/assets/images/x.avif)`, in React/JS `import src from '@site/src/assets/images/x.avif'`. Do not write `<img src="/images/x.avif">` or `![](/images/x.avif)`; those point at `static/`.
- To add a PNG, WebP or JPEG: drop it under `src/assets/`, run `node scripts/convert-to-avif.mjs <file>` (needs `pnpm install`; it writes `x.avif` next to it and deletes the source).
- To add an animated GIF: sharp writes only still AVIF, so use ffmpeg (`ffmpeg -i x.gif -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libaom-av1 -crf 45 -b:v 0 -cpu-used 6 -pix_fmt yuv420p -an x.avif`) and place the result under `src/assets/` the same way.
- `tests/image-format.test.cjs` fails on a tracked PNG, WebP, JPEG or GIF, on any AVIF under `static/`, and on a bare `/images/...avif` reference.
- Exempt: `static/images/icons/` (favicons, manifest and tile icons are fixed-name PNG files). They are wired in `docusaurus.config.mjs` `headTags` (manifest, apple-touch-icon, PNG favicons, `msapplication-config`) and `tests/pwa-icons.test.cjs` checks the declared sizes. Also exempt: `static/img/docusaurus-social-card.jpg`, the Open Graph card (social crawlers need JPEG or PNG). Docusaurus inlines files under 10 KB as data URIs (accepted, e.g. `weixin_public.avif`).

## PostHog Events

Site events go through `src/lib/posthog-events.ts` (`captureSiteEvent`). It sends nothing when `window.posthog` is missing, the visitor has opted out, or the name is not in `SITE_POSTHOG_EVENTS`, and it never throws.

| Event | Fires when | Properties |
|-------|------------|------------|
| `download_mirror_clicked` | A mirror card's copy resolves (`handleCopy`), or a mirror is opened (`handleOpen`) | `mirror` (provider key), `action` (`copy` or `open`), `recommended` (boolean) |

- No event carries a URL, `fullUrl` or any URL text.
- Deduplication: `HagicodeAdBanner` and `HagicodeRecommendation` CTA links carry `gaEventAttributes`, so a click there can also produce hagilight's `cta_click`. Those links have no business event, so there is no double count. Mirror card buttons carry no `data-ga-*` marker, so `download_mirror_clicked` is their only record. Dashboards must not add `download_mirror_clicked` to `cta_click` counts.

## References

- `README.md`

## Package management

- The repository uses pnpm, pinned in `package.json` `packageManager`. Run `corepack enable` once, then `pnpm install`. `pnpm-lock.yaml` is the only lockfile; do not commit `package-lock.json`.
- Settings live in `pnpm-workspace.yaml`, including `overrides` (pinned patched transitive versions; pnpm 12 reads them from there, not from `package.json`). `allowBuilds` lists the dependencies whose install scripts may run (reviewed individually, `false` means reviewed and denied); review any new dependency that has an install script and add it there.
- A local registry mirror belongs in `~/.npmrc` only. Never commit a `registry=` line or a mirror URL; `pnpm run check:registry` (also run in CI) fails on any non-`registry.npmjs.org` `tarball` in the lockfile and on mirror hosts in tracked files.
- Undeclared imports fail under pnpm's strict layout: declare the package instead of hoisting it.
