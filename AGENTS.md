# AGENTS.md

## Project Overview

This is the source for a personal portfolio and blog site for `ndo.dev`.

The app is built with TanStack Start, React, Vite, Tailwind CSS, MDX, and Content Collections. It deploys to Cloudflare Workers via the Cloudflare Vite plugin and Wrangler.

The site should stay static, lean, and fast. Blog content lives in this repository as MDX and is processed at build time; do not add runtime filesystem reads for blog content.

## Core Stack

- TanStack Start for the app/runtime framework.
- TanStack Router for file-based routing in `src/routes`.
- React 19 for UI.
- Vite 8 for build tooling.
- Tailwind CSS 4 for styling.
- Content Collections for typed build-time blog content.
- MDX for blog posts that can render React components.
- Valibot for content frontmatter validation.
- Shiki via `rehype-pretty-code` for build-time code block highlighting.
- Cloudflare Vite plugin and Wrangler for Workers deployment.
- Biome for formatting and linting.

## Important Paths

- `src/routes/` contains TanStack Router file routes.
- `src/routes/__root.tsx` defines the root HTML shell, global head links, and theme bootstrap script.
- `src/router.tsx` creates the TanStack Router instance.
- `content-collections.ts` defines the blog content schema, slug derivation, cover image imports, and MDX component imports.
- `src/lib/blog.ts` exposes sorted generated Content Collections posts.
- `content/blog/**/index.mdx` and `content/blog/*.mdx` contain blog posts.
- `src/components/mdx/` contains React components intended for MDX usage.
- `src/mdx-components.tsx` provides the MDX component mapping.
- `scripts/covers/` draws the post covers; see Post Covers below.
- `vite.config.ts` wires together Cloudflare, Content Collections, Tailwind, MDX, TanStack Start, React, and MDX rehype/remark plugins.
- `wrangler.jsonc` configures the Cloudflare Worker entrypoint and compatibility settings.
- `README.md` is intentionally concise and project-facing; keep operational details here in `AGENTS.md` if they are mainly for coding agents.

## Blog Content Model

Blog posts are MDX files under `content/blog`.

Each post should include frontmatter matching the schema in `content-collections.ts`:

```mdx
---
title: Post Title
description: Short summary used on index pages and metadata.
publishedAt: 2026-05-10
tags:
  - example
cover:
  imageFile: ./cover.png
  darkImageFile: ./cover.dark.png
discussionAtprotoUri: at://did:plc:example/app.bsky.feed.post/example
---

# Post Body
```

Notes:

- `description`, `tags`, `cover`, and `discussionAtprotoUri` are optional.
- `publishedAt` is preferred; legacy `date` is still accepted by the transform.
- If `description` is omitted, it is derived from the first suitable content paragraph.
- Slugs are derived from the file path. For example, `content/blog/macbook/index.mdx` becomes `/blog/macbook`; `content/blog/hello-mdx.mdx` becomes `/blog/hello-mdx`.
- Keep drafts outside `content/blog/`: everything there is compiled and shipped.
- `cover.darkImageFile` is optional and replaces the cover in the dark theme. Social cards always use `imageFile`.
- Cover images are imported at build time through the `#content/*` import alias.

## MDX Pipeline

MDX is configured in `vite.config.ts` with:

- `remark-frontmatter` and `remark-mdx-frontmatter` for frontmatter handling.
- `remark-gfm` for GitHub-flavored Markdown.
- `rehype-slug` for heading IDs.
- `rehype-autolink-headings` for heading anchor links.
- `rehype-pretty-code` for Shiki-based code highlighting.
- `rehype-mdx-import-media` for media imports in MDX.

Content Collections generates typed post data before Vite builds. Posts are build-time bundled, not runtime filesystem-backed.

## Cloudflare Deployment

Deployment targets Cloudflare Workers, not Cloudflare Pages.

`wrangler.jsonc` currently configures:

- Worker name: `home26`.
- Entrypoint: `@tanstack/react-start/server-entry`.
- Compatibility flag: `nodejs_compat`.
- Observability enabled.

The Cloudflare project is linked to the GitHub repository for builds on changes. `pnpm deploy` remains the local manual deployment path.

TanStack Start prerendering is enabled in `vite.config.ts`. This is expected for the current static portfolio/blog shape: prerender emits initial static HTML, then React hydrates client-side interactions. Re-check prerendering if adding user-specific routes, per-request server data, or browser API access during render/loaders.

## Link Screenshot Previews

External MDX links can render screenshot previews through `/api/link-screenshot`, a TanStack Start server route backed by Cloudflare Browser Run and the `home26-link-screenshots` R2 bucket.

Notes:

- `LINK_SCREENSHOT_SIGNING_KEY` must be set in the build environment to generate signed screenshot URLs during Content Collections builds.
- The same `LINK_SCREENSHOT_SIGNING_KEY` must be configured as a Cloudflare Worker secret at runtime so `/api/link-screenshot` can validate signatures.
- Browser Run Quick Actions require compatibility date `2026-03-24` or newer; this project uses `2026-05-14`, the newest date supported by the currently pinned Wrangler/workerd version.
- Do not commit `remote: true` on the Browser Run or R2 bindings. It can keep local production builds open after prerendering. For local endpoint testing against real Cloudflare resources, use `wrangler dev --remote` instead.

## Mermaid Diagrams

` ```mermaid ` fenced code blocks in MDX render as theme-matched diagrams at build time with [pele](https://github.com/obsidianmd/pele), a zero-dependency, synchronous mermaid → SVG renderer. No browser, binary, or committed SVG cache is involved.

Pipeline:

- `remarkMermaid` (`src/lib/remark-mermaid.ts`) runs in the remark phase (before `rehype-pretty-code`, so fences aren't syntax-highlighted), renders each fence with pele's `render()`, and replaces it with `<MermaidFigure>` (`src/components/mdx/mermaid.tsx`). A diagram that fails to parse fails the build.
- Theming: pele SVGs take every color and font from `--pele-*` CSS variables. `.mermaid-figure` in `src/styles.css` maps them to the `--blog-*` palette, so one SVG follows light/dark with no re-render.
- Dev HMR re-renders diagrams on save because the MDX module re-transforms.

Authoring workflow: write a ` ```mermaid ` block and commit the post. Nothing else.

Notes:

- pele targets Mermaid 12.1.0 syntax but uses its own layout and visual style.
- In Node, pele estimates text widths from built-in font metrics, not the site fonts. Very long labels may fit slightly loose or tight; prefer multiline `<br/>` labels.
- `linkStyle` (per-edge colors) and `subgraph ... direction` are honored. `linkStyle` indices are edge-declaration order across the whole graph, so reordering edges shifts them.

## Post Covers

Every post has a light and a dark cover, drawn by code rather than an image model so the set stays consistent. Each is one small 3D scene (signed-distance shapes) that gets lit and shaded with speckle, echoing the homepage globe.

- `scripts/covers/scenes.py` holds the shape helpers, one scene function per post, and the `COVERS` table (camera, background globe, light).
- `scripts/covers/render.py` traces, lights, and prints them. It needs [uv](https://docs.astral.sh/uv/), which installs the pinned Python dependencies by itself.

```sh
uv run scripts/covers/render.py --out /tmp/drafts <slug>   # draft
uv run scripts/covers/render.py <slug>                     # writes cover.png and cover.dark.png into the post
uv run scripts/covers/render.py --all                      # redraw everything, after a style change
```

To add one:

1. Write a scene function in `scenes.py`. It takes a point and returns the distance to the nearest surface and that surface's brightness.
2. Register it in `COVERS` under the post's folder name.
3. Draft it, look at both themes and at card size, then render it into the post.
4. Set both `cover.imageFile` and `cover.darkImageFile` in the frontmatter, and commit the PNGs. The site build does not run the renderer.

Style:

- One idea per cover, built from a few chunky lit forms. Abstract, but it should come from what the post is about. No text or logos.
- Plum and rose only. Tone comes from light and a surface's brightness, never a new color.
- Keep the subject within y 190-1010 of 1200. The social card crops to 1.91:1. Fix clipping with `zoom` and `shift`.

When a scene looks wrong:

- Flat, even pink: give large faces a recess (brightness around 0.25), a puffed surface (`pillow`), or a lower brightness, so the grain can fade across them.
- Seen from underneath: use a negative `pitch`. Positive looks up from below, which suits upright panels but not things standing on a surface.
- Murky front faces: raise `light_z`, or use a positive `yaw` to turn the face toward the light, which comes from the upper left.
- Neighbors shading each other: move `light_x` closer to 0.
- Dark all over: a scene that caps its distance too low reads as shadowed.

On the site, `CoverImage` puts both covers in the HTML and CSS shows the one matching `data-theme`. They load lazily so the hidden one is not downloaded.

## Explainer Illustrations (Custom SVG)

Explainer figures in posts are hand-built inline SVG React components, not Mermaid. Mermaid is fine for a quick throwaway flowchart; anything that explains the core idea of a post gets a custom illustration. `src/components/mdx/thread-vlan-diagram.tsx` is the reference implementation, built from the shared primitives in `src/components/mdx/diagram-primitives.tsx` (`DiagramFigure`, `Node`, `Ring`, `NumberedLabel`, `arrow`, `cx`). Reuse and extend those primitives instead of redrawing them per figure.

When to add one:

- Add a figure where the prose describes a path, a sequence, a before/after, or something spatial that the reader otherwise has to assemble in their head.
- One figure per concept. Place it directly after the paragraph that introduces the concept.
- Skip it where photos, screenshots, a table, or a code block already carry the point.

Wiring:

- One component per figure in `src/components/mdx/<name>-diagram.tsx`, registered in `src/mdx-components.tsx` so posts use `<NameDiagram />` without an import.
- Static SVG only. No client JS, no images, no runtime data. It must prerender.
- Styles live in `src/styles.css` under the `.diagram-figure` block (`nd-*` classes). Reuse those classes; add new ones there rather than inline colors. Never hard-code a hex color in the component.
- Wrap every figure in `<DiagramFigure id viewBox title description caption>`. It renders the `.diagram-figure` root (which scopes the styles and stays in the text column, unlike Mermaid figures and images), the scroll wrapper, the accessible `<svg>`, both arrowhead markers, and the caption. The figure component only draws its contents.

Visual language:

- No outer card, border, or panel. The SVG sits on the page background (`--blog-bg`).
- Two tones only. Grey (`--blog-muted` mixes) for the normal structure; `--blog-accent` for the one thing the figure is about (what the reader must add, the gotcha, the winning path). If everything is accent, nothing is.
- Nodes: rounded rects (`rx` ≈ 7), 1px subtle border (`nd-node`), title in the reading font at regular weight (`nd-title`), one muted subtitle line below. Use a mono subtitle (`nd-mono`) for addresses, paths, commands, and identifiers. Emphasized nodes use `nd-node-accent`.
- Lines: 1.25px, open chevron arrowheads (`markerEnd={arrow(id)}`, or `arrow(id, true)` for accent), never filled triangles. Dashed (`nd-dashed`) for discovery, optional, or tool paths. Orthogonal routes turn with a small rounded corner (`Q` in the path), not a hard 90°.
- Labels sit beside lines with no background. When a label must cross a line, add `nd-halo` (a page-colored stroke behind the text) instead of a box.
- Grouping: small uppercase letter-spaced eyebrows (`nd-eyebrow`) and dashed dividers (`nd-divider`), not filled zone boxes.
- Numbers only when they map to numbered steps in the prose: small outlined accent rings (`Ring`), never filled badges, and no separate legend.
- Caption: one sentence that states the takeaway, passed as `caption`. `DiagramFigure` styles it.

Layout and accessibility:

- Fixed `viewBox` exactly 680 wide, the width of the text column, so text renders at its CSS size. A wider viewBox shrinks every label. `DiagramFigure` keeps a `min-w-[600px]` floor so labels stay legible; phones scroll sideways.
- If a row doesn't fit in 680, restructure it (wrap a long chain into two rows, stack a label above its values) rather than shrinking text.
- Make each gap between connected nodes wider than its edge label so labels don't touch arrowheads. Estimate widths at about 7.5px per character for `nd-mono`, 6.5px for `nd-small`, and 8.3px for `nd-eyebrow`. Draw nodes last so lines tuck under them.
- `title` names the figure and `description` states what it shows in prose; `DiagramFigure` wires them up as `role="img"` with `<title>`/`<desc>`. Children need no ARIA.
- Ids are document-global. Give each figure a unique short `id` prefix (`tvd`, `tpd`, …); `DiagramFigure` and `arrow` derive every id from it.

Verification:

- Check both themes. Every color must come from theme variables so light and dark both work.
- `pnpm build`, then confirm the figure is in the prerendered HTML under `dist/client/blog/<slug>/index.html`.

## Commands

Use pnpm.

```sh
pnpm dev
pnpm typecheck
pnpm lint
pnpm build
pnpm preview
pnpm deploy
pnpm cf-typegen
```

Before considering code changes complete, run at least:

```sh
pnpm typecheck
pnpm lint
pnpm build
```

Never run the dev server yourself; ask the user to start it if browser testing needs a live server.

## Dependency Policy

Dependencies in `package.json` are pinned to exact versions. Do not use `latest`, caret ranges, or tilde ranges when adding or updating packages.

Use `--save-exact` when installing new packages:

```sh
pnpm add package-name --save-exact
pnpm add -D package-name --save-exact
```

## Generated And Ignored Files

- `src/routeTree.gen.ts` is generated by TanStack Router and is required for typechecking.
- `.content-collections/generated` is generated by Content Collections and required for local typechecking/builds.
- `dist/` is build output and should stay ignored.
- `.wrangler/` is local Cloudflare/Wrangler output and should stay ignored.
- `node_modules/` should stay ignored.

## Coding Notes

- Keep changes small and direct.
- Prefer build-time work over runtime work for blog content.
- Avoid adding client-side JavaScript for static content unless it is clearly needed.
- Browser-only APIs such as `window`, `document`, `localStorage`, `navigator`, and `ResizeObserver` must stay inside effects, event handlers, or explicit client-only scripts; do not run them during render or route loaders.
- Keep MDX components reusable and colocated under `src/components/mdx` when they are intended for posts.
- Use Cloudflare secrets for private runtime values; do not commit `.env` files or secrets.
- If adding Cloudflare bindings, update `wrangler.jsonc` and run `pnpm cf-typegen`.
