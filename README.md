# Brandify

**Brandify** is an AI-powered Cloudinary brand asset manager and blog media auditor. Upload a
style guide and a batch of images and it generates a full set of on-brand, optimized derived
assets (social thumbnail, blog header, Twitter/X card, Open Graph image, mobile hero) via
Cloudinary transformations designed by Claude. Paste a draft blog post and it scans every
embedded Cloudinary URL, flags missing optimizations, and rewrites them with delivery best
practices — all grounded in the official Cloudinary Skills Pack.

Built for the **Cloudinary Mini-Hack** using the Cloudinary Skills Pack + the Anthropic Claude API.

![Brandify screenshot placeholder](./docs/screenshot.png)

---

## Tech stack

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4
- **Backend:** Node.js + Express (TypeScript), all Cloudinary/Anthropic calls happen server-side
- **AI:** Anthropic Claude API, grounded in the [Cloudinary Skills Pack](https://github.com/cloudinary-devs/skills)
  (`cloudinary-docs`, `cloudinary-transformations`, `cloudinary-react`)
- **Media:** Cloudinary Upload API + delivery transformation URLs

## Project structure

```
brandify/
├── .agents/skills/          # Cloudinary Skills Pack (installed via `npx skills add`)
├── client/                  # React + Vite + TS frontend
│   └── src/
│       ├── api/             # fetch wrappers per backend route
│       ├── components/      # brandkit/, bloglinter/, assistant/, layout/, shared/
│       ├── hooks/           # useBrandKit, useBlogLinter, useChat
│       └── utils/           # types, file reading, clipboard, blog rewrite helpers
├── server/                  # Express + TS backend
│   └── src/
│       ├── routes/          # one file per API endpoint
│       ├── services/        # anthropic.ts, cloudinary.ts, skills.ts
│       └── utils/           # extractCloudinaryUrls.ts
└── .env                     # see setup below
```

## Setup

### 1. Install dependencies

```bash
npm install
```

This installs both the `client` and `server` workspaces from the root.

### 2. Install the Cloudinary Skills Pack (already done in this repo)

```bash
npx skills add cloudinary-devs/skills
```

This drops `cloudinary-docs`, `cloudinary-transformations`, and `cloudinary-react` skill
folders into `.agents/skills/` — the backend reads `SKILL.md` from each at runtime and
prepends it to the relevant Claude system prompts (see `server/src/services/skills.ts`).

### 3. Configure environment variables

Copy `.env.example` to `.env` at the project root and fill in your credentials:

```bash
cp .env.example .env
```

```
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ANTHROPIC_API_KEY=

# Optional overrides
# CLAUDE_MODEL=claude-sonnet-4-6
# PORT=3001
# FRONTEND_URL=http://localhost:5173
```

Get Cloudinary credentials from the [Cloudinary Console](https://console.cloudinary.com/) and
an Anthropic API key from the [Anthropic Console](https://console.anthropic.com/).

### 4. Run it

```bash
npm run dev
```

This starts the Express backend on `http://localhost:3001` and the Vite dev server on
`http://localhost:5173` (which proxies `/api/*` to the backend). Open
`http://localhost:5173`.

## How it works

### Brand Kit tab

1. Upload a `.pdf`, `.md`, `.txt`, or `.docx` style guide → Claude extracts brand colours,
   aspect ratios, overlay preferences, crop focus, and tone rules into an editable card.
2. Upload up to 10 images → each is uploaded to Cloudinary via the backend's Upload API.
3. Click **Generate Asset Set** → Claude (grounded in the `cloudinary-transformations` skill)
   designs one reusable transformation chain per preset asset type, and the backend fans those
   templates out across every uploaded image to build real, signed Cloudinary delivery URLs.

### Blog Linter tab

Paste a draft post → the backend regexes out every `res.cloudinary.com` URL, then Claude
(grounded in `cloudinary-docs` + `cloudinary-transformations`) flags missing `f_auto`/`q_auto`,
hardcoded dimensions, and invalid/deprecated transformation chains, rewrites each URL, and
suggests alt text from the public ID and surrounding markdown context.

### AI Assistant panel

A persistent chat sidebar grounded in all three Cloudinary skills, aware of which tab you're
on and the current brand rules / last lint scan. Explanations from **Generate Asset Set** are
also surfaced here automatically.

## Notes & trade-offs

- All Cloudinary and Anthropic API calls happen server-side — no keys are ever sent to the browser.
- Structured responses (brand rules, generated assets, lint results) are extracted via **forced
  Claude tool calls** with strict JSON schemas rather than "return JSON" prompting, so parsing
  never fails on malformed text.
- `.docx` style guides are parsed with `mammoth`; `.pdf` style guides are sent to Claude as a
  native document content block (no server-side text extraction needed).
- The Claude model is configurable via `CLAUDE_MODEL` in `.env` (defaults to `claude-sonnet-4-6`
  per the original project brief) — swap in a newer release like `claude-opus-4-8` any time
  without touching call sites.
