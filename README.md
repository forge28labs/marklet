# Marklet

A focused Markdown editor and reader for Windows, built with Tauri 2, React and TypeScript.

- Syntax-aware editor with live GitHub-flavoured Markdown preview and split view
- Tabs, session memory and file watching with conflict detection
- Five stock UI themes and five preview themes — plus user-importable CSS themes that can restyle the whole app
- Signed automatic updates, with a manual **Help → Check for Updates**

## Documentation

- The docs are built as part of the main [Marklet website](https://marklet.forge28.com)
- **[Writing your own theme](https://marklet.forge28.com/guide/themes.md)** — the theme format, stock themes, and how to import CSS themes into the app

## Development

Requires [mise](https://mise.jdx.dev) to manage tool versions (Bun, Node, Rust).

```sh
bun install          # install dependencies
bun run dev          # Vite dev server with Tauri (hot reload)
bun run check        # typecheck + lint + format + tests
bun run test         # vitest
```

Rust tests live in `src-tauri`:

```sh
cd src-tauri && cargo test
```

## Licensing

Marklet is free software under the [GNU General Public License, version 3 or later](LICENSE). Everything it is built from is listed, with its copyright notices, source links and licence texts, in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) — run `just licenses` after changing dependencies, and `just licenses-check` to confirm the file is current. No third-party dependency is GPL, LGPL or AGPL; the only copyleft among them is file-level MPL-2.0 in several crates, whose repositories are named in the notices.