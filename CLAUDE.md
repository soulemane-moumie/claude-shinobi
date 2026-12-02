# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start dev server (Turbopack) at http://localhost:3000
- `npm run build` / `npm run start` - Production build / serve
- `npm run lint` - Next.js linting
- `npm run test` - Vitest in **watch mode**; use `npx vitest run` for a single pass (e.g. in CI or scripted checks)
- `npx vitest run src/components/ui/Button` - Run tests for one file/folder
- `npx vitest run -t "renders with default props"` - Run tests matching a name
- `npm run test:ui` - Vitest UI

## Architecture Overview

**Shinobi** is a Next.js 15 (App Router) + React 19 + TypeScript blog, built as a Claude Code learning project. Styling is Tailwind CSS v4; blog content comes from Hygraph (GraphQL CMS).

### Project Structure

```
src/
├── app/                        # App Router pages
│   ├── layout.tsx              # Root layout: header nav + DarkModeToggle
│   ├── globals.css             # Theme tokens, fonts, Tailwind setup
│   ├── page.tsx                # Home
│   ├── about/                  # About page
│   ├── blog/
│   │   ├── page.tsx            # Post listing (fetches Hygraph)
│   │   └── [slug]/             # Single post + BlogPost.module.css
│   └── preview/                # UI component showcase
├── components/
│   ├── ui/<Name>/              # Button, Card, Avatar, Icon, Modal (+ colocated tests)
│   ├── BlogSidebar.tsx
│   └── DarkModeToggle.tsx
├── hooks/useTheme.ts           # Theme hook (currently unused)
├── lib/
│   ├── queries.ts              # GraphQL query strings
│   ├── types.ts                # BlogPost and related types
│   └── sanitize.ts             # DOMPurify HTML sanitizer
└── test/                       # Vitest setup + jest-dom typings
```

### Routes (`src/app/`)

`/` home, `/blog` post listing, `/blog/[slug]` single post, `/preview` UI component showcase, `/about`. The header nav lives in `src/app/layout.tsx`.

### Data flow (blog)

- Pages are async Server Components that `fetch` `process.env.HYGRAPH_ENDPOINT` directly with a POST body built from query strings in `src/lib/queries.ts`, using `next: { revalidate: 3600 }`. There is no shared GraphQL client — the fetch/error-handling logic is duplicated in `blog/page.tsx` and `blog/[slug]/page.tsx`.
- Response shapes are typed in `src/lib/types.ts` (`BlogPost`); field names follow the Hygraph schema (`blogTitle`, `blogPostSlug`, `blogPostContent.html`, `createdBy.name`).
- `HYGRAPH_ENDPOINT` must be set (e.g. in `.env.local`) or blog pages fail.
- CMS HTML must go through `sanitizeHTML` (`src/lib/sanitize.ts`, server-side DOMPurify on a JSDOM window, strict tag/attr allowlist) before `dangerouslySetInnerHTML`. Post body typography is in `blog/[slug]/BlogPost.module.css`.

### Theming

- Color tokens are CSS variables in `src/app/globals.css` (`:root` and `:root.dark`), exposed to Tailwind via `@theme inline` — use classes like `bg-surface`, `text-foreground`, `text-muted`, `border-border`, `bg-primary` rather than raw colors.
- Fonts: **Rubik** is the body font (`--font-primary`); **Merriweather** is the heading font (`--font-heading`, applied to h1/h2).
- Dark mode is toggled by adding/removing the `dark` class on `<html>` (`DarkModeToggle.tsx`). Caveats:
  - No `@custom-variant dark` is defined, so Tailwind's `dark:` utilities follow the OS `prefers-color-scheme`, **not** the `.dark` class. Prefer the CSS-variable tokens, which do follow the class.
  - `DarkModeToggle` does not persist the choice; `src/hooks/useTheme.ts` (localStorage + system preference) exists but is not wired up.

### UI components

Live in `src/components/ui/<Name>/<Name>.tsx` with a colocated `<Name>.test.tsx` (Button, Card, Avatar, Icon, Modal). They take `variant`/`size` props mapped to Tailwind class strings. New UI components should be showcased on `/preview`.

### Testing

Vitest + React Testing Library in jsdom (`vitest.config.mts`, `vite-tsconfig-paths` resolves `@/*`). Globals are not enabled — import `describe`/`it`/`expect`/`vi` from `vitest`, and call `cleanup()` in `afterEach` as existing tests do. jest-dom matchers are registered in `src/test/setup.ts` and typed in `src/test/vitest.d.ts`.

### Tooling

- `.mcp.json` configures the **context7** (library docs) and **playwright** (browser automation) MCP servers.
- `.github/workflows/` runs Claude Code on PRs (`claude-code-review.yml`) and on `@claude` mentions (`claude.yml`).

## Project Rules

- When making new page components, always add a link to that page in the header (`src/app/layout.tsx`). Only do this for page components, not UI or other drop-in components.
- When making new page components, also add a link to that page in the footer. Only do this for page components, not UI or other drop-in components.
- Use Context7 to check up-to-date docs when needed for implementing new libraries or frameworks, or adding features using them.
