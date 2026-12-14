# Marklet — development tasks.
#
# Run `just` with no arguments to list every recipe.

# just defaults to `sh`, which does not exist on a standard Windows install.
set shell := ["powershell.exe", "-NoLogo", "-Command"]

# Show the available recipes
default:
    @just --list

# Install the frontend dependencies
install:
    bun install

# Start the Vite dev server for the browser preview of the interface
dev:
    bun run dev

# Run the desktop application in development mode
run:
    bun run tauri dev

# Type-check, lint, check the formatting and run the unit tests
check:
    bun run check

# Run the frontend unit tests
test:
    bun run test

# Run the Rust unit tests
test-rust:
    cd src-tauri && cargo test

# Format the project with Prettier
format:
    bun run format

# Build the optimised application binaries, without an installer
build:
    bun run tauri build --no-bundle

# Check the installer configuration and the files it would package
installer-check:
    bach check

# Upload the signed update feed to the release host (needs rclone)
#
# Run `just installer` first. The script refuses a feed without a signature, and
# uploads it with no-cache headers, so the host never serves a stale latest.json.
sync-installer-meta:
    powershell -NoLogo -ExecutionPolicy Bypass -File scripts/sync-installer-meta.ps1

# Build the Windows installer and its signed update feed
#
# just starts a fresh `powershell -Command` for every line of a recipe, so an
# environment variable or a variable set on one line is gone by the next. Each of
# these recipes is therefore a single line. While the signing key was set on a
# line of its own it never reached `bach build`, which wrote an unsigned
# latest.json that installed copies refused ("the update feed isn't signed by
# the publisher").
installer: build
    if (-not (Test-Path .keys/feed-key.private)) { throw "Missing .keys/feed-key.private. Restore your update-signing key (see docs guide/building.md)." }; $env:BACH_FEED_KEY_FILE = (Resolve-Path .keys/feed-key.private).Path; bach check; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; bach build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; $setup = Get-ChildItem dist/installer/*-Setup-*.exe | Sort-Object LastWriteTime -Descending | Select-Object -First 1; bach feed $setup.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; if ((Get-Content (Join-Path $setup.DirectoryName "latest.json") -Raw) -notmatch '"signature"') { throw "latest.json was written without a signature, and installed copies would refuse it. Check that .keys/feed-key.private is the private key for [updates] public_key in bach.toml." }; Write-Output "Signed update feed: $($setup.DirectoryName)\latest.json"

# Rewrite the signed update feed for the newest setup in dist/installer.
#
# Usage: just feed [notes-file]
# Use this after signing the setup file, or to attach release notes.
#
# A single line, for the same reason as `installer`.
feed notes_file="":
    if (-not (Test-Path .keys/feed-key.private)) { throw "Missing .keys/feed-key.private. Restore your update-signing key (see docs guide/building.md)." }; $env:BACH_FEED_KEY_FILE = (Resolve-Path .keys/feed-key.private).Path; $setup = Get-ChildItem dist/installer/*-Setup-*.exe -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1; if (-not $setup) { throw "No setup file in dist/installer. Run 'just installer' first." }; if ("{{notes_file}}") { bach feed $setup.FullName --notes-file "{{notes_file}}" } else { bach feed $setup.FullName }; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; if ((Get-Content (Join-Path $setup.DirectoryName "latest.json") -Raw) -notmatch '"signature"') { throw "latest.json was written without a signature, and installed copies would refuse it. Check that .keys/feed-key.private is the private key for [updates] public_key in bach.toml." }; Write-Output "Signed update feed: $($setup.DirectoryName)\latest.json"

# Set the application version everywhere it needs to appear.
#
# Usage:   just bump 1.2.3
# Example: just bump 0.2.0
#
# Updates package.json, src-tauri/tauri.conf.json (binary metadata + About
# dialog), bach.toml (installer) and src-tauri/Cargo.toml, then refreshes
# Cargo.lock. Run `just check` afterwards to confirm everything still builds.
bump version:
    powershell -NoLogo -ExecutionPolicy Bypass -File scripts/bump-version.ps1 {{version}}

# Check that every version-bearing file still matches the bump patterns
# (read-only; run this if `just bump` reports "No version substitution matched").
bump-check:
    powershell -NoLogo -ExecutionPolicy Bypass -File scripts/check-bump-patterns.ps1

# Rewrite THIRD_PARTY_NOTICES.md from the real dependency graphs
@licenses:
    bun scripts/generate-third-party-notices.mjs

# Fail if THIRD_PARTY_NOTICES.md is stale (for example after a dependency bump)
@licenses-check:
    bun scripts/generate-third-party-notices.mjs --check

# Remove the build output
clean:
    Remove-Item -Recurse -Force dist, src-tauri/target/release/bundle -ErrorAction SilentlyContinue
