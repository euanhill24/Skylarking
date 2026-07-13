# Skylarking — Codebase Review (July 2026)

## Critical: the application source was never pushed

The README describes `src/app/`, `src/components/`, `src/lib/` (scraper, boids,
wheel math), `src/data/`, `supabase/migrations/`, and `.github/workflows/` — but
**none of these directories exist in the repository**. Only configuration files,
`package.json`, and `public/` assets were committed:

```
.env.local.example  README.md  eslint.config.mjs  next.config.ts
package.json  package-lock.json  postcss.config.mjs  public/
tailwind.config.ts  tsconfig.json  vercel.json
```

Nothing in `.gitignore` excludes `src/` or `supabase/`, so this looks like the
initial `git add` simply missed them. **Until they are pushed, the app exists
only on the machine that created it** — a disk failure or fresh clone loses it,
and `npm run build` fails in CI/Vercel because there is no app to build.

**Fix (from the machine that has the code):**

```bash
git add src supabase .github
git status          # confirm the tasting wheel, scraper, migrations are staged
git commit -m "Add application source, migrations, and workflows"
git push
```

## Other findings

1. **README corruption** — the file ends with a mangled duplicate heading
   (`#   S k y l a r k i n g`), likely a Windows editor artifact. Fixed in this
   branch.

2. **`tailwind.config.ts` is dead config** — Tailwind v4 is CSS-configured via
   `@theme` in `globals.css` (the file even says so). Keeping a second copy of
   the design tokens in TS guarantees drift. Either delete it or make it the
   single source of truth by importing its values into CSS generation.

3. **Secrets hygiene is good** — `.env*` ignored with an `.example` committed,
   service-role key kept server-side. Keep the service-role key out of any
   `NEXT_PUBLIC_` variable when the source lands.

4. **No CI on the repo today** — the README mentions a daily scraper workflow
   and CI, but `.github/` was not committed (see the critical finding). When it
   lands, add a plain `next build` + `eslint` check on PRs so a missing-source
   regression like this is caught immediately.

5. **Image domains** — `next.config.ts` allows `*.supabase.co/storage/...` and
   `cdn.shopify.com/s/files/**`. Pin the Supabase hostname to your project ref
   (`<ref>.supabase.co`) so arbitrary Supabase projects can't be used as an
   image proxy through your site.

6. **Dependency posture** — Next 16 / React 19 / Tailwind 4 are current; the
   only D3 packages included are the four actually needed for the wheel
   (`d3-shape`, `d3-scale`, `d3-color`, `d3-interpolate`) rather than all of
   D3, which is the right call. `supabase` CLI as a devDependency is heavy but
   convenient; consider `npx supabase` instead.

## The tasting experience

The centrepiece request — a much better, visually stunning coffee tasting flow —
is covered in depth in [`TASTING_REDESIGN.md`](./TASTING_REDESIGN.md), with a
working self-contained prototype in
[`prototypes/tasting-flow.html`](../prototypes/tasting-flow.html).
