# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

**On Windows**, `npm run dev` fails because npm invokes scripts via cmd.exe, which can't parse Unix-style env var assignment. Run the dev server directly through bash instead:

```bash
NODE_OPTIONS='--require ./node-compat.cjs' npx next dev --turbopack
```

Other commands work normally via npm:

```bash
npm run setup        # install deps + generate Prisma client + run migrations
npm run test         # run vitest test suite
npm run test -- --reporter=verbose   # run a single test file
npx vitest run src/lib/__tests__/file-system.test.ts   # run one test file
npm run db:reset     # wipe and re-run all migrations (destructive)
npm run build        # production build
```

Prisma client is generated to `src/generated/prisma/` (not the default location). After any schema change run `npx prisma migrate dev` then `npx prisma generate`.

## Architecture

### AI generation loop

`POST /api/chat` (`src/app/api/chat/route.ts`) is the core. It receives the full message history plus a serialized snapshot of the virtual file system, reconstructs a `VirtualFileSystem` instance server-side, and calls Vercel AI SDK's `streamText` with two tools:

- **`str_replace_editor`** (`src/lib/tools/str-replace.ts`) — view, create, str_replace, insert on the VFS. This is Claude's primary file-editing tool, modelled after the standard Anthropic text-editor tool.
- **`file_manager`** (`src/lib/tools/file-manager.ts`) — rename and delete on the VFS.

On finish, if the user is authenticated and a `projectId` was supplied, the full updated message history and VFS state are serialized and persisted to SQLite via Prisma.

### Virtual file system (VFS)

`src/lib/file-system.ts` implements an in-memory tree of `FileNode` objects (no disk I/O). The same class runs on both server (inside the API route during a generation) and client (via `FileSystemContext`). Serialization strips `Map` children to plain objects; `deserializeFromNodes` rebuilds the tree from those plain objects.

### Live preview

`PreviewFrame` (`src/components/preview/PreviewFrame.tsx`) renders generated files inside a sandboxed `<iframe>`. On every VFS change it:

1. Calls `createImportMap` (`src/lib/transform/jsx-transformer.ts`), which transforms every `.jsx/.tsx` file with `@babel/standalone` and creates blob URLs.
2. Third-party imports (anything not starting with `.`, `/`, or `@/`) are automatically routed to `esm.sh`. Missing local imports get placeholder empty modules so partial states don't crash.
3. Injects a Tailwind CDN script tag plus a native `<script type="importmap">` and boots the app with ReactDOM.

The preview requires `/App.jsx` as its entry point (falls back to `/App.tsx`, `/index.jsx`, etc.).

### AI prompt rules (important when modifying generation behavior)

The system prompt is in `src/lib/prompts/generation.tsx`. Key constraints Claude follows when generating components:

- Every project must have a root `/App.jsx` as default export entry point
- All local imports use `@/` alias (e.g., `import Foo from '@/components/Foo'`)
- Style with Tailwind classes only — no hardcoded styles
- No HTML files

### Provider / model selection

`src/lib/provider.ts` exports `getLanguageModel()`. If `ANTHROPIC_API_KEY` is absent or empty it returns `MockLanguageModel` (static canned responses). Otherwise it returns `anthropic("claude-haiku-4-5")`. To change the model, edit the `MODEL` constant in that file.

### Auth

JWT-based, stored in an httpOnly cookie (`auth-token`, 7-day expiry). `src/lib/auth.ts` is `server-only`. Middleware (`src/middleware.ts`) guards `/api/projects` and `/api/filesystem`. The `/api/chat` route is intentionally **not** protected — anonymous users can generate; persistence only happens when authenticated.

Anonymous work-in-progress is saved to `sessionStorage` via `src/lib/anon-work-tracker.ts` so the user can sign up mid-session and keep their work.

## Code Style

Use comments sparingly. Only comment complex code.

### Data model

`Project` stores `messages` and `data` (VFS snapshot) as JSON strings in SQLite. `userId` is nullable to allow anonymous project rows if needed. Prisma client lives at `src/generated/prisma/`.
