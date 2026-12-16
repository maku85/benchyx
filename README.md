<p align="center">
  <img src="./public/banner.webp" width="800"/>
</p>

<h1 align="center">Benchyx</h1>
<p align="center">
  Free online developer tools — JSON, JWT, Base64, Regex, Timestamps, Diff, UUID, Hash, Color, Number bases
</p>
<p align="center">
  <a href="https://maku85.github.io/benchyx/">maku85.github.io/benchyx</a>
</p>

A minimalist developer tools workspace — a web-based suite of utilities for common developer tasks, with a dark-themed UI and responsive split-panel layout.

## Privacy

Every tool runs entirely in your browser. Nothing you paste is sent anywhere: the site makes no network requests with your data, has no analytics and stores nothing between visits. It is safe to decode a real JWT, verify it with its secret or hash a secret here.

## Tools

Each tool has its own URL, so you can bookmark or share it.

| Tool                                                     | Description                                                                                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [**JSON**](https://maku85.github.io/benchyx/json/)       | Format (pretty-print) or minify JSON with live validation                                                                                         |
| [**JWT**](https://maku85.github.io/benchyx/jwt/)         | Decode JWT tokens — header, payload, issued-at, not-before and expiry dates, expired status — and verify HS256/384/512 signatures with the secret |
| [**Encode**](https://maku85.github.io/benchyx/encode/)   | Base64 and URL encode/decode                                                                                                                      |
| [**Regex**](https://maku85.github.io/benchyx/regex/)     | Test regex patterns with live match highlighting and flags (g, i, m)                                                                              |
| [**Time**](https://maku85.github.io/benchyx/time/)       | Convert Unix timestamps (seconds or milliseconds) and ISO 8601 strings, with relative time and a local/UTC toggle                                 |
| [**Diff**](https://maku85.github.io/benchyx/diff/)       | Side-by-side line diff, with swap, "Format JSON" for both sides and copy as unified diff                                                          |
| [**UUID**](https://maku85.github.io/benchyx/uuid/)       | Generate v4 UUIDs in bulk, with uppercase/no-dashes formatting                                                                                    |
| [**Hash**](https://maku85.github.io/benchyx/hash/)       | SHA-1, SHA-256, SHA-384 and SHA-512 digests via the Web Crypto API                                                                                |
| [**Color**](https://maku85.github.io/benchyx/color/)     | Convert between HEX, RGB and HSL, with a native color picker and preview                                                                          |
| [**Base**](https://maku85.github.io/benchyx/numberbase/) | Convert numbers between binary, octal, decimal and hexadecimal, with no size limit                                                                |

## Stack

- **Next.js 16** (App Router), exported as a static site
- **React 19**
- **TypeScript** (strict mode)
- **Tailwind CSS v4**
- **shadcn/ui** + **Radix UI**
- **Lucide React** icons
- **Biome** for linting and formatting, **Vitest** for tests

## Getting Started

Requires Node.js 22 or later (see `.nvmrc`) and pnpm (the version is pinned in `package.json`).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script           | What it does                                     |
| ---------------- | ------------------------------------------------ |
| `pnpm dev`       | Development server                               |
| `pnpm build`     | Static export to `out/`                          |
| `pnpm test`      | Unit tests (Vitest)                              |
| `pnpm lint`      | Lint and format check (Biome)                    |
| `pnpm format`    | Fix lint and formatting issues                   |
| `pnpm typecheck` | Type check                                       |
| `pnpm check`     | Typecheck, lint and tests: run before every push |

## Project Structure

```
src/
├── app/          # Next.js App Router: layout, home page, one page per tool ([tool]/page.tsx)
├── components/   # Shared UI (Sidebar, Toolbar, SplitPanel, Workspace)
│   └── ui/       # shadcn/ui primitives (Button, ...)
├── tools/        # One directory per tool: the React component (<Name>Tool.tsx),
│   │             # its pure logic (<tool>.ts) and the logic's tests (<tool>.test.ts)
│   └── registry.ts  # Every tool's id (its URL), sidebar label, icon, page title and description
└── lib/          # Utilities (cn helper)
```

## Deployment

Every push to `main` runs the checks above and, only if they pass, deploys the static export to GitHub Pages (`.github/workflows/deploy.yml`). The site is served under `/benchyx`, set at build time through `BASE_PATH`. Pull requests run the same checks (`.github/workflows/ci.yml`).

## Contributing

Bug reports and tool ideas are welcome as [issues](https://github.com/maku85/benchyx/issues). Pull requests are limited to collaborators.

## License

[MIT](LICENSE)
