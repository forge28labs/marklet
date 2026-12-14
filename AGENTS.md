# AGENTS.md

Guidance for AI coding agents working in this repository.

## Documentation discipline

Any change that alters user-visible behaviour must be reflected in the documentation:

- **User-facing features** (themes, preferences, shortcuts, file handling) → update or add a page under the docs repo
- **Theme format changes** (token names, scopes, import rules) → update `/guide/themes.md` inside docs
- **New developer workflows** (scripts, build steps, version bumping) → update the root `README.md`

## Conventions

- Commit after each small change; commit messages summarise the actual change (never mention phases or internal process). Commit messages should follow the [Conventional Commits](https://www.conventionalcommits.org/) format.
- The app version lives in `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `bach.toml` — change it only via `just bump <version>`
- Run `bun run check` (frontend) and `cargo test` in `src-tauri` (backend) before committing
