# Installed skills

Project-scoped copies, committed so every clone gets the same behavior.
OpenCode discovers them from `.opencode/skills/<id>/SKILL.md`.

| Source | Commit | License | Installed |
| --- | --- | --- | --- |
| [obra/superpowers](https://github.com/obra/superpowers) | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT | all 15 skills from `skills/` |
| [mattpocock/skills](https://github.com/mattpocock/skills) | `fe3b143d813e0d9f0b22531e4e4c5f239745d643` | MIT | `skills/productivity/grill-me`, `skills/productivity/grilling` |
| [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | `2c606141936f1eeef17fa3043a72095b4765b9c2` | MIT (declared in `SKILL.md`; repo has no LICENSE file) | `skills/karpathy-guidelines` |

`grill-me` is the user-invoked entry point and delegates to `grilling`, so both
are installed. `grill-me` sets `disable-model-invocation: true`, which is why it
is not advertised to the model; load it explicitly with `@grill-me` or by asking
for it.

Not installed, by request: the Claude frontend-design skill.

Separately, the Supabase Agent Skills (`supabase`,
`supabase-postgres-best-practices`) are installed by the `skills` CLI into
`.agents/skills/` and pinned in `skills-lock.json` at the repo root. OpenCode
discovers that directory too; update them with `npx skills update` rather than
copying by hand.

## Notes on this copy

- Files are copied verbatim from the pinned commits; no upstream text was edited.
- `superpowers:<id>` references inside skill bodies map to the bare skill id in
  OpenCode (`brainstorming`, `writing-plans`, ...).
- `grilling/SKILL.md` and `grilling/agents/openai.yaml` carry a UTF-8 BOM from
  upstream. It parses correctly; leave it alone.
- Harness-specific references (`using-superpowers/references/*-tools.md`) are
  kept so the skills still work if the repo is opened in Claude Code, Codex, or
  another harness.

## Updating

Re-copy the relevant skill directories from the source repos, then update the
commit hashes above. Do not hand-edit vendored skills; changes belong upstream
or in `AGENTS.md`.
