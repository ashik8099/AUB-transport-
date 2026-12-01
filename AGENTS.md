# AUB Transport — project notes for agents

## What this project is

Vanilla HTML/CSS/JS app built with Vite. Supabase is the backend; with no
`.env` the data layer falls back to localStorage demo mode. No UI framework,
no TypeScript, no test runner.

- Structure and setup: `README.txt`
- Pages: root `*.html`, `admin/`, `user/`
- Logic: `src/app.js`, `src/store.js`, `src/state.js`, `src/i18n.js`, `src/ui/`
- Styles: `src/styles/main.css`
- Database: `supabase/schema.sql`

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — production build (use this as the verification gate)
- `npm run preview` — serve the built app
- `npm run seed:users` — seed Supabase auth users (needs service role key)

There is no `npm test`. When a skill asks you to run the test suite, run
`npm run build` and exercise the affected page instead, and state exactly what
you ran and saw.

## Supabase MCP

A remote MCP server named `supabase` is configured globally in
`~/.config/opencode/opencode.json` for project ref `vtwdnqqicnnjgjbolrto`
(features: docs, account, database, debugging, development, functions,
branching, feedback, notebooks). Its tools are called as
`tools["supabase"].<tool>` inside Code Mode.

- Inspect the live schema before changing it; this is the real project, not a
  local copy.
- Apply DDL through `apply_migration`, and only when the change was requested.
- Branching and other paid operations need explicit user approval first.
- If the server shows as needing authentication, open `/mcps`, select
  `supabase`, and sign in — do not run `opencode mcp auth` through a shell.

## Installed skills (project-scoped)

Skills live in `.opencode/skills/` and are committed with the repo. Provenance
and pinned commits: `.opencode/SKILLS.md`.

- **Superpowers** (`obra/superpowers`): brainstorming, writing-plans,
  executing-plans, subagent-driven-development, test-driven-development,
  systematic-debugging, requesting/receiving code review, verification,
  worktrees, and related process skills.
- **grilling** + **grill-me** (`mattpocock/skills`): interview-style plan
  sharpening. `grill-me` is user-invoked only and delegates to `grilling`.
- **karpathy-guidelines** (`multica-ai/andrej-karpathy-skills`): baseline
  coding discipline.
- **Supabase Agent Skills** (`.agents/skills/`, managed by `skills-lock.json`):
  `supabase` and `supabase-postgres-best-practices` from
  `supabase/agent-skills`.

### Invoking them here

Upstream text refers to skills as `superpowers:<id>`. In OpenCode, call the
skill tool with the bare directory id — `brainstorming`, `writing-plans`,
`systematic-debugging`, and so on. To load one yourself, mention `@grill-me`
or the matching id.

### How these are scoped to this repo

- Follow `karpathy-guidelines` for every change: surgical edits, no speculative
  abstractions, match the existing vanilla-JS style, and do not add
  dependencies or frameworks unless asked.
- Superpowers TDD assumes a failing test comes first. This repo has no test
  runner, so the equivalent gate is a build plus a manual check of the changed
  flow; do not claim a test passed when none exists.
- Superpowers plan/workspace scripts (`executing-plans`, `subagent-driven-
  development`) are bash. Git worktrees work fine; verify any shell helper
  before relying on it on this Windows host.
- No frontend-design skill is installed. UI work should preserve the current
  design system in `src/styles/main.css`.
