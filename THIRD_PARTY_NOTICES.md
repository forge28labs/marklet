# Third-party notices

Marklet is a Windows desktop application built from open-source software. This file lists every third-party component that ends up in a shipped release inside `marklet.exe` and inside `Marklet-Setup-<version>.exe` with the licence it is used under, the copyright notice it must carry, and the full text of every licence involved.

It is generated from the real build inputs: `cargo metadata` for the Rust dependency graphs (application and installer), and `package.json` for the bundled frontend. Regenerate it with `just licenses` after changing dependencies; `just licenses-check` fails when it is stale. Development-only tooling (Vite, TypeScript, ESLint, Prettier, Vitest, VitePress) is not part of the shipped build and is not listed.

- [1. Summary](#1-summary)
- [2. What ships, and what it is built from](#2-what-ships-and-what-it-is-built-from)
- [3. Components by licence](#3-components-by-licence)
- [Components used under the MPL-2.0](#components-used-under-the-mpl-2-0)
- [4. Licence texts](#4-licence-texts)
- [Marklet's own licence](#marklets-own-licence)

## 1. Summary

| Licence | Components |
| `MIT` | 617: `font-kit`, â€¦ |
| `Apache-2.0` | 18: `dunce`, `tao`, â€¦ |
| `BSD-3-Clause` | 15: `alloc-no-stdlib`, â€¦ |
| `Unicode-3.0` | 15: `icu_properties`, â€¦ |
| `BSD-2-Clause` | 5: `rav1e`, â€¦ |
| `MPL-2.0` | 5: `dwrote`, â€¦ |
| `Zlib` | 5: `foldhash`, â€¦ |
| `ISC` | 4: `libloading`, â€¦ |
| `CC0-1.0` | 2: `notify`, â€¦ |
| `OFL-1.1` | 2: `@fontsource-variable/ibm-plex-sans`, â€¦ |
| `GPL-3.0-or-later` | `marklet` |

### Obligations that follow

- **Attribution.** The MIT, BSD, ISC, Zlib, Unicode and OFL licences require the copyright notice and licence text to travel with every copy of the software. Keep this file in the repository, ship it with every release, and make it reachable from the installed app (an **About** window or a Start menu entry). The per-component copyright lines in section 3 and the licence texts in section 4 are the notices themselves.

- **Apache-2.0 NOTICE.** Apache-2.0 requires the contents of any `NOTICE` file a component ships to be reproduced. Section 3 lists each component's copyright lines and, at the end, any separate `NOTICE` files found in the dependency tree.

- **GPL-3.0-or-later.** Marklet itself is licensed under the GNU General Public License, version 3 or later ([`LICENSE`](LICENSE)). Every release ships, in the same place as the download, a copy of this file and the source code of exactly that release (or a written offer to provide it), so recipients get both the licence and the Corresponding Source the GPL asks for.

- **MPL-2.0 (file-level copyleft).** Five crates are used under the Mozilla Public Licence 2.0: `cssparser`, `selectors`, `dwrote`, `dtoa-short` and `option-ext`. They are pulled in by dependencies rather than by Marklet itself, and none of them has been modified: each stays under the MPL, so keep their notices intact and keep their source available. [Their repositories are listed in section 3](#components-used-under-the-mpl-2-0). File-level copyleft reaches only those files, so it does not change the licence of Marklet's own code.

- **Fonts (SIL OFL 1.1).** IBM Plex Sans and IBM Plex Mono ship as WOFF/WOFF2 subsets via `@fontsource`. The OFL permits redistribution inside a larger work but forbids selling the fonts on their own and requires Modified Versions to drop the reserved font names.

- **WebView2.** Marklet links Microsoft's WebView2 loader statically but does not bundle the WebView2 runtime: it is a Microsoft-distributed prerequisite that the installer offers to download from Microsoft, so no Microsoft runtime binaries are redistributed here.

- **Bach Installer.** The setup runtime inside `Marklet-Setup-*.exe` is a statically linked, MIT-licensed program with its own dependency tree (section 3). Nothing in the third-party tree is GPL, LGPL or AGPL; the GPL above applies to Marklet's own code.

## 2. What ships, and what it is built from

- **`marklet.exe`** the application. Its Rust backend statically links 187 crates (runtime dependencies only: build scripts, proc-macros and dev-dependencies are excluded), and its React frontend embeds 131 npm packages. Tauri's WebView2 bindings are MIT, the Rust standard library is MIT OR Apache-2.0.
- **`Marklet-Setup-<version>.exe`** the installer, built with [Bach Installer](https://github.com/usebach/bach-installer) 0.11.5 (MIT). Bach statically links its setup runtime into every setup file, which brings in 371 further crates (its window layer is built on GPUI, so the count is large).
- **Not bundled:** developer tooling, the documentation site, test dependencies, and the Microsoft Edge WebView2 runtime the app links Microsoft's loader but the runtime itself is a prerequisite installed and updated by Microsoft.
- **How the crate list is decided:** the walk follows the normal (non-build, non-dev) edges of the platform-filtered `cargo metadata` resolve graph for x86_64-pc-windows-msvc, skips crates whose only target is a proc-macro (they run at compile time), and therefore also leaves out the dependency lists of crates that only define types or specify build flags (`windows-*`, `windows-targets`), which add no shipped code.

How the lists are produced:

- Rust: `cargo metadata --filter-platform x86_64-pc-windows-msvc` for `src-tauri/Cargo.toml` and for Bach's `bach-setup` crate at tag `v0.11.5`, each walked over normal (non-build, non-dev, non-proc-macro) dependencies of the binary.
- Frontend: `dependencies` in `package.json`, walked over each package's own `dependencies` as installed in `node_modules`.
- Copyright lines are the `Â©` lines the packages ship in their `LICENSE*`/`COPYING`/`NOTICE` files, with licence boilerplate filtered out; where a package ships no notice, its declared authors are used.

## 3. Components by licence

Expressions are reproduced as each package declares them (`OR`, `AND`; `/` is an older spelling of `OR`). Components offering a choice such as `MIT OR Apache-2.0` may be used under either this build relies on both, so both texts appear in section 4. Paths are where the notice is reproduced once dependencies are installed.

### Application Rust (`marklet.exe`)

#### MIT 160 components

- `aho-corasick` 1.1.5 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/aho-corasick) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/aho-corasick-1.1.5/: `aho-corasick-1.1.5/COPYING`, `aho-corasick-1.1.5/LICENSE-MIT`, `aho-corasick-1.1.5/UNLICENSE`)
- `anyhow` 1.0.105 MIT OR Apache-2.0 [source](https://github.com/dtolnay/anyhow) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/anyhow-1.0.105/: `anyhow-1.0.105/LICENSE-APACHE`, `anyhow-1.0.105/LICENSE-MIT`)
- `base64` 0.23.1 MIT OR Apache-2.0 Â© 2025 Alice Maz, Marshall Pierce [source](https://github.com/marshallpierce/rust-base64) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/base64-0.23.1/: `base64-0.23.1/LICENSE-APACHE`, `base64-0.23.1/LICENSE-MIT`)
- `bit-set` 0.11.1 Apache-2.0 OR MIT Â© 2023 The Rust Project Developers [source](https://github.com/contain-rs/bit-vec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bit-set-0.11.1/: `bit-set-0.11.1/LICENSE-APACHE`, `bit-set-0.11.1/LICENSE-MIT`)
- `bit-vec` 0.10.2 Apache-2.0 OR MIT Â© 2023 The Rust Project Developers [source](https://github.com/contain-rs/bit-vec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bit-vec-0.10.2/: `bit-vec-0.10.2/LICENSE-APACHE`, `bit-vec-0.10.2/LICENSE-MIT`)
- `bitflags` 2.13.2 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/bitflags/bitflags) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bitflags-2.13.2/: `bitflags-2.13.2/LICENSE-APACHE`, `bitflags-2.13.2/LICENSE-MIT`)
- `brotli` 9.1.5 BSD-3-Clause AND MIT Â© 2016 Dropbox, Inc; Â© 2009, 2010, 2013-2016 by the Brotli Authors [source](https://github.com/dropbox/rust-brotli) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/brotli-9.1.5/: `brotli-9.1.5/LICENSE.BSD-3-Clause`, `brotli-9.1.5/LICENSE.MIT`)
- `brotli-decompressor` 6.4.2 BSD-3-Clause/MIT Â© 2016 Dropbox, Inc [source](https://github.com/dropbox/rust-brotli-decompressor) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/brotli-decompressor-6.4.2/: `brotli-decompressor-6.4.2/LICENSE`)
- `byteorder` 1.5.1 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/byteorder) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/byteorder-1.5.1/: `byteorder-1.5.1/COPYING`, `byteorder-1.5.1/LICENSE-MIT`, `byteorder-1.5.1/UNLICENSE`)
- `bytes` 1.12.2 MIT Â© 2018 Carl Lerche [source](https://github.com/tokio-rs/bytes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bytes-1.12.2/: `bytes-1.12.2/LICENSE`)
- `camino` 1.2.6 MIT OR Apache-2.0 [source](https://github.com/camino-rs/camino) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/camino-1.2.6/: `camino-1.2.6/LICENSE-APACHE`, `camino-1.2.6/LICENSE-MIT`)
- `cargo_metadata` 0.23.1 MIT [source](https://github.com/oli-obk/cargo_metadata) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cargo_metadata-0.23.1/: `cargo_metadata-0.23.1/LICENSE-MIT`)
- `cargo-platform` 0.3.3 MIT OR Apache-2.0 [source](https://github.com/rust-lang/cargo) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cargo-platform-0.3.3/: `cargo-platform-0.3.3/LICENSE-APACHE`, `cargo-platform-0.3.3/LICENSE-MIT`)
- `cfb` 0.14.0 MIT Â© 2017 Matthew D. Steele [source](https://github.com/mdsteele/rust-cfb) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cfb-0.14.0/: `cfb-0.14.0/LICENSE`)
- `cfg-if` 1.0.5 MIT OR Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/rust-lang/cfg-if) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cfg-if-1.0.5/: `cfg-if-1.0.5/LICENSE-APACHE`, `cfg-if-1.0.5/LICENSE-MIT`)
- `cookie` 0.18.4 MIT OR Apache-2.0 Â© 2017 Sergio Benitez; Â© 2014 Alex Chricton; Â© 2014 Alex Crichton [source](https://github.com/SergioBenitez/cookie-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cookie-0.18.4/: `cookie-0.18.4/LICENSE-APACHE`, `cookie-0.18.4/LICENSE-MIT`)
- `crossbeam-channel` 0.5.17 MIT OR Apache-2.0 Â© 2019 The Crossbeam Project Developers; Â© LAW IS PROHIBITED; Â© 2009 The Go Authors. All rights reserved [source](https://github.com/crossbeam-rs/crossbeam) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crossbeam-channel-0.5.17/: `crossbeam-channel-0.5.17/LICENSE-APACHE`, `crossbeam-channel-0.5.17/LICENSE-MIT`, `crossbeam-channel-0.5.17/LICENSE-THIRD-PARTY`)
- `crossbeam-utils` 0.8.23 MIT OR Apache-2.0 Â© 2019 The Crossbeam Project Developers [source](https://github.com/crossbeam-rs/crossbeam) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crossbeam-utils-0.8.23/: `crossbeam-utils-0.8.23/LICENSE-APACHE`, `crossbeam-utils-0.8.23/LICENSE-MIT`)
- `ctor` 1.0.14 Apache-2.0 OR MIT [source](https://github.com/mmastrac/linktime) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ctor-1.0.14/: `ctor-1.0.14/LICENSE-APACHE`, `ctor-1.0.14/LICENSE-MIT`)
- `deranged` 0.5.9 MIT OR Apache-2.0 Â© 2024 Jacob Pratt et al [source](https://github.com/jhpratt/deranged) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/deranged-0.5.9/: `deranged-0.5.9/LICENSE-Apache`, `deranged-0.5.9/LICENSE-MIT`)
- `derive_more` 2.1.1 MIT Â© 2016 Jelte Fennema [source](https://github.com/JelteF/derive_more) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/derive_more-2.1.1/: `derive_more-2.1.1/LICENSE`)
- `dirs` 7.0.0 MIT OR Apache-2.0 Â© 2018-2019 dirs-rs contributors [source](https://codeberg.org/dirs/dirs-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dirs-7.0.0/: `dirs-7.0.0/LICENSE-APACHE`, `dirs-7.0.0/LICENSE-MIT`)
- `dirs-sys` 0.5.0 MIT OR Apache-2.0 Â© 2018-2019 dirs-rs contributors [source](https://github.com/dirs-dev/dirs-sys-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dirs-sys-0.5.0/: `dirs-sys-0.5.0/LICENSE-APACHE`, `dirs-sys-0.5.0/LICENSE-MIT`)
- `dom_query` 0.30.0 MIT Â© 2023 Mykola Humanov [source](https://github.com/niklak/dom_query) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dom_query-0.30.0/: `dom_query-0.30.0/LICENSE`)
- `dpi` 0.1.2 Apache-2.0 AND MIT Â© 2018 Jorge Aparicio [source](https://github.com/rust-windowing/winit) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dpi-0.1.2/: `dpi-0.1.2/LICENSE`, `dpi-0.1.2/LICENSE-LIBM-MIT`)
- `dtoa` 1.0.11 MIT OR Apache-2.0 [source](https://github.com/dtolnay/dtoa) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dtoa-1.0.11/: `dtoa-1.0.11/LICENSE-APACHE`, `dtoa-1.0.11/LICENSE-MIT`)
- `dyn-clone` 1.0.20 MIT OR Apache-2.0 [source](https://github.com/dtolnay/dyn-clone) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dyn-clone-1.0.20/: `dyn-clone-1.0.20/LICENSE-APACHE`, `dyn-clone-1.0.20/LICENSE-MIT`)
- `equivalent` 1.0.3 Apache-2.0 OR MIT Â© 2016--2023 [source](https://github.com/indexmap-rs/equivalent) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/equivalent-1.0.3/: `equivalent-1.0.3/LICENSE-APACHE`, `equivalent-1.0.3/LICENSE-MIT`)
- `erased-serde` 0.4.11 MIT OR Apache-2.0 [source](https://github.com/dtolnay/erased-serde) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/erased-serde-0.4.11/: `erased-serde-0.4.11/LICENSE-APACHE`, `erased-serde-0.4.11/LICENSE-MIT`)
- `file-id` 0.2.3 MIT OR Apache-2.0 Â© 2023 Notify Contributors [source](https://github.com/notify-rs/notify) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/file-id-0.2.3/: `file-id-0.2.3/LICENSE-APACHE`, `file-id-0.2.3/LICENSE-MIT`)
- `float-ord` 0.3.2 MIT / Apache-2.0 Â© 2015 The rust-float-ord Developers [source](https://github.com/notriddle/rust-float-ord) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/float-ord-0.3.2/: `float-ord-0.3.2/LICENSE-APACHE`, `float-ord-0.3.2/LICENSE-MIT`)
- `fnv` 1.0.7 Apache-2.0 / MIT Â© 2017 Contributors [source](https://github.com/servo/rust-fnv) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/fnv-1.0.7/: `fnv-1.0.7/LICENSE-APACHE`, `fnv-1.0.7/LICENSE-MIT`)
- `font-kit` 0.14.3 MIT OR Apache-2.0 [source](https://github.com/servo/font-kit) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/font-kit-0.14.3/: `font-kit-0.14.3/LICENSE-APACHE`, `font-kit-0.14.3/LICENSE-MIT`)
- `form_urlencoded` 1.2.3 MIT OR Apache-2.0 Â© 2013-2016 The rust-url developers [source](https://github.com/servo/rust-url) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/form_urlencoded-1.2.3/: `form_urlencoded-1.2.3/LICENSE-APACHE`, `form_urlencoded-1.2.3/LICENSE-MIT`)
- `getrandom` 0.3.4 MIT OR Apache-2.0 Â© 2018-2025 The rust-random Project Developers; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/getrandom) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/getrandom-0.3.4/: `getrandom-0.3.4/LICENSE-APACHE`, `getrandom-0.3.4/LICENSE-MIT`)
- `getrandom` 0.4.4 MIT OR Apache-2.0 Â© 2018-2026 The rust-random Project Developers; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/getrandom) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/getrandom-0.4.4/: `getrandom-0.4.4/LICENSE-APACHE`, `getrandom-0.4.4/LICENSE-MIT`)
- `glob` 0.3.4 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/glob) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/glob-0.3.4/: `glob-0.3.4/LICENSE-APACHE`, `glob-0.3.4/LICENSE-MIT`)
- `hashbrown` 0.12.3 MIT OR Apache-2.0 Â© 2016 Amanieu d'Antras [source](https://github.com/rust-lang/hashbrown) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hashbrown-0.12.3/: `hashbrown-0.12.3/LICENSE-APACHE`, `hashbrown-0.12.3/LICENSE-MIT`)
- `hashbrown` 0.17.2 MIT OR Apache-2.0 Â© 2016 Amanieu d'Antras [source](https://github.com/rust-lang/hashbrown) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hashbrown-0.17.2/: `hashbrown-0.17.2/LICENSE-APACHE`, `hashbrown-0.17.2/LICENSE-MIT`)
- `heck` 0.5.0 MIT OR Apache-2.0 Â© 2015 The Rust Project Developers [source](https://github.com/withoutboats/heck) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/heck-0.5.0/: `heck-0.5.0/LICENSE-APACHE`, `heck-0.5.0/LICENSE-MIT`)
- `html5ever` 0.40.1 MIT OR Apache-2.0 Â© 2014 The html5ever Project Developers [source](https://github.com/servo/html5ever) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/html5ever-0.40.1/: `html5ever-0.40.1/LICENSE-APACHE`, `html5ever-0.40.1/LICENSE-MIT`)
- `http` 1.6.0 MIT OR Apache-2.0 Â© 2017 http-rs authors [source](https://github.com/hyperium/http) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/http-1.6.0/: `http-1.6.0/LICENSE-APACHE`, `http-1.6.0/LICENSE-MIT`)
- `idna` 1.1.0 MIT OR Apache-2.0 Â© 2013-2025 The rust-url developers [source](https://github.com/servo/rust-url/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/idna-1.1.0/: `idna-1.1.0/LICENSE-APACHE`, `idna-1.1.0/LICENSE-MIT`)
- `idna_adapter` 1.2.2 Apache-2.0 OR MIT [source](https://github.com/hsivonen/idna_adapter) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/idna_adapter-1.2.2/: `idna_adapter-1.2.2/LICENSE-APACHE`, `idna_adapter-1.2.2/LICENSE-MIT`)
- `indexmap` 1.9.3 Apache-2.0 OR MIT Â© 2016--2017 [source](https://github.com/bluss/indexmap) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/indexmap-1.9.3/: `indexmap-1.9.3/LICENSE-APACHE`, `indexmap-1.9.3/LICENSE-MIT`)
- `indexmap` 2.15.0 Apache-2.0 OR MIT Â© 2016--2017 [source](https://github.com/indexmap-rs/indexmap) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/indexmap-2.15.0/: `indexmap-2.15.0/LICENSE-APACHE`, `indexmap-2.15.0/LICENSE-MIT`)
- `infer` 0.22.0 MIT Â© 2019 Bojan [source](https://github.com/bojand/infer) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/infer-0.22.0/: `infer-0.22.0/LICENSE`)
- `itoa` 1.0.19 MIT OR Apache-2.0 [source](https://github.com/dtolnay/itoa) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/itoa-1.0.19/: `itoa-1.0.19/LICENSE-APACHE`, `itoa-1.0.19/LICENSE-MIT`)
- `json-patch` 5.0.0 MIT/Apache-2.0 Â© 2017 Ivan Dubrov [source](https://github.com/idubrov/json-patch) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/json-patch-5.0.0/: `json-patch-5.0.0/LICENSE-APACHE`, `json-patch-5.0.0/LICENSE-MIT`)
- `jsonptr` 0.8.2 MIT OR Apache-2.0 Â© 2024 Chance Dinkins; Â© 2022 Chance Dinkins [source](https://github.com/chanced/jsonptr) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/jsonptr-0.8.2/: `jsonptr-0.8.2/LICENSE-APACHE`, `jsonptr-0.8.2/LICENSE-MIT`)
- `keyboard-types` 0.8.3 MIT OR Apache-2.0 Â© 2017 Pyfisch [source](https://github.com/rust-windowing/keyboard-types) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/keyboard-types-0.8.3/: `keyboard-types-0.8.3/LICENSE-APACHE`, `keyboard-types-0.8.3/LICENSE-MIT`)
- `lazy_static` 1.5.1 MIT OR Apache-2.0 [source](https://github.com/rust-lang-nursery/lazy-static.rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/lazy_static-1.5.1/: `lazy_static-1.5.1/LICENSE-APACHE`, `lazy_static-1.5.1/LICENSE-MIT`)
- `libc` 0.2.191 MIT OR Apache-2.0 Â© The Rust Project Developers [source](https://github.com/rust-lang/libc) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/libc-0.2.191/: `libc-0.2.191/LICENSE-APACHE`, `libc-0.2.191/LICENSE-MIT`)
- `lock_api` 0.4.14 MIT OR Apache-2.0 Â© 2016 The Rust Project Developers [source](https://github.com/Amanieu/parking_lot) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/lock_api-0.4.14/: `lock_api-0.4.14/LICENSE-APACHE`, `lock_api-0.4.14/LICENSE-MIT`)
- `log` 0.4.35 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/log) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/log-0.4.35/: `log-0.4.35/LICENSE-APACHE`, `log-0.4.35/LICENSE-MIT`)
- `markup5ever` 0.40.0 MIT OR Apache-2.0 Â© 2014 The html5ever Project Developers [source](https://github.com/servo/html5ever) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/markup5ever-0.40.0/: `markup5ever-0.40.0/LICENSE-APACHE`, `markup5ever-0.40.0/LICENSE-MIT`)
- `memchr` 2.8.4 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/memchr) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/memchr-2.8.4/: `memchr-2.8.4/COPYING`, `memchr-2.8.4/LICENSE-MIT`, `memchr-2.8.4/UNLICENSE`)
- `mime` 0.3.18 MIT OR Apache-2.0 Â© 2014 Sean McArthur [source](https://github.com/hyperium/mime) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/mime-0.3.18/: `mime-0.3.18/LICENSE-APACHE`, `mime-0.3.18/LICENSE-MIT`)
- `mio` 1.2.6 MIT Â© 2014 Carl Lerche and other MIO contributors [source](https://github.com/tokio-rs/mio) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/mio-1.2.6/: `mio-1.2.6/LICENSE`)
- `muda` 0.22.2 Apache-2.0 OR MIT Â© 2022-2022 Tauri Programme within The Commons Conservancy [source](https://github.com/tauri-apps/muda) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/muda-0.22.2/: `muda-0.22.2/LICENSE-APACHE`, `muda-0.22.2/LICENSE-MIT`, `muda-0.22.2/LICENSE.spdx`)
- `new_debug_unreachable` 1.0.6 MIT Â© 2015 Jonathan Reem [source](https://github.com/mbrubeck/rust-debug-unreachable) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/new_debug_unreachable-1.0.6/: `new_debug_unreachable-1.0.6/LICENSE-MIT`)
- `notify-debouncer-full` 0.5.0 MIT OR Apache-2.0 Â© 2023 Notify Contributors [source](https://github.com/notify-rs/notify) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/notify-debouncer-full-0.5.0/: `notify-debouncer-full-0.5.0/LICENSE-APACHE`, `notify-debouncer-full-0.5.0/LICENSE-MIT`)
- `notify-types` 2.3.1 MIT OR Apache-2.0 Â© 2023 Notify Contributors [source](https://github.com/notify-rs/notify) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/notify-types-2.3.1/: `notify-types-2.3.1/LICENSE-APACHE`, `notify-types-2.3.1/LICENSE-MIT`)
- `num-conv` 0.2.2 MIT OR Apache-2.0 Â© Jacob Pratt [source](https://github.com/jhpratt/num-conv) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num-conv-0.2.2/: `num-conv-0.2.2/LICENSE-Apache`, `num-conv-0.2.2/LICENSE-MIT`)
- `open` 5.4.5 MIT [source](https://github.com/Byron/open-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/open-5.4.5/: `open-5.4.5/LICENSE.md`)
- `parking_lot` 0.12.5 MIT OR Apache-2.0 Â© 2016 The Rust Project Developers [source](https://github.com/Amanieu/parking_lot) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/parking_lot-0.12.5/: `parking_lot-0.12.5/LICENSE-APACHE`, `parking_lot-0.12.5/LICENSE-MIT`)
- `parking_lot_core` 0.9.12 MIT OR Apache-2.0 Â© 2016 The Rust Project Developers [source](https://github.com/Amanieu/parking_lot) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/parking_lot_core-0.9.12/: `parking_lot_core-0.9.12/LICENSE-APACHE`, `parking_lot_core-0.9.12/LICENSE-MIT`)
- `pathfinder_geometry` 0.5.1 MIT/Apache-2.0 [source](https://github.com/servo/pathfinder)
- `pathfinder_simd` 0.5.7 MIT OR Apache-2.0 [source](https://github.com/servo/pathfinder)
- `percent-encoding` 2.3.2 MIT OR Apache-2.0 Â© 2013-2025 The rust-url developers [source](https://github.com/servo/rust-url/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/percent-encoding-2.3.2/: `percent-encoding-2.3.2/LICENSE-APACHE`, `percent-encoding-2.3.2/LICENSE-MIT`)
- `phf` 0.14.0 MIT Â© 2014-2022 Steven Fackler, Yuki Okushi [source](https://github.com/rust-phf/rust-phf) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/phf-0.14.0/: `phf-0.14.0/LICENSE`)
- `phf_shared` 0.14.0 MIT Â© 2014-2022 Steven Fackler, Yuki Okushi [source](https://github.com/rust-phf/rust-phf) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/phf_shared-0.14.0/: `phf_shared-0.14.0/LICENSE`)
- `pin-project-lite` 0.2.19 Apache-2.0 OR MIT [source](https://github.com/taiki-e/pin-project-lite) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pin-project-lite-0.2.19/: `pin-project-lite-0.2.19/LICENSE-APACHE`, `pin-project-lite-0.2.19/LICENSE-MIT`)
- `plist` 1.10.5 MIT Â© 2015 Edward Barnard [source](https://github.com/ebarnard/rust-plist/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/plist-1.10.5/: `plist-1.10.5/LICENCE`)
- `powerfmt` 0.2.1 MIT OR Apache-2.0 Â© 2023 Jacob Pratt et al [source](https://github.com/jhpratt/powerfmt) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/powerfmt-0.2.1/: `powerfmt-0.2.1/LICENSE-Apache`, `powerfmt-0.2.1/LICENSE-MIT`)
- `precomputed-hash` 0.1.1 MIT Â© 2017 Emilio Cobos Álvarez [source](https://github.com/emilio/precomputed-hash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/precomputed-hash-0.1.1/: `precomputed-hash-0.1.1/LICENSE`)
- `proc-macro2` 1.0.107 MIT OR Apache-2.0 [source](https://github.com/dtolnay/proc-macro2) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/proc-macro2-1.0.107/: `proc-macro2-1.0.107/LICENSE-APACHE`, `proc-macro2-1.0.107/LICENSE-MIT`)
- `quick-xml` 0.42.0 MIT Â© 2016 Johann Tuffe [source](https://github.com/tafia/quick-xml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/quick-xml-0.42.0/: `quick-xml-0.42.0/LICENSE-MIT.md`)
- `quote` 1.0.47 MIT OR Apache-2.0 [source](https://github.com/dtolnay/quote) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/quote-1.0.47/: `quote-1.0.47/LICENSE-APACHE`, `quote-1.0.47/LICENSE-MIT`)
- `raw-window-handle` 0.6.2 MIT OR Apache-2.0 OR Zlib Â© 2019 Osspial; Â© 2020 Osspial [source](https://github.com/rust-windowing/raw-window-handle) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/raw-window-handle-0.6.2/: `raw-window-handle-0.6.2/LICENSE-APACHE.md`, `raw-window-handle-0.6.2/LICENSE-MIT.md`, `raw-window-handle-0.6.2/LICENSE-ZLIB.md`)
- `regex` 1.13.2 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/regex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/regex-1.13.2/: `regex-1.13.2/LICENSE-APACHE`, `regex-1.13.2/LICENSE-MIT`)
- `regex-automata` 0.4.19 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/regex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/regex-automata-0.4.19/: `regex-automata-0.4.19/LICENSE-APACHE`, `regex-automata-0.4.19/LICENSE-MIT`)
- `regex-syntax` 0.8.12 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/regex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/regex-syntax-0.8.12/: `regex-syntax-0.8.12/LICENSE-APACHE`, `regex-syntax-0.8.12/LICENSE-MIT`)
- `rfd` 0.15.4 MIT Â© 2022 Bartłomiej Maryńczak [source](https://github.com/PolyMeilex/rfd) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rfd-0.15.4/: `rfd-0.15.4/LICENSE`)
- `rustc-hash` 2.1.4 Apache-2.0 OR MIT Â© The Rust Project Developers [source](https://github.com/rust-lang/rustc-hash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustc-hash-2.1.4/: `rustc-hash-2.1.4/LICENSE-APACHE`, `rustc-hash-2.1.4/LICENSE-MIT`)
- `same-file` 1.0.6 Unlicense/MIT Â© 2017 Andrew Gallant [source](https://github.com/BurntSushi/same-file) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/same-file-1.0.6/: `same-file-1.0.6/COPYING`, `same-file-1.0.6/LICENSE-MIT`, `same-file-1.0.6/UNLICENSE`)
- `schemars` 0.8.22 MIT Â© 2019 Graham Esau [source](https://github.com/GREsau/schemars) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/schemars-0.8.22/: `schemars-0.8.22/LICENSE`)
- `scopeguard` 1.2.0 MIT OR Apache-2.0 Â© 2016-2019 Ulrik Sverdrup "bluss" and scopeguard developers [source](https://github.com/bluss/scopeguard) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/scopeguard-1.2.0/: `scopeguard-1.2.0/LICENSE-APACHE`, `scopeguard-1.2.0/LICENSE-MIT`)
- `semver` 1.0.28 MIT OR Apache-2.0 [source](https://github.com/dtolnay/semver) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/semver-1.0.28/: `semver-1.0.28/LICENSE-APACHE`, `semver-1.0.28/LICENSE-MIT`)
- `serde` 1.0.230 MIT OR Apache-2.0 [source](https://github.com/serde-rs/serde) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde-1.0.230/: `serde-1.0.230/LICENSE-APACHE`, `serde-1.0.230/LICENSE-MIT`)
- `serde_core` 1.0.230 MIT OR Apache-2.0 [source](https://github.com/serde-rs/serde) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_core-1.0.230/: `serde_core-1.0.230/LICENSE-APACHE`, `serde_core-1.0.230/LICENSE-MIT`)
- `serde_json` 1.0.157 MIT OR Apache-2.0 [source](https://github.com/serde-rs/json) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_json-1.0.157/: `serde_json-1.0.157/LICENSE-APACHE`, `serde_json-1.0.157/LICENSE-MIT`)
- `serde_spanned` 1.1.3 MIT OR Apache-2.0 [source](https://github.com/toml-rs/toml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_spanned-1.1.3/: `serde_spanned-1.1.3/LICENSE-APACHE`, `serde_spanned-1.1.3/LICENSE-MIT`)
- `serde_with` 3.25.0 MIT OR Apache-2.0 Â© 2015 [source](https://github.com/jonasbb/serde_with/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_with-3.25.0/: `serde_with-3.25.0/LICENSE-APACHE`, `serde_with-3.25.0/LICENSE-MIT`)
- `serde-untagged` 0.1.9 MIT OR Apache-2.0 [source](https://github.com/dtolnay/serde-untagged) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde-untagged-0.1.9/: `serde-untagged-0.1.9/LICENSE-APACHE`, `serde-untagged-0.1.9/LICENSE-MIT`)
- `serialize-to-javascript` 0.1.2 MIT OR Apache-2.0 Â© 2021 Chip Reed [source](https://github.com/chippers/serialize-to-javascript) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serialize-to-javascript-0.1.2/: `serialize-to-javascript-0.1.2/LICENSE-APACHE`, `serialize-to-javascript-0.1.2/LICENSE-MIT`)
- `servo_arc` 0.5.0 MIT OR Apache-2.0 Â© The Servo Project Developers [source](https://github.com/servo/stylo) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/servo_arc-0.5.0/: `servo_arc-0.5.0/LICENSE-APACHE`, `servo_arc-0.5.0/LICENSE-MIT`)
- `siphasher` 1.0.5 MIT OR Apache-2.0 Â© 2012-2016 The Rust Project Developers; Â© 2016-2026 Frank Denis [source](https://github.com/jedisct1/rust-siphash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/siphasher-1.0.5/: `siphasher-1.0.5/COPYING`, `siphasher-1.0.5/LICENSE-APACHE`, `siphasher-1.0.5/LICENSE-MIT`)
- `smallvec` 1.16.6 MIT OR Apache-2.0 Â© 2018 The Servo Project Developers [source](https://github.com/smallvec/smallvec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/smallvec-1.16.6/: `smallvec-1.16.6/LICENSE-APACHE`, `smallvec-1.16.6/LICENSE-MIT`)
- `socket2` 0.6.7 MIT OR Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/rust-lang/socket2) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/socket2-0.6.7/: `socket2-0.6.7/LICENSE-APACHE`, `socket2-0.6.7/LICENSE-MIT`)
- `softbuffer` 0.4.8 MIT OR Apache-2.0 Â© 2022 Kirill Chibisov [source](https://github.com/rust-windowing/softbuffer) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/softbuffer-0.4.8/: `softbuffer-0.4.8/LICENSE-APACHE`, `softbuffer-0.4.8/LICENSE-MIT`)
- `stable_deref_trait` 1.2.1 MIT OR Apache-2.0 Â© 2017 Robert Grosse [source](https://github.com/storyyeller/stable_deref_trait) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/stable_deref_trait-1.2.1/: `stable_deref_trait-1.2.1/LICENSE-APACHE`, `stable_deref_trait-1.2.1/LICENSE-MIT`)
- `string_cache` 0.11.0 MIT OR Apache-2.0 Â© 2012-2013 Mozilla Foundation [source](https://github.com/servo/string-cache) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/string_cache-0.11.0/: `string_cache-0.11.0/LICENSE-APACHE`, `string_cache-0.11.0/LICENSE-MIT`)
- `tauri` 2.13.0 Apache-2.0 OR MIT Â© 2017 - Present Tauri Apps Contributors [source](https://github.com/tauri-apps/tauri) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tauri-2.13.0/: `tauri-2.13.0/LICENSE-APACHE-2.0`, `tauri-2.13.0/LICENSE-MIT`)
- `tauri-plugin-opener` 2.7.3 Apache-2.0 OR MIT Â© 2017 - Present Tauri Apps Contributors [source](https://github.com/tauri-apps/plugins-workspace) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tauri-plugin-opener-2.7.3/: `tauri-plugin-opener-2.7.3/LICENSE.spdx`, `tauri-plugin-opener-2.7.3/LICENSE_APACHE-2.0`, `tauri-plugin-opener-2.7.3/LICENSE_MIT`)
- `tauri-plugin-single-instance` 2.5.5 Apache-2.0 OR MIT Â© 2017 - Present The Tauri Programme in the Commons Conservancy [source](https://github.com/tauri-apps/plugins-workspace) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tauri-plugin-single-instance-2.5.5/: `tauri-plugin-single-instance-2.5.5/LICENSE.spdx`, `tauri-plugin-single-instance-2.5.5/LICENSE_APACHE-2.0`, `tauri-plugin-single-instance-2.5.5/LICENSE_MIT`)
- `tauri-runtime` 2.13.0 Apache-2.0 OR MIT Â© 2017 - Present Tauri Apps Contributors [source](https://github.com/tauri-apps/tauri) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tauri-runtime-2.13.0/: `tauri-runtime-2.13.0/LICENSE-APACHE-2.0`, `tauri-runtime-2.13.0/LICENSE-MIT`)
- `tauri-runtime-wry` 2.13.0 Apache-2.0 OR MIT Â© 2017 - Present Tauri Apps Contributors [source](https://github.com/tauri-apps/tauri) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tauri-runtime-wry-2.13.0/: `tauri-runtime-wry-2.13.0/LICENSE-APACHE-2.0`, `tauri-runtime-wry-2.13.0/LICENSE-MIT`)
- `tauri-utils` 2.11.1 Apache-2.0 OR MIT Â© 2017 - Present Tauri Apps Contributors [source](https://github.com/tauri-apps/tauri) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tauri-utils-2.11.1/: `tauri-utils-2.11.1/LICENSE-APACHE-2.0`, `tauri-utils-2.11.1/LICENSE-MIT`)
- `tendril` 0.5.1 MIT OR Apache-2.0 Â© 2015 Keegan McAllister [source](https://github.com/servo/html5ever) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tendril-0.5.1/: `tendril-0.5.1/LICENSE-APACHE`, `tendril-0.5.1/LICENSE-MIT`)
- `thiserror` 2.0.21 MIT OR Apache-2.0 [source](https://github.com/dtolnay/thiserror) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/thiserror-2.0.21/: `thiserror-2.0.21/LICENSE-APACHE`, `thiserror-2.0.21/LICENSE-MIT`)
- `time` 0.3.55 MIT OR Apache-2.0 Â© Jacob Pratt et al [source](https://github.com/time-rs/time) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/time-0.3.55/: `time-0.3.55/LICENSE-Apache`, `time-0.3.55/LICENSE-MIT`)
- `time-core` 0.1.9 MIT OR Apache-2.0 Â© Jacob Pratt et al [source](https://github.com/time-rs/time) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/time-core-0.1.9/: `time-core-0.1.9/LICENSE-Apache`, `time-core-0.1.9/LICENSE-MIT`)
- `tokio` 1.54.2 MIT Â© Tokio Contributors [source](https://github.com/tokio-rs/tokio) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.2/: `tokio-1.54.2/LICENSE`)
- `toml` 1.2.3+spec-1.1.0 MIT OR Apache-2.0 [source](https://github.com/toml-rs/toml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/toml-1.2.3+spec-1.1.0/: `toml-1.2.3+spec-1.1.0/LICENSE-APACHE`, `toml-1.2.3+spec-1.1.0/LICENSE-MIT`)
- `toml_datetime` 1.1.3+spec-1.1.0 MIT OR Apache-2.0 [source](https://github.com/toml-rs/toml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/toml_datetime-1.1.3+spec-1.1.0/: `toml_datetime-1.1.3+spec-1.1.0/LICENSE-APACHE`, `toml_datetime-1.1.3+spec-1.1.0/LICENSE-MIT`)
- `toml_parser` 1.1.7+spec-1.1.0 MIT OR Apache-2.0 [source](https://github.com/toml-rs/toml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/toml_parser-1.1.7+spec-1.1.0/: `toml_parser-1.1.7+spec-1.1.0/LICENSE-APACHE`, `toml_parser-1.1.7+spec-1.1.0/LICENSE-MIT`)
- `toml_writer` 1.2.0+spec-1.1.0 MIT OR Apache-2.0 [source](https://github.com/toml-rs/toml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/toml_writer-1.2.0+spec-1.1.0/: `toml_writer-1.2.0+spec-1.1.0/LICENSE-APACHE`, `toml_writer-1.2.0+spec-1.1.0/LICENSE-MIT`)
- `tracing` 0.1.44 MIT Â© 2019 Tokio Contributors [source](https://github.com/tokio-rs/tracing) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tracing-0.1.44/: `tracing-0.1.44/LICENSE`)
- `tracing-core` 0.1.37 MIT Â© 2019 Tokio Contributors [source](https://github.com/tokio-rs/tracing) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tracing-core-0.1.37/: `tracing-core-0.1.37/LICENSE`)
- `tray-icon` 0.27.0 MIT OR Apache-2.0 Â© 2022-2022 Tauri Programme within The Commons Conservancy [source](https://github.com/tauri-apps/tray-icon) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tray-icon-0.27.0/: `tray-icon-0.27.0/LICENSE-APACHE`, `tray-icon-0.27.0/LICENSE-MIT`, `tray-icon-0.27.0/LICENSE.spdx`)
- `typeid` 1.0.3 MIT OR Apache-2.0 [source](https://github.com/dtolnay/typeid) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/typeid-1.0.3/: `typeid-1.0.3/LICENSE-APACHE`, `typeid-1.0.3/LICENSE-MIT`)
- `unicode-ident` 1.0.27 (MIT OR Apache-2.0) AND Unicode-3.0 [source](https://github.com/dtolnay/unicode-ident) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-ident-1.0.27/: `unicode-ident-1.0.27/LICENSE-APACHE`, `unicode-ident-1.0.27/LICENSE-MIT`, `unicode-ident-1.0.27/LICENSE-UNICODE`)
- `unicode-segmentation` 1.14.0 MIT OR Apache-2.0 Â© 2015 The Rust Project Developers [source](https://github.com/unicode-rs/unicode-segmentation) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-segmentation-1.14.0/: `unicode-segmentation-1.14.0/LICENSE-APACHE`, `unicode-segmentation-1.14.0/LICENSE-MIT`)
- `url` 2.5.9 MIT OR Apache-2.0 Â© 2013-2025 The rust-url developers [source](https://github.com/servo/rust-url) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/url-2.5.9/: `url-2.5.9/LICENSE-APACHE`, `url-2.5.9/LICENSE-MIT`)
- `urlpattern` 0.6.0 MIT Â© 2021 the Deno authors [source](https://github.com/denoland/rust-urlpattern) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/urlpattern-0.6.0/: `urlpattern-0.6.0/LICENSE`)
- `utf_types` 1.0.0 Apache-2.0 OR MIT Â© Mozilla Foundation [source](https://github.com/hsivonen/utf_types) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/utf_types-1.0.0/: `utf_types-1.0.0/LICENSE-APACHE`, `utf_types-1.0.0/LICENSE-MIT`)
- `utf8_iter` 1.1.0 Apache-2.0 OR MIT Â© Mozilla Foundation [source](https://github.com/hsivonen/utf8_iter) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/utf8_iter-1.1.0/: `utf8_iter-1.1.0/LICENSE-APACHE`, `utf8_iter-1.1.0/LICENSE-MIT`)
- `uuid` 1.29.3 Apache-2.0 OR MIT Â© 2014 The Rust Project Developers; Â© 2018 Ashley Mannix, Christopher Armstrong, Dylan DPC, Hunar Roop Kahlon [source](https://github.com/uuid-rs/uuid) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/uuid-1.29.3/: `uuid-1.29.3/LICENSE-APACHE`, `uuid-1.29.3/LICENSE-MIT`)
- `walkdir` 2.5.1 Unlicense/MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/walkdir) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/walkdir-2.5.1/: `walkdir-2.5.1/COPYING`, `walkdir-2.5.1/LICENSE-MIT`, `walkdir-2.5.1/UNLICENSE`)
- `web_atoms` 0.3.0 MIT OR Apache-2.0 Â© 2014 The html5ever Project Developers [source](https://github.com/servo/html5ever) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/web_atoms-0.3.0/: `web_atoms-0.3.0/LICENSE-APACHE`, `web_atoms-0.3.0/LICENSE-MIT`)
- `web-time` 1.1.0 MIT OR Apache-2.0 Â© 2023 dAxpeDDa [source](https://github.com/daxpedda/web-time) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/web-time-1.1.0/: `web-time-1.1.0/LICENSE-APACHE`, `web-time-1.1.0/LICENSE-MIT`)
- `webview2-com` 0.39.1 MIT [source](https://github.com/wravery/webview2-rs)
- `webview2-com-sys` 0.39.1 MIT [source](https://github.com/wravery/webview2-rs)
- `winapi` 0.3.9 MIT/Apache-2.0 Â© 2015-2018 The winapi-rs Developers [source](https://github.com/retep998/winapi-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/winapi-0.3.9/: `winapi-0.3.9/LICENSE-APACHE`, `winapi-0.3.9/LICENSE-MIT`)
- `winapi-util` 0.1.11 Unlicense OR MIT Â© 2017 Andrew Gallant [source](https://github.com/BurntSushi/winapi-util) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/winapi-util-0.1.11/: `winapi-util-0.1.11/COPYING`, `winapi-util-0.1.11/LICENSE-MIT`, `winapi-util-0.1.11/UNLICENSE`)
- `window-vibrancy` 0.8.1 Apache-2.0 OR MIT Â© 2020-2022 Tauri Programme within The Commons Conservancy [source](https://github.com/tauri-apps/tauri-plugin-vibrancy) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/window-vibrancy-0.8.1/: `window-vibrancy-0.8.1/LICENSE-APACHE`, `window-vibrancy-0.8.1/LICENSE-MIT`, `window-vibrancy-0.8.1/LICENSE.spdx`)
- `windows` 0.62.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-0.62.2/: `windows-0.62.2/license-apache-2.0`, `windows-0.62.2/license-mit`)
- `windows_x86_64_msvc` 0.52.6 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows_x86_64_msvc-0.52.6/: `windows_x86_64_msvc-0.52.6/license-apache-2.0`, `windows_x86_64_msvc-0.52.6/license-mit`)
- `windows_x86_64_msvc` 0.53.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows_x86_64_msvc-0.53.1/: `windows_x86_64_msvc-0.53.1/license-apache-2.0`, `windows_x86_64_msvc-0.53.1/license-mit`)
- `windows-collections` 0.3.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-collections-0.3.2/: `windows-collections-0.3.2/license-apache-2.0`, `windows-collections-0.3.2/license-mit`)
- `windows-core` 0.62.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-core-0.62.2/: `windows-core-0.62.2/license-apache-2.0`, `windows-core-0.62.2/license-mit`)
- `windows-future` 0.3.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-future-0.3.2/: `windows-future-0.3.2/license-apache-2.0`, `windows-future-0.3.2/license-mit`)
- `windows-link` 0.101.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-link-0.101.0/: `windows-link-0.101.0/license-apache-2.0`, `windows-link-0.101.0/license-mit`)
- `windows-link` 0.2.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-link-0.2.1/: `windows-link-0.2.1/license-apache-2.0`, `windows-link-0.2.1/license-mit`)
- `windows-numerics` 0.3.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-numerics-0.3.1/: `windows-numerics-0.3.1/license-apache-2.0`, `windows-numerics-0.3.1/license-mit`)
- `windows-result` 0.4.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-result-0.4.1/: `windows-result-0.4.1/license-apache-2.0`, `windows-result-0.4.1/license-mit`)
- `windows-strings` 0.5.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-strings-0.5.1/: `windows-strings-0.5.1/license-apache-2.0`, `windows-strings-0.5.1/license-mit`)
- `windows-sys` 0.101.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-sys-0.101.0/: `windows-sys-0.101.0/license-apache-2.0`, `windows-sys-0.101.0/license-mit`)
- `windows-sys` 0.59.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-sys-0.59.0/: `windows-sys-0.59.0/license-apache-2.0`, `windows-sys-0.59.0/license-mit`)
- `windows-sys` 0.60.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-sys-0.60.2/: `windows-sys-0.60.2/license-apache-2.0`, `windows-sys-0.60.2/license-mit`)
- `windows-sys` 0.61.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-sys-0.61.2/: `windows-sys-0.61.2/license-apache-2.0`, `windows-sys-0.61.2/license-mit`)
- `windows-targets` 0.52.6 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-targets-0.52.6/: `windows-targets-0.52.6/license-apache-2.0`, `windows-targets-0.52.6/license-mit`)
- `windows-targets` 0.53.5 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-targets-0.53.5/: `windows-targets-0.53.5/license-apache-2.0`, `windows-targets-0.53.5/license-mit`)
- `windows-threading` 0.2.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-threading-0.2.1/: `windows-threading-0.2.1/license-apache-2.0`, `windows-threading-0.2.1/license-mit`)
- `windows-version` 0.1.7 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-version-0.1.7/: `windows-version-0.1.7/license-apache-2.0`, `windows-version-0.1.7/license-mit`)
- `winnow` 1.0.5 MIT [source](https://github.com/winnow-rs/winnow) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/winnow-1.0.5/: `winnow-1.0.5/LICENSE-MIT`)
- `wio` 0.2.2 MIT/Apache-2.0 Â© 2015 The winapi-rs Developers [source](https://github.com/retep998/wio-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/wio-0.2.2/: `wio-0.2.2/LICENSE-APACHE`, `wio-0.2.2/LICENSE-MIT`)
- `wry` 0.58.2 Apache-2.0 OR MIT Â© 2020-2023 Ngo Iok Ui & Tauri Programme within The Commons Conservancy [source](https://github.com/tauri-apps/wry) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/wry-0.58.2/: `wry-0.58.2/LICENSE-APACHE`, `wry-0.58.2/LICENSE-MIT`, `wry-0.58.2/LICENSE.spdx`)
- `zmij` 1.0.23 MIT [source](https://github.com/dtolnay/zmij) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zmij-1.0.23/: `zmij-1.0.23/LICENSE-MIT`)

#### Unicode-3.0 15 components

- `icu_collections` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_collections-2.4.0/: `icu_collections-2.4.0/LICENSE`)
- `icu_locale_core` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_locale_core-2.4.0/: `icu_locale_core-2.4.0/LICENSE`)
- `icu_normalizer` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_normalizer-2.4.0/: `icu_normalizer-2.4.0/LICENSE`)
- `icu_normalizer_data` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_normalizer_data-2.4.0/: `icu_normalizer_data-2.4.0/LICENSE`)
- `icu_properties` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_properties-2.4.0/: `icu_properties-2.4.0/LICENSE`)
- `icu_properties_data` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_properties_data-2.4.0/: `icu_properties_data-2.4.0/LICENSE`)
- `icu_provider` 2.4.0 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/icu_provider-2.4.0/: `icu_provider-2.4.0/LICENSE`)
- `litemap` 0.8.3 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/litemap-0.8.3/: `litemap-0.8.3/LICENSE`)
- `potential_utf` 0.1.6 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/potential_utf-0.1.6/: `potential_utf-0.1.6/LICENSE`)
- `tinystr` 0.8.5 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tinystr-0.8.5/: `tinystr-0.8.5/LICENSE`)
- `writeable` 0.6.4 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/writeable-0.6.4/: `writeable-0.6.4/LICENSE`)
- `yoke` 0.8.4 Unicode-3.0 [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/yoke-0.8.4/: `yoke-0.8.4/LICENSE`)
- `zerofrom` 0.1.8 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zerofrom-0.1.8/: `zerofrom-0.1.8/LICENSE`)
- `zerotrie` 0.2.5 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zerotrie-0.2.5/: `zerotrie-0.2.5/LICENSE`)
- `zerovec` 0.11.9 Unicode-3.0 Â© The ICU4X Project Developers [source](https://github.com/unicode-org/icu4x) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zerovec-0.11.9/: `zerovec-0.11.9/LICENSE`)

#### MPL-2.0 5 components

- `cssparser` 0.38.0 MPL-2.0 [source](https://github.com/servo/rust-cssparser) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cssparser-0.38.0/: `cssparser-0.38.0/LICENSE`)
- `dtoa-short` 0.3.5 MPL-2.0 [source](https://github.com/upsuper/dtoa-short) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dtoa-short-0.3.5/: `dtoa-short-0.3.5/LICENSE`)
- `dwrote` 0.11.5 MPL-2.0 Â© The Servo Project Developers [source](https://github.com/servo/dwrote-rs)
- `option-ext` 0.2.0 MPL-2.0 [source](https://github.com/soc/option-ext) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/option-ext-0.2.0/: `option-ext-0.2.0/LICENSE.txt`)
- `selectors` 0.41.0 MPL-2.0 Â© The Servo Project Developers [source](https://github.com/servo/stylo)

#### Apache-2.0 2 components

- `dunce` 1.0.5 CC0-1.0 OR MIT-0 OR Apache-2.0 [source](https://gitlab.com/kornelski/dunce) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dunce-1.0.5/: `dunce-1.0.5/LICENSE`)
- `tao` 0.38.0 Apache-2.0 [source](https://github.com/tauri-apps/tao) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tao-0.38.0/: `tao-0.38.0/LICENSE`, `tao-0.38.0/LICENSE.spdx`)

#### BSD-3-Clause 2 components

- `alloc-no-stdlib` 3.0.0 BSD-3-Clause Â© 2016 Dropbox, Inc [source](https://github.com/dropbox/rust-alloc-no-stdlib) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/alloc-no-stdlib-3.0.0/: `alloc-no-stdlib-3.0.0/LICENSE`)
- `alloc-stdlib` 0.3.0 BSD-3-Clause [source](https://github.com/dropbox/rust-alloc-no-stdlib)

#### CC0-1.0 1 component

- `notify` 8.2.2 CC0-1.0 [source](https://github.com/notify-rs/notify) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/notify-8.2.2/: `notify-8.2.2/LICENSE-CC0`)

#### GPL-3.0-or-later 1 component

- `marklet` 0.1.0 GPL-3.0-or-later

#### Zlib 1 component

- `foldhash` 0.2.0 Zlib Â© 2024 Orson Peters [source](https://github.com/orlp/foldhash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/foldhash-0.2.0/: `foldhash-0.2.0/LICENSE`)

### Installer Rust (`Marklet-Setup-<version>.exe`)

#### MIT 330 components

- `adler2` 2.0.1 0BSD OR MIT OR Apache-2.0 Â© Jonas Schievink <jonasschievink@gmail.com> [source](https://github.com/oyvindln/adler2) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/adler2-2.0.1/: `adler2-2.0.1/LICENSE-0BSD`, `adler2-2.0.1/LICENSE-APACHE`, `adler2-2.0.1/LICENSE-MIT`)
- `aead` 0.5.2 MIT OR Apache-2.0 Â© 2019 The RustCrypto Project Developers; Â© 2019 MobileCoin, LLC [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/aead-0.5.2/: `aead-0.5.2/LICENSE-APACHE`, `aead-0.5.2/LICENSE-MIT`)
- `aligned` 0.4.3 MIT OR Apache-2.0 Â© 2017 Jorge Aparicio [source](https://github.com/rust-embedded-community/aligned) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/aligned-0.4.3/: `aligned-0.4.3/LICENSE-APACHE`, `aligned-0.4.3/LICENSE-MIT`)
- `aligned-vec` 0.6.4 MIT Â© 2022 sarah [source](https://github.com/sarah-ek/aligned-vec/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/aligned-vec-0.6.4/: `aligned-vec-0.6.4/LICENSE`)
- `argon2` 0.6.0 MIT OR Apache-2.0 Â© 2021-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/password-hashes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/argon2-0.6.0/: `argon2-0.6.0/LICENSE-APACHE`, `argon2-0.6.0/LICENSE-MIT`)
- `arrayvec` 0.7.8 MIT OR Apache-2.0 Â© Ulrik Sverdrup "bluss" 2015-2023 [source](https://github.com/bluss/arrayvec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/arrayvec-0.7.8/: `arrayvec-0.7.8/LICENSE-APACHE`, `arrayvec-0.7.8/LICENSE-MIT`)
- `as-slice` 0.2.1 MIT OR Apache-2.0 Â© 2018 Jorge Aparicio [source](https://github.com/japaric/as-slice) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/as-slice-0.2.1/: `as-slice-0.2.1/LICENSE-APACHE`, `as-slice-0.2.1/LICENSE-MIT`)
- `ash` 0.38.0+1.3.281 MIT OR Apache-2.0 Â© 2016 Maik Klein; Â© 2016 ASH [source](https://github.com/ash-rs/ash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ash-0.38.0+1.3.281/: `ash-0.38.0+1.3.281/LICENSE-APACHE`, `ash-0.38.0+1.3.281/LICENSE-MIT`)
- `ash-window` 0.13.0 MIT OR Apache-2.0 Â© 2016 Maik Klein; Â© 2016 ASH [source](https://github.com/ash-rs/ash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ash-window-0.13.0/: `ash-window-0.13.0/LICENSE-APACHE`, `ash-window-0.13.0/LICENSE-MIT`)
- `async_zip` 0.0.17 MIT Â© 2021 Harry; Â© 2023 Cognite AS [source](https://github.com/Majored/rs-async-zip) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async_zip-0.0.17/: `async_zip-0.0.17/LICENSE`)
- `async-channel` 1.9.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-channel) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-channel-1.9.0/: `async-channel-1.9.0/LICENSE-APACHE`, `async-channel-1.9.0/LICENSE-MIT`)
- `async-channel` 2.5.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-channel) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-channel-2.5.0/: `async-channel-2.5.0/LICENSE-APACHE`, `async-channel-2.5.0/LICENSE-MIT`)
- `async-compression` 0.4.52 MIT OR Apache-2.0 Â© 2018 the rustasync developers [source](https://github.com/Nullus157/async-compression) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-compression-0.4.52/: `async-compression-0.4.52/LICENSE-APACHE`, `async-compression-0.4.52/LICENSE-MIT`)
- `async-executor` 1.14.1 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-executor) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-executor-1.14.1/: `async-executor-1.14.1/LICENSE-APACHE`, `async-executor-1.14.1/LICENSE-MIT`)
- `async-fs` 2.2.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-fs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-fs-2.2.0/: `async-fs-2.2.0/LICENSE-APACHE`, `async-fs-2.2.0/LICENSE-MIT`)
- `async-global-executor` 2.4.1 Apache-2.0 OR MIT [source](https://github.com/Keruspe/async-global-executor) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-global-executor-2.4.1/: `async-global-executor-2.4.1/LICENSE-APACHE`, `async-global-executor-2.4.1/LICENSE-MIT`)
- `async-io` 2.6.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-io) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-io-2.6.0/: `async-io-2.6.0/LICENSE-APACHE`, `async-io-2.6.0/LICENSE-MIT`)
- `async-lock` 3.5.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-lock) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-lock-3.5.0/: `async-lock-3.5.0/LICENSE-APACHE`, `async-lock-3.5.0/LICENSE-MIT`)
- `async-net` 2.0.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-net) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-net-2.0.0/: `async-net-2.0.0/LICENSE-APACHE`, `async-net-2.0.0/LICENSE-MIT`)
- `async-process` 2.5.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-process) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-process-2.5.0/: `async-process-2.5.0/LICENSE-APACHE`, `async-process-2.5.0/LICENSE-MIT`)
- `async-std` 1.13.2 Apache-2.0 OR MIT [source](https://github.com/async-rs/async-std) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-std-1.13.2/: `async-std-1.13.2/LICENSE-APACHE`, `async-std-1.13.2/LICENSE-MIT`)
- `async-task` 4.7.1 Apache-2.0 OR MIT [source](https://github.com/smol-rs/async-task) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/async-task-4.7.1/: `async-task-4.7.1/LICENSE-APACHE`, `async-task-4.7.1/LICENSE-MIT`)
- `atomic` 0.5.3 Apache-2.0/MIT Â© 2016 The Rust Project Developers [source](https://github.com/Amanieu/atomic-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/atomic-0.5.3/: `atomic-0.5.3/LICENSE-APACHE`, `atomic-0.5.3/LICENSE-MIT`)
- `atomic-waker` 1.1.2 Apache-2.0 OR MIT Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/smol-rs/atomic-waker) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/atomic-waker-1.1.2/: `atomic-waker-1.1.2/LICENSE-APACHE`, `atomic-waker-1.1.2/LICENSE-MIT`, `atomic-waker-1.1.2/LICENSE-THIRD-PARTY`)
- `av-scenechange` 0.14.1 MIT Â© 2019 Multimedia and Rust [source](https://github.com/rust-av/av-scenechange) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/av-scenechange-0.14.1/: `av-scenechange-0.14.1/LICENSE`)
- `bach-pack` 0.11.5 MIT
- `bach-setup` 0.11.5 MIT
- `base64` 0.22.1 MIT OR Apache-2.0 Â© 2015 Alice Maz [source](https://github.com/marshallpierce/rust-base64) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/base64-0.22.1/: `base64-0.22.1/LICENSE-APACHE`, `base64-0.22.1/LICENSE-MIT`)
- `base64ct` 1.8.3 Apache-2.0 OR MIT Â© 2014 Steve "Sc00bz" Thomas (steve at tobtu dot com); Â© 2021-2025 The RustCrypto Project Developers [source](https://github.com/RustCrypto/formats) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/base64ct-1.8.3/: `base64ct-1.8.3/LICENSE-APACHE`, `base64ct-1.8.3/LICENSE-MIT`)
- `bit_field` 0.10.3 Apache-2.0/MIT Â© 2016 Philipp Oppermann [source](https://github.com/phil-opp/rust-bit-field) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bit_field-0.10.3/: `bit_field-0.10.3/LICENSE-APACHE`, `bit_field-0.10.3/LICENSE-MIT`)
- `bit-set` 0.8.0 Apache-2.0 OR MIT Â© 2023 The Rust Project Developers [source](https://github.com/contain-rs/bit-set) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bit-set-0.8.0/: `bit-set-0.8.0/LICENSE-APACHE`, `bit-set-0.8.0/LICENSE-MIT`)
- `bit-vec` 0.8.0 Apache-2.0 OR MIT Â© 2023 The Rust Project Developers [source](https://github.com/contain-rs/bit-vec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bit-vec-0.8.0/: `bit-vec-0.8.0/LICENSE-APACHE`, `bit-vec-0.8.0/LICENSE-MIT`)
- `bitflags` 1.3.2 MIT/Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/bitflags/bitflags) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bitflags-1.3.2/: `bitflags-1.3.2/LICENSE-APACHE`, `bitflags-1.3.2/LICENSE-MIT`)
- `bitstream-io` 4.10.0 MIT/Apache-2.0 Â© 2017 Brian Langenberger [source](https://github.com/tuffy/bitstream-io) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bitstream-io-4.10.0/: `bitstream-io-4.10.0/LICENSE-APACHE`, `bitstream-io-4.10.0/LICENSE-MIT`)
- `blade-graphics` 0.7.1 MIT [source](https://github.com/kvark/blade)
- `blade-util` 0.3.0 MIT [source](https://github.com/kvark/blade)
- `blake2` 0.11.0 MIT OR Apache-2.0 Â© 2017-2026 The RustCrypto Project Developers; Â© 2017 Artyom Pavlov; Â© 2015-2016 The blake2-rfc Developers, Cesar Barros [source](https://github.com/RustCrypto/hashes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/blake2-0.11.0/: `blake2-0.11.0/LICENSE-APACHE`, `blake2-0.11.0/LICENSE-MIT`)
- `block-buffer` 0.10.4 MIT OR Apache-2.0 Â© 2018-2019 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/block-buffer-0.10.4/: `block-buffer-0.10.4/LICENSE-APACHE`, `block-buffer-0.10.4/LICENSE-MIT`)
- `block-buffer` 0.12.1 MIT OR Apache-2.0 Â© 2018-2025 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/block-buffer-0.12.1/: `block-buffer-0.12.1/LICENSE-APACHE`, `block-buffer-0.12.1/LICENSE-MIT`)
- `block-padding` 0.3.3 MIT OR Apache-2.0 Â© 2018-2019 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/block-padding-0.3.3/: `block-padding-0.3.3/LICENSE-APACHE`, `block-padding-0.3.3/LICENSE-MIT`)
- `blocking` 1.7.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/blocking) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/blocking-1.7.0/: `blocking-1.7.0/LICENSE-APACHE`, `blocking-1.7.0/LICENSE-MIT`)
- `bstr` 1.13.1 MIT OR Apache-2.0 Â© 2018-2019 Andrew Gallant [source](https://github.com/BurntSushi/bstr) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bstr-1.13.1/: `bstr-1.13.1/COPYING`, `bstr-1.13.1/LICENSE-APACHE`, `bstr-1.13.1/LICENSE-MIT`)
- `bytemuck` 1.25.2 Zlib OR Apache-2.0 OR MIT Â© 2019 Daniel "Lokathor" Gee [source](https://github.com/Lokathor/bytemuck) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bytemuck-1.25.2/: `bytemuck-1.25.2/LICENSE-APACHE`, `bytemuck-1.25.2/LICENSE-MIT`, `bytemuck-1.25.2/LICENSE-ZLIB`)
- `byteorder-lite` 0.1.0 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/image-rs/byteorder-lite) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/byteorder-lite-0.1.0/: `byteorder-lite-0.1.0/LICENSE-MIT`, `byteorder-lite-0.1.0/UNLICENSE`)
- `bytes` 1.12.1 MIT Â© 2018 Carl Lerche [source](https://github.com/tokio-rs/bytes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/bytes-1.12.1/: `bytes-1.12.1/LICENSE`)
- `chacha20` 0.10.2 MIT OR Apache-2.0 Â© 2019-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/stream-ciphers) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/chacha20-0.10.2/: `chacha20-0.10.2/LICENSE-APACHE`, `chacha20-0.10.2/LICENSE-MIT`)
- `chacha20` 0.9.1 Apache-2.0 OR MIT Â© 2019-2023 The RustCrypto Project Developers [source](https://github.com/RustCrypto/stream-ciphers) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/chacha20-0.9.1/: `chacha20-0.9.1/LICENSE-APACHE`, `chacha20-0.9.1/LICENSE-MIT`)
- `chacha20poly1305` 0.10.1 Apache-2.0 OR MIT Â© 2019 The RustCrypto Project Developers [source](https://github.com/RustCrypto/AEADs/tree/master/chacha20poly1305) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/chacha20poly1305-0.10.1/: `chacha20poly1305-0.10.1/LICENSE-APACHE`, `chacha20poly1305-0.10.1/LICENSE-MIT`)
- `cipher` 0.4.4 MIT OR Apache-2.0 Â© 2016-2020 RustCrypto Developers [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cipher-0.4.4/: `cipher-0.4.4/LICENSE-APACHE`, `cipher-0.4.4/LICENSE-MIT`)
- `cmov` 0.5.4 Apache-2.0 OR MIT Â© 2022-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cmov-0.5.4/: `cmov-0.5.4/LICENSE-APACHE`, `cmov-0.5.4/LICENSE-MIT`)
- `color_quant` 1.1.0 MIT Â© 2016 PistonDevelopers [source](https://github.com/image-rs/color_quant) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/color_quant-1.1.0/: `color_quant-1.1.0/LICENSE`)
- `compression-codecs` 0.4.47 MIT OR Apache-2.0 Â© 2018 the rustasync developers [source](https://github.com/Nullus157/async-compression) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/compression-codecs-0.4.47/: `compression-codecs-0.4.47/LICENSE-APACHE`, `compression-codecs-0.4.47/LICENSE-MIT`)
- `compression-core` 0.4.34 MIT OR Apache-2.0 Â© 2018 the rustasync developers [source](https://github.com/Nullus157/async-compression) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/compression-core-0.4.34/: `compression-core-0.4.34/LICENSE-APACHE`, `compression-core-0.4.34/LICENSE-MIT`)
- `concurrent-queue` 2.5.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/concurrent-queue) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/concurrent-queue-2.5.0/: `concurrent-queue-2.5.0/LICENSE-APACHE`, `concurrent-queue-2.5.0/LICENSE-MIT`)
- `const-oid` 0.10.2 Apache-2.0 OR MIT Â© 2020-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/formats) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/const-oid-0.10.2/: `const-oid-0.10.2/LICENSE-APACHE`, `const-oid-0.10.2/LICENSE-MIT`)
- `core_detect` 1.0.0 MIT/Apache-2.0 Â© 2017-2020 The Rust Project Developers [source](https://github.com/thomcc/core_detect) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/core_detect-1.0.0/: `core_detect-1.0.0/LICENSE-APACHE`, `core_detect-1.0.0/LICENSE-MIT`)
- `core_maths` 0.1.1 MIT Â© 2024 Robert Bastian [source](https://github.com/robertbastian/core_maths) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/core_maths-0.1.1/: `core_maths-0.1.1/LICENSE`)
- `cpufeatures` 0.2.17 MIT OR Apache-2.0 Â© 2020-2025 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cpufeatures-0.2.17/: `cpufeatures-0.2.17/LICENSE-APACHE`, `cpufeatures-0.2.17/LICENSE-MIT`)
- `cpufeatures` 0.3.1 MIT OR Apache-2.0 Â© 2020-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/cpufeatures-0.3.1/: `cpufeatures-0.3.1/LICENSE-APACHE`, `cpufeatures-0.3.1/LICENSE-MIT`)
- `crc32fast` 1.5.4 MIT OR Apache-2.0 Â© 2018 Sam Rijs, Alex Crichton and contributors [source](https://github.com/srijs/rust-crc32fast) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crc32fast-1.5.4/: `crc32fast-1.5.4/LICENSE-APACHE`, `crc32fast-1.5.4/LICENSE-MIT`)
- `crossbeam-deque` 0.8.8 MIT OR Apache-2.0 Â© 2019 The Crossbeam Project Developers [source](https://github.com/crossbeam-rs/crossbeam) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crossbeam-deque-0.8.8/: `crossbeam-deque-0.8.8/LICENSE-APACHE`, `crossbeam-deque-0.8.8/LICENSE-MIT`)
- `crossbeam-epoch` 0.9.21 MIT OR Apache-2.0 Â© 2019 The Crossbeam Project Developers [source](https://github.com/crossbeam-rs/crossbeam) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crossbeam-epoch-0.9.21/: `crossbeam-epoch-0.9.21/LICENSE-APACHE`, `crossbeam-epoch-0.9.21/LICENSE-MIT`)
- `crossbeam-queue` 0.3.14 MIT OR Apache-2.0 Â© 2019 The Crossbeam Project Developers [source](https://github.com/crossbeam-rs/crossbeam) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crossbeam-queue-0.3.14/: `crossbeam-queue-0.3.14/LICENSE-APACHE`, `crossbeam-queue-0.3.14/LICENSE-MIT`)
- `crypto-common` 0.1.7 MIT OR Apache-2.0 Â© 2021 RustCrypto Developers [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crypto-common-0.1.7/: `crypto-common-0.1.7/LICENSE-APACHE`, `crypto-common-0.1.7/LICENSE-MIT`)
- `crypto-common` 0.2.2 MIT OR Apache-2.0 Â© 2021-2026 RustCrypto Developers [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/crypto-common-0.2.2/: `crypto-common-0.2.2/LICENSE-APACHE`, `crypto-common-0.2.2/LICENSE-MIT`)
- `ctor` 0.4.3 Apache-2.0 OR MIT [source](https://github.com/mmastrac/rust-ctor) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ctor-0.4.3/: `ctor-0.4.3/LICENSE-APACHE`, `ctor-0.4.3/LICENSE-MIT`)
- `ctutils` 0.4.8 Apache-2.0 OR MIT Â© 2025-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ctutils-0.4.8/: `ctutils-0.4.8/LICENSE-APACHE`, `ctutils-0.4.8/LICENSE-MIT`)
- `data-url` 0.3.2 MIT OR Apache-2.0 Â© 2013-2025 The rust-url developers [source](https://github.com/servo/rust-url) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/data-url-0.3.2/: `data-url-0.3.2/LICENSE-APACHE`, `data-url-0.3.2/LICENSE-MIT`)
- `deflate64` 0.1.12 MIT [source](https://github.com/anatawa12/deflate64-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/deflate64-0.1.12/: `deflate64-0.1.12/LICENSE`)
- `digest` 0.10.7 MIT OR Apache-2.0 Â© 2017 Artyom Pavlov [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/digest-0.10.7/: `digest-0.10.7/LICENSE-APACHE`, `digest-0.10.7/LICENSE-MIT`)
- `digest` 0.11.3 MIT OR Apache-2.0 Â© 2017-2025 RustCrypto Developers; Â© 2017 Artyom Pavlov [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/digest-0.11.3/: `digest-0.11.3/LICENSE-APACHE`, `digest-0.11.3/LICENSE-MIT`)
- `dirs` 4.0.0 MIT OR Apache-2.0 Â© 2018-2019 dirs-rs contributors [source](https://github.com/soc/dirs-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dirs-4.0.0/: `dirs-4.0.0/LICENSE-APACHE`, `dirs-4.0.0/LICENSE-MIT`)
- `dirs-sys` 0.3.7 MIT OR Apache-2.0 Â© 2018-2019 dirs-rs contributors [source](https://github.com/dirs-dev/dirs-sys-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/dirs-sys-0.3.7/: `dirs-sys-0.3.7/LICENSE-APACHE`, `dirs-sys-0.3.7/LICENSE-MIT`)
- `dtor` 0.0.6 Apache-2.0 OR MIT [source](https://github.com/mmastrac/rust-ctor)
- `ed25519` 3.0.0 Apache-2.0 OR MIT Â© 2018-2022 RustCrypto Developers; Â© 2018-2026 RustCrypto Developers [source](https://github.com/RustCrypto/signatures) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ed25519-3.0.0/: `ed25519-3.0.0/LICENSE-APACHE`, `ed25519-3.0.0/LICENSE-MIT`)
- `either` 1.19.0 MIT OR Apache-2.0 Â© 2015 [source](https://github.com/rayon-rs/either) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/either-1.19.0/: `either-1.19.0/LICENSE-APACHE`, `either-1.19.0/LICENSE-MIT`)
- `encoding_rs` 0.8.44 (Apache-2.0 OR MIT) AND BSD-3-Clause Â© Mozilla Foundation [source](https://github.com/hsivonen/encoding_rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/encoding_rs-0.8.44/: `encoding_rs-0.8.44/LICENSE-APACHE`, `encoding_rs-0.8.44/LICENSE-MIT`, `encoding_rs-0.8.44/LICENSE-WHATWG`)
- `equator` 0.4.2 MIT Â© 2023 sarah [source](https://github.com/sarah-ek/equator/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/equator-0.4.2/: `equator-0.4.2/LICENSE`)
- `errno` 0.3.14 MIT OR Apache-2.0 Â© 2014 Chris Wong [source](https://github.com/lambda-fairy/rust-errno) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/errno-0.3.14/: `errno-0.3.14/LICENSE-APACHE`, `errno-0.3.14/LICENSE-MIT`)
- `etagere` 0.2.15 MIT/Apache-2.0 Â© 2020 Nicolas Silva [source](https://github.com/nical/etagere) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/etagere-0.2.15/: `etagere-0.2.15/LICENSE-APACHE`, `etagere-0.2.15/LICENSE-MIT`)
- `euclid` 0.22.14 MIT OR Apache-2.0 Â© 2012-2013 Mozilla Foundation [source](https://github.com/servo/euclid) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/euclid-0.22.14/: `euclid-0.22.14/LICENSE-APACHE`, `euclid-0.22.14/LICENSE-MIT`)
- `event-listener` 2.5.3 Apache-2.0 OR MIT [source](https://github.com/smol-rs/event-listener) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/event-listener-2.5.3/: `event-listener-2.5.3/LICENSE-APACHE`, `event-listener-2.5.3/LICENSE-MIT`)
- `event-listener` 5.4.2 Apache-2.0 OR MIT [source](https://github.com/smol-rs/event-listener) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/event-listener-5.4.2/: `event-listener-5.4.2/LICENSE-APACHE`, `event-listener-5.4.2/LICENSE-MIT`)
- `event-listener-strategy` 0.5.4 Apache-2.0 OR MIT [source](https://github.com/smol-rs/event-listener-strategy) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/event-listener-strategy-0.5.4/: `event-listener-strategy-0.5.4/LICENSE-APACHE`, `event-listener-strategy-0.5.4/LICENSE-MIT`)
- `fastrand` 1.9.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/fastrand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/fastrand-1.9.0/: `fastrand-1.9.0/LICENSE-APACHE`, `fastrand-1.9.0/LICENSE-MIT`)
- `fastrand` 2.5.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/fastrand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/fastrand-2.5.0/: `fastrand-2.5.0/LICENSE-APACHE`, `fastrand-2.5.0/LICENSE-MIT`)
- `fax` 0.2.7 MIT [source](https://github.com/pdf-rs/fax) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/fax-0.2.7/: `fax-0.2.7/LICENSE`)
- `fdeflate` 0.3.7 MIT OR Apache-2.0 [source](https://github.com/image-rs/fdeflate) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/fdeflate-0.3.7/: `fdeflate-0.3.7/LICENSE-APACHE`, `fdeflate-0.3.7/LICENSE-MIT`)
- `filetime` 0.2.29 MIT/Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/alexcrichton/filetime) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/filetime-0.2.29/: `filetime-0.2.29/LICENSE-APACHE`, `filetime-0.2.29/LICENSE-MIT`)
- `flate2` 1.1.10 MIT OR Apache-2.0 Â© 2014-2026 Alex Crichton [source](https://github.com/rust-lang/flate2-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/flate2-1.1.10/: `flate2-1.1.10/LICENSE-APACHE`, `flate2-1.1.10/LICENSE-MIT`)
- `float_next_after` 1.0.0 MIT Â© 2020 Scripta Qumranica Electronica [source](https://gitlab.com/bronsonbdevost/next_afterf) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/float_next_after-1.0.0/: `float_next_after-1.0.0/LICENSE`)
- `float-cmp` 0.9.0 MIT Â© 2014-2020 Optimal Computing (NZ) Ltd [source](https://github.com/mikedilger/float-cmp) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/float-cmp-0.9.0/: `float-cmp-0.9.0/LICENSE`)
- `flume` 0.11.1 Apache-2.0/MIT [source](https://github.com/zesterer/flume) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/flume-0.11.1/: `flume-0.11.1/LICENSE-APACHE`, `flume-0.11.1/LICENSE-MIT`)
- `fontdb` 0.23.0 MIT Â© 2020 Yevhenii Reizner [source](https://github.com/RazrFalcon/fontdb) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/fontdb-0.23.0/: `fontdb-0.23.0/LICENSE`)
- `futf` 0.1.5 MIT / Apache-2.0 Â© 2015 Keegan McAllister [source](https://github.com/servo/futf) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futf-0.1.5/: `futf-0.1.5/LICENSE-APACHE`, `futf-0.1.5/LICENSE-MIT`)
- `futures` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-0.3.34/: `futures-0.3.34/LICENSE-APACHE`, `futures-0.3.34/LICENSE-MIT`)
- `futures-channel` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-channel-0.3.34/: `futures-channel-0.3.34/LICENSE-APACHE`, `futures-channel-0.3.34/LICENSE-MIT`)
- `futures-core` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-core-0.3.34/: `futures-core-0.3.34/LICENSE-APACHE`, `futures-core-0.3.34/LICENSE-MIT`)
- `futures-executor` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-executor-0.3.34/: `futures-executor-0.3.34/LICENSE-APACHE`, `futures-executor-0.3.34/LICENSE-MIT`)
- `futures-io` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-io-0.3.34/: `futures-io-0.3.34/LICENSE-APACHE`, `futures-io-0.3.34/LICENSE-MIT`)
- `futures-lite` 1.13.0 Apache-2.0 OR MIT Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/smol-rs/futures-lite) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-lite-1.13.0/: `futures-lite-1.13.0/LICENSE-APACHE`, `futures-lite-1.13.0/LICENSE-MIT`, `futures-lite-1.13.0/LICENSE-THIRD-PARTY`)
- `futures-lite` 2.6.1 Apache-2.0 OR MIT Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/smol-rs/futures-lite) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-lite-2.6.1/: `futures-lite-2.6.1/LICENSE-APACHE`, `futures-lite-2.6.1/LICENSE-MIT`, `futures-lite-2.6.1/LICENSE-THIRD-PARTY`)
- `futures-sink` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-sink-0.3.34/: `futures-sink-0.3.34/LICENSE-APACHE`, `futures-sink-0.3.34/LICENSE-MIT`)
- `futures-task` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-task-0.3.34/: `futures-task-0.3.34/LICENSE-APACHE`, `futures-task-0.3.34/LICENSE-MIT`)
- `futures-util` 0.3.34 MIT OR Apache-2.0 Â© 2016 Alex Crichton; Â© 2017 The Tokio Authors [source](https://github.com/rust-lang/futures-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-util-0.3.34/: `futures-util-0.3.34/LICENSE-APACHE`, `futures-util-0.3.34/LICENSE-MIT`)
- `generic-array` 0.14.7 MIT Â© 2015 Bartłomiej Kamiński [source](https://github.com/fizyk20/generic-array) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/generic-array-0.14.7/: `generic-array-0.14.7/LICENSE`)
- `getrandom` 0.2.17 MIT OR Apache-2.0 Â© 2018-2024 The rust-random Project Developers; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/getrandom) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/getrandom-0.2.17/: `getrandom-0.2.17/LICENSE-APACHE`, `getrandom-0.2.17/LICENSE-MIT`)
- `getrandom` 0.4.3 MIT OR Apache-2.0 Â© 2018-2026 The rust-random Project Developers; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/getrandom) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/getrandom-0.4.3/: `getrandom-0.4.3/LICENSE-APACHE`, `getrandom-0.4.3/LICENSE-MIT`)
- `gif` 0.14.2 MIT OR Apache-2.0 Â© 2015 nwin [source](https://github.com/image-rs/image-gif) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gif-0.14.2/: `gif-0.14.2/LICENSE-APACHE`, `gif-0.14.2/LICENSE-MIT`)
- `globset` 0.4.21 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/ripgrep/tree/master/crates/globset) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/globset-0.4.21/: `globset-0.4.21/COPYING`, `globset-0.4.21/LICENSE-MIT`, `globset-0.4.21/UNLICENSE`)
- `gpu-alloc` 0.6.2 MIT OR Apache-2.0 [source](https://github.com/zakarumych/gpu-alloc)
- `gpu-alloc-ash` 0.7.1 MIT OR Apache-2.0 [source](https://github.com/zakarumych/gpu-alloc)
- `gpu-alloc-types` 0.3.1 MIT OR Apache-2.0 [source](https://github.com/zakarumych/gpu-alloc)
- `grid` 0.18.0 MIT Â© 2020 Armin Becher [source](https://github.com/becheran/grid) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/grid-0.18.0/: `grid-0.18.0/LICENSE`)
- `h2` 0.4.20 MIT Â© 2017 h2 authors [source](https://github.com/hyperium/h2) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/h2-0.4.20/: `h2-0.4.20/LICENSE`)
- `half` 2.7.1 MIT OR Apache-2.0 [source](https://github.com/VoidStarKat/half-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/half-2.7.1/: `half-2.7.1/LICENSE-APACHE`, `half-2.7.1/LICENSE-MIT`)
- `hashbrown` 0.15.5 MIT OR Apache-2.0 Â© 2016 Amanieu d'Antras [source](https://github.com/rust-lang/hashbrown) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hashbrown-0.15.5/: `hashbrown-0.15.5/LICENSE-APACHE`, `hashbrown-0.15.5/LICENSE-MIT`)
- `hashbrown` 0.17.1 MIT OR Apache-2.0 Â© 2016 Amanieu d'Antras [source](https://github.com/rust-lang/hashbrown) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hashbrown-0.17.1/: `hashbrown-0.17.1/LICENSE-APACHE`, `hashbrown-0.17.1/LICENSE-MIT`)
- `home` 0.5.12 MIT OR Apache-2.0 [source](https://github.com/rust-lang/cargo) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/home-0.5.12/: `home-0.5.12/LICENSE-APACHE`, `home-0.5.12/LICENSE-MIT`)
- `http` 1.5.0 MIT OR Apache-2.0 Â© 2017 http-rs authors [source](https://github.com/hyperium/http) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/http-1.5.0/: `http-1.5.0/LICENSE-APACHE`, `http-1.5.0/LICENSE-MIT`)
- `http-body` 1.1.0 MIT Â© 2019-2026 Sean McArthur & Hyper Contributors [source](https://github.com/hyperium/http-body) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/http-body-1.1.0/: `http-body-1.1.0/LICENSE`)
- `http-body-util` 0.1.5 MIT Â© 2019-2026 Sean McArthur & Hyper Contributors [source](https://github.com/hyperium/http-body) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/http-body-util-0.1.5/: `http-body-util-0.1.5/LICENSE`)
- `httparse` 1.10.1 MIT OR Apache-2.0 Â© 2015-2025 Sean McArthur [source](https://github.com/seanmonstar/httparse) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/httparse-1.10.1/: `httparse-1.10.1/LICENSE-APACHE`, `httparse-1.10.1/LICENSE-MIT`)
- `hybrid-array` 0.4.15 MIT OR Apache-2.0 Â© 2022-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/hybrid-array) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hybrid-array-0.4.15/: `hybrid-array-0.4.15/LICENSE-APACHE`, `hybrid-array-0.4.15/LICENSE-MIT`)
- `hyper` 1.12.0 MIT Â© 2014-2026 Sean McArthur [source](https://github.com/hyperium/hyper) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hyper-1.12.0/: `hyper-1.12.0/LICENSE`)
- `hyper-rustls` 0.27.10 Apache-2.0 OR ISC OR MIT Â© 2016, Joseph Birr-Pixton <jpixton@gmail.com>; Â© 2016 Joseph Birr-Pixton <jpixton@gmail.com> [source](https://github.com/rustls/hyper-rustls) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hyper-rustls-0.27.10/: `hyper-rustls-0.27.10/LICENSE-APACHE`, `hyper-rustls-0.27.10/LICENSE-ISC`, `hyper-rustls-0.27.10/LICENSE-MIT`)
- `hyper-util` 0.1.21 MIT Â© 2023-2025 Sean McArthur [source](https://github.com/hyperium/hyper-util) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/hyper-util-0.1.21/: `hyper-util-0.1.21/LICENSE`)
- `image` 0.25.10 MIT OR Apache-2.0 [source](https://github.com/image-rs/image) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/image-0.25.10/: `image-0.25.10/LICENSE-APACHE`, `image-0.25.10/LICENSE-MIT`)
- `image-webp` 0.2.4 MIT OR Apache-2.0 [source](https://github.com/image-rs/image-webp) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/image-webp-0.2.4/: `image-webp-0.2.4/LICENSE-APACHE`, `image-webp-0.2.4/LICENSE-MIT`)
- `imagesize` 0.13.0 MIT Â© 2017 Maiddog [source](https://github.com/Roughsketch/imagesize) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/imagesize-0.13.0/: `imagesize-0.13.0/LICENSE`)
- `indexmap` 2.14.2 Apache-2.0 OR MIT Â© 2016--2017 [source](https://github.com/indexmap-rs/indexmap) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/indexmap-2.14.2/: `indexmap-2.14.2/LICENSE-APACHE`, `indexmap-2.14.2/LICENSE-MIT`)
- `inout` 0.1.4 MIT OR Apache-2.0 Â© 2022 The RustCrypto Project Developers; Â© 2022 Artyom Pavlov [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/inout-0.1.4/: `inout-0.1.4/LICENSE-APACHE`, `inout-0.1.4/LICENSE-MIT`)
- `inventory` 0.3.25 MIT OR Apache-2.0 [source](https://github.com/dtolnay/inventory) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/inventory-0.3.25/: `inventory-0.3.25/LICENSE-APACHE`, `inventory-0.3.25/LICENSE-MIT`)
- `ipnet` 2.12.2 MIT OR Apache-2.0 Â© 2017 Juniper Networks, Inc; Â© 2017, Juniper Networks, Inc. All rights reserved [source](https://github.com/krisprice/ipnet) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ipnet-2.12.2/: `ipnet-2.12.2/LICENSE-APACHE`, `ipnet-2.12.2/LICENSE-MIT`)
- `itertools` 0.14.0 MIT OR Apache-2.0 Â© 2015 [source](https://github.com/rust-itertools/itertools) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/itertools-0.14.0/: `itertools-0.14.0/LICENSE-APACHE`, `itertools-0.14.0/LICENSE-MIT`)
- `itoa` 1.0.18 MIT OR Apache-2.0 [source](https://github.com/dtolnay/itoa) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/itoa-1.0.18/: `itoa-1.0.18/LICENSE-APACHE`, `itoa-1.0.18/LICENSE-MIT`)
- `kurbo` 0.11.3 Apache-2.0 OR MIT Â© 2018 Raph Levien [source](https://github.com/linebender/kurbo) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/kurbo-0.11.3/: `kurbo-0.11.3/LICENSE-APACHE`, `kurbo-0.11.3/LICENSE-MIT`)
- `kv-log-macro` 1.0.7 MIT OR Apache-2.0 Â© 2019 Yoshua Wuyts [source](https://github.com/yoshuawuyts/kv-log-macro) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/kv-log-macro-1.0.7/: `kv-log-macro-1.0.7/LICENSE-APACHE`, `kv-log-macro-1.0.7/LICENSE-MIT`)
- `libm` 0.2.16 MIT Â© 2018 Jorge Aparicio [source](https://github.com/rust-lang/compiler-builtins) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/libm-0.2.16/: `libm-0.2.16/LICENSE.txt`)
- `loop9` 0.1.5 MIT [source](https://gitlab.com/kornelski/loop9) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/loop9-0.1.5/: `loop9-0.1.5/LICENSE`)
- `lru-slab` 0.1.3 MIT OR Apache-2.0 OR Zlib Â© 2024 The lru-slab Developers [source](https://github.com/Ralith/lru-slab) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/lru-slab-0.1.3/: `lru-slab-0.1.3/LICENSE-APACHE`, `lru-slab-0.1.3/LICENSE-MIT`, `lru-slab-0.1.3/LICENSE-ZLIB`)
- `lyon` 1.0.19 MIT OR Apache-2.0 [source](https://github.com/nical/lyon)
- `lyon_algorithms` 1.0.22 MIT OR Apache-2.0 [source](https://github.com/nical/lyon)
- `lyon_geom` 1.0.20 MIT OR Apache-2.0 [source](https://github.com/nical/lyon)
- `lyon_path` 1.0.19 MIT OR Apache-2.0 [source](https://github.com/nical/lyon)
- `lyon_tessellation` 1.0.23 MIT OR Apache-2.0 [source](https://github.com/nical/lyon)
- `mac` 0.1.1 MIT/Apache-2.0 [source](https://github.com/reem/rust-mac)
- `maybe-rayon` 0.1.1 MIT Â© 2021 Joshua Holmer [source](https://github.com/shssoichiro/maybe-rayon) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/maybe-rayon-0.1.1/: `maybe-rayon-0.1.1/LICENSE`)
- `memchr` 2.8.3 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/memchr) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/memchr-2.8.3/: `memchr-2.8.3/COPYING`, `memchr-2.8.3/LICENSE-MIT`, `memchr-2.8.3/UNLICENSE`)
- `memmap2` 0.9.12 MIT OR Apache-2.0 Â© 2020 Yevhenii Reizner; Â© 2015 Dan Burkert [source](https://github.com/RazrFalcon/memmap2-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/memmap2-0.9.12/: `memmap2-0.9.12/LICENSE-APACHE`, `memmap2-0.9.12/LICENSE-MIT`)
- `mime_guess` 2.0.5 MIT Â© 2015 Austin Bonander [source](https://github.com/abonander/mime_guess) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/mime_guess-2.0.5/: `mime_guess-2.0.5/LICENSE`)
- `miniz_oxide` 0.8.9 MIT OR Zlib OR Apache-2.0 Â© 2013-2014 RAD Game Tools and Valve Software; Â© 2010-2014 Rich Geldreich and Tenacious Software LLC; Â© 2017 Frommi; Â© 2017-2024 oyvindln; Â© 2020 Frommi [source](https://github.com/Frommi/miniz_oxide/tree/master/miniz_oxide) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/miniz_oxide-0.8.9/: `miniz_oxide-0.8.9/LICENSE`, `miniz_oxide-0.8.9/LICENSE-APACHE.md`, `miniz_oxide-0.8.9/LICENSE-MIT.md`, `miniz_oxide-0.8.9/LICENSE-ZLIB.md`)
- `miniz_oxide` 0.9.1 MIT OR Zlib OR Apache-2.0 Â© 2013-2014 RAD Game Tools and Valve Software; Â© 2010-2014 Rich Geldreich and Tenacious Software LLC; Â© 2017 Frommi; Â© 2017-2024 oyvindln; Â© 2020 Frommi [source](https://github.com/Frommi/miniz_oxide/tree/master/miniz_oxide) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/miniz_oxide-0.9.1/: `miniz_oxide-0.9.1/LICENSE`, `miniz_oxide-0.9.1/LICENSE-APACHE.md`, `miniz_oxide-0.9.1/LICENSE-MIT.md`, `miniz_oxide-0.9.1/LICENSE-ZLIB.md`)
- `mint` 0.5.9 MIT Â© 2017 Dzmitry Malyshau [source](https://github.com/kvark/mint) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/mint-0.5.9/: `mint-0.5.9/LICENSE`)
- `mio` 1.2.4 MIT Â© 2014 Carl Lerche and other MIO contributors [source](https://github.com/tokio-rs/mio) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/mio-1.2.4/: `mio-1.2.4/LICENSE`)
- `naga` 25.0.1 MIT OR Apache-2.0 [source](https://github.com/gfx-rs/wgpu/tree/trunk/naga)
- `no_std_io2` 0.9.4 Apache-2.0 OR MIT Â© 2020-2021 Brendan Molloy <brendan@bbqsrc.net> [source](https://github.com/wcampbell0x2a/no-std-io2) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/no_std_io2-0.9.4/: `no_std_io2-0.9.4/LICENSE-APACHE`, `no_std_io2-0.9.4/LICENSE-MIT`)
- `nom` 8.0.0 MIT Â© 2014-2019 Geoffroy Couprie [source](https://github.com/rust-bakery/nom) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/nom-8.0.0/: `nom-8.0.0/LICENSE`)
- `ntapi` 0.4.3 Apache-2.0 OR MIT [source](https://github.com/MSxDOS/ntapi) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ntapi-0.4.3/: `ntapi-0.4.3/LICENSE-APACHE`, `ntapi-0.4.3/LICENSE-MIT`)
- `num_cpus` 1.17.0 MIT OR Apache-2.0 Â© 2015-2025 Sean McArthur [source](https://github.com/seanmonstar/num_cpus) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num_cpus-1.17.0/: `num_cpus-1.17.0/LICENSE-APACHE`, `num_cpus-1.17.0/LICENSE-MIT`)
- `num-bigint` 0.4.8 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-num/num-bigint) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num-bigint-0.4.8/: `num-bigint-0.4.8/LICENSE-APACHE`, `num-bigint-0.4.8/LICENSE-MIT`)
- `num-complex` 0.4.6 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-num/num-complex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num-complex-0.4.6/: `num-complex-0.4.6/LICENSE-APACHE`, `num-complex-0.4.6/LICENSE-MIT`)
- `num-integer` 0.1.47 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-num/num-integer) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num-integer-0.1.47/: `num-integer-0.1.47/LICENSE-APACHE`, `num-integer-0.1.47/LICENSE-MIT`)
- `num-rational` 0.4.2 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-num/num-rational) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num-rational-0.4.2/: `num-rational-0.4.2/LICENSE-APACHE`, `num-rational-0.4.2/LICENSE-MIT`)
- `num-traits` 0.2.19 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-num/num-traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/num-traits-0.2.19/: `num-traits-0.2.19/LICENSE-APACHE`, `num-traits-0.2.19/LICENSE-MIT`)
- `once_cell` 1.21.4 MIT OR Apache-2.0 [source](https://github.com/matklad/once_cell) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/once_cell-1.21.4/: `once_cell-1.21.4/LICENSE-APACHE`, `once_cell-1.21.4/LICENSE-MIT`)
- `opaque-debug` 0.3.1 MIT OR Apache-2.0 Â© 2018-2024 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/opaque-debug-0.3.1/: `opaque-debug-0.3.1/LICENSE-APACHE`, `opaque-debug-0.3.1/LICENSE-MIT`)
- `parking` 2.2.1 Apache-2.0 OR MIT Â© 2014-2020 The Rust Project Developers [source](https://github.com/smol-rs/parking) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/parking-2.2.1/: `parking-2.2.1/LICENSE-APACHE`, `parking-2.2.1/LICENSE-MIT`, `parking-2.2.1/LICENSE-THIRD-PARTY`)
- `password-hash` 0.6.1 MIT OR Apache-2.0 Â© 2020-2026 RustCrypto Developers [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/password-hash-0.6.1/: `password-hash-0.6.1/LICENSE-APACHE`, `password-hash-0.6.1/LICENSE-MIT`)
- `phc` 0.6.1 Apache-2.0 OR MIT Â© 2021-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/formats) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/phc-0.6.1/: `phc-0.6.1/LICENSE-APACHE`, `phc-0.6.1/LICENSE-MIT`)
- `pico-args` 0.5.0 MIT Â© 2019 Yevhenii Reizner [source](https://github.com/RazrFalcon/pico-args) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pico-args-0.5.0/: `pico-args-0.5.0/LICENSE`)
- `pin-project` 1.1.13 Apache-2.0 OR MIT [source](https://github.com/taiki-e/pin-project) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pin-project-1.1.13/: `pin-project-1.1.13/LICENSE-APACHE`, `pin-project-1.1.13/LICENSE-MIT`)
- `pin-project-lite` 0.2.17 Apache-2.0 OR MIT [source](https://github.com/taiki-e/pin-project-lite) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pin-project-lite-0.2.17/: `pin-project-lite-0.2.17/LICENSE-APACHE`, `pin-project-lite-0.2.17/LICENSE-MIT`)
- `pin-utils` 0.1.1 MIT OR Apache-2.0 Â© 2018 The pin-utils authors [source](https://github.com/rust-lang/pin-utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pin-utils-0.1.1/: `pin-utils-0.1.1/LICENSE-APACHE`, `pin-utils-0.1.1/LICENSE-MIT`)
- `piper` 0.2.5 MIT OR Apache-2.0 [source](https://github.com/smol-rs/piper) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/piper-0.2.5/: `piper-0.2.5/LICENSE-APACHE`, `piper-0.2.5/LICENSE-MIT`)
- `png` 0.17.16 MIT OR Apache-2.0 Â© 2015 nwin [source](https://github.com/image-rs/image-png) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/png-0.17.16/: `png-0.17.16/LICENSE-APACHE`, `png-0.17.16/LICENSE-MIT`)
- `png` 0.18.1 MIT OR Apache-2.0 Â© 2015 nwin [source](https://github.com/image-rs/image-png) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/png-0.18.1/: `png-0.18.1/LICENSE-APACHE`, `png-0.18.1/LICENSE-MIT`)
- `polling` 3.11.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/polling) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/polling-3.11.0/: `polling-3.11.0/LICENSE-APACHE`, `polling-3.11.0/LICENSE-MIT`)
- `pollster` 0.2.5 Apache-2.0/MIT Â© 2020-2021 Joshua Barretto [source](https://github.com/zesterer/pollster) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pollster-0.2.5/: `pollster-0.2.5/LICENSE-APACHE`, `pollster-0.2.5/LICENSE-MIT`)
- `poly1305` 0.8.0 Apache-2.0 OR MIT Â© 2015-2019 RustCrypto Developers [source](https://github.com/RustCrypto/universal-hashes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/poly1305-0.8.0/: `poly1305-0.8.0/LICENSE-APACHE`, `poly1305-0.8.0/LICENSE-MIT`)
- `postage` 0.5.0 MIT Â© 2022 Austin Jones [source](https://github.com/austinjones/postage-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/postage-0.5.0/: `postage-0.5.0/LICENSE`)
- `ppv-lite86` 0.2.21 MIT OR Apache-2.0 Â© 2019 The CryptoCorrosion Contributors [source](https://github.com/cryptocorrosion/cryptocorrosion) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ppv-lite86-0.2.21/: `ppv-lite86-0.2.21/LICENSE-APACHE`, `ppv-lite86-0.2.21/LICENSE-MIT`)
- `profiling` 1.0.18 MIT OR Apache-2.0 [source](https://github.com/aclysma/profiling)
- `psm` 0.1.32 MIT OR Apache-2.0 [source](https://github.com/rust-lang/stacker/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/psm-0.1.32/: `psm-0.1.32/LICENSE-APACHE`, `psm-0.1.32/LICENSE-MIT`)
- `pulp` 0.22.3 MIT Â© 2021 sarah [source](https://github.com/sarah-quinones/pulp/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pulp-0.22.3/: `pulp-0.22.3/LICENSE`)
- `pulp-wasm-simd-flag` 0.1.1 MIT [source](https://github.com/sarah-quinones/pulp/)
- `qoi` 0.4.1 MIT/Apache-2.0 Â© 2022 Ivan Smirnov [source](https://github.com/aldanor/qoi-rust) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/qoi-0.4.1/: `qoi-0.4.1/LICENSE-APACHE`, `qoi-0.4.1/LICENSE-MIT`)
- `quick-error` 2.0.1 MIT/Apache-2.0 Â© 2015 The quick-error Developers [source](http://github.com/tailhook/quick-error) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/quick-error-2.0.1/: `quick-error-2.0.1/LICENSE-APACHE`, `quick-error-2.0.1/LICENSE-MIT`)
- `quinn` 0.11.12 MIT OR Apache-2.0 Â© 2018 The quinn Developers [source](https://github.com/quinn-rs/quinn) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/quinn-0.11.12/: `quinn-0.11.12/LICENSE-APACHE`, `quinn-0.11.12/LICENSE-MIT`)
- `quinn-proto` 0.11.19 MIT OR Apache-2.0 Â© 2018 The quinn Developers [source](https://github.com/quinn-rs/quinn) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/quinn-proto-0.11.19/: `quinn-proto-0.11.19/LICENSE-APACHE`, `quinn-proto-0.11.19/LICENSE-MIT`)
- `quinn-udp` 0.5.16 MIT OR Apache-2.0 Â© 2018 The quinn Developers [source](https://github.com/quinn-rs/quinn) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/quinn-udp-0.5.16/: `quinn-udp-0.5.16/LICENSE-APACHE`, `quinn-udp-0.5.16/LICENSE-MIT`)
- `rand` 0.10.3 MIT OR Apache-2.0 Â© 2018 Developers of the Rand project; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/rand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand-0.10.3/: `rand-0.10.3/LICENSE-APACHE`, `rand-0.10.3/LICENSE-MIT`)
- `rand` 0.9.5 MIT OR Apache-2.0 Â© 2018 Developers of the Rand project; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/rand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand-0.9.5/: `rand-0.9.5/LICENSE-APACHE`, `rand-0.9.5/LICENSE-MIT`)
- `rand_chacha` 0.9.0 MIT OR Apache-2.0 Â© 2018 Developers of the Rand project; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/rand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand_chacha-0.9.0/: `rand_chacha-0.9.0/LICENSE-APACHE`, `rand_chacha-0.9.0/LICENSE-MIT`)
- `rand_core` 0.10.1 MIT OR Apache-2.0 Â© 2018-2026 The Rand Project Developers [source](https://github.com/rust-random/rand_core) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand_core-0.10.1/: `rand_core-0.10.1/LICENSE-APACHE`, `rand_core-0.10.1/LICENSE-MIT`)
- `rand_core` 0.6.4 MIT OR Apache-2.0 Â© 2018 Developers of the Rand project; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/rand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand_core-0.6.4/: `rand_core-0.6.4/LICENSE-APACHE`, `rand_core-0.6.4/LICENSE-MIT`)
- `rand_core` 0.9.5 MIT OR Apache-2.0 Â© 2018 Developers of the Rand project; Â© 2014 The Rust Project Developers [source](https://github.com/rust-random/rand) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand_core-0.9.5/: `rand_core-0.9.5/LICENSE-APACHE`, `rand_core-0.9.5/LICENSE-MIT`)
- `rand_pcg` 0.10.2 MIT OR Apache-2.0 Â© 2014-2017 Melissa O'Neill and PCG Project contributors; Â© 2018 Developers of the Rand project [source](https://github.com/rust-random/rngs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rand_pcg-0.10.2/: `rand_pcg-0.10.2/LICENSE-APACHE`, `rand_pcg-0.10.2/LICENSE-MIT`)
- `raw-cpuid` 11.6.0 MIT Â© 2015 Gerd Zellweger [source](https://github.com/gz/rust-cpuid) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/raw-cpuid-11.6.0/: `raw-cpuid-11.6.0/LICENSE.md`)
- `rayon` 1.12.0 MIT OR Apache-2.0 Â© 2010 The Rust Project Developers [source](https://github.com/rayon-rs/rayon) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rayon-1.12.0/: `rayon-1.12.0/LICENSE-APACHE`, `rayon-1.12.0/LICENSE-MIT`)
- `rayon-core` 1.13.0 MIT OR Apache-2.0 Â© 2010 The Rust Project Developers [source](https://github.com/rayon-rs/rayon) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rayon-core-1.13.0/: `rayon-core-1.13.0/LICENSE-APACHE`, `rayon-core-1.13.0/LICENSE-MIT`)
- `reborrow` 0.5.5 MIT Â© 2022 sarah [source](https://github.com/sarah-ek/reborrow/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/reborrow-0.5.5/: `reborrow-0.5.5/LICENSE`)
- `ref-cast` 1.0.27 MIT OR Apache-2.0 [source](https://github.com/dtolnay/ref-cast) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ref-cast-1.0.27/: `ref-cast-1.0.27/LICENSE-APACHE`, `ref-cast-1.0.27/LICENSE-MIT`)
- `regex` 1.13.1 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/regex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/regex-1.13.1/: `regex-1.13.1/LICENSE-APACHE`, `regex-1.13.1/LICENSE-MIT`)
- `regex-automata` 0.4.18 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/regex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/regex-automata-0.4.18/: `regex-automata-0.4.18/LICENSE-APACHE`, `regex-automata-0.4.18/LICENSE-MIT`)
- `regex-syntax` 0.8.11 MIT OR Apache-2.0 Â© 2014 The Rust Project Developers [source](https://github.com/rust-lang/regex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/regex-syntax-0.8.11/: `regex-syntax-0.8.11/LICENSE-APACHE`, `regex-syntax-0.8.11/LICENSE-MIT`)
- `resvg` 0.45.1 Apache-2.0 OR MIT Â© 2017 the Resvg Authors [source](https://github.com/linebender/resvg) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/resvg-0.45.1/: `resvg-0.45.1/LICENSE-APACHE`, `resvg-0.45.1/LICENSE-MIT`)
- `rfd` 0.18.0 MIT Â© 2022 Bartłomiej Maryńczak [source](https://github.com/PolyMeilex/rfd) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rfd-0.18.0/: `rfd-0.18.0/LICENSE`)
- `rgb` 0.8.53 MIT Â© 2019 Kornel [source](https://github.com/kornelski/rust-rgb) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rgb-0.8.53/: `rgb-0.8.53/LICENSE`)
- `roxmltree` 0.20.0 MIT OR Apache-2.0 Â© 2018 Yevhenii Reizner [source](https://github.com/RazrFalcon/roxmltree) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/roxmltree-0.20.0/: `roxmltree-0.20.0/LICENSE-APACHE`, `roxmltree-0.20.0/LICENSE-MIT`)
- `rust-embed` 8.14.0 MIT Â© 2018 pyros2097 [source](https://pyrossh.dev/repos/rust-embed) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rust-embed-8.14.0/: `rust-embed-8.14.0/LICENSE`)
- `rust-embed-utils` 8.14.0 MIT Â© 2018 pyros2097 [source](https://pyrossh.dev/repos/rust-embed) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rust-embed-utils-8.14.0/: `rust-embed-utils-8.14.0/LICENSE`)
- `rustc-hash` 1.1.0 Apache-2.0/MIT Â© The Rust Project Developers [source](https://github.com/rust-lang-nursery/rustc-hash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustc-hash-1.1.0/: `rustc-hash-1.1.0/LICENSE-APACHE`, `rustc-hash-1.1.0/LICENSE-MIT`)
- `rustc-hash` 2.1.3 Apache-2.0 OR MIT Â© The Rust Project Developers [source](https://github.com/rust-lang/rustc-hash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustc-hash-2.1.3/: `rustc-hash-2.1.3/LICENSE-APACHE`, `rustc-hash-2.1.3/LICENSE-MIT`)
- `rustix` 1.1.6 Apache-2.0 WITH LLVM-exception OR Apache-2.0 OR MIT [source](https://github.com/bytecodealliance/rustix) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustix-1.1.6/: `rustix-1.1.6/LICENSE-APACHE`, `rustix-1.1.6/LICENSE-Apache-2.0_WITH_LLVM-exception`, `rustix-1.1.6/LICENSE-MIT`)
- `rustls` 0.23.46 Apache-2.0 OR ISC OR MIT Â© 2016, Joseph Birr-Pixton <jpixton@gmail.com>; Â© 2016 Joseph Birr-Pixton <jpixton@gmail.com> [source](https://github.com/rustls/rustls) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustls-0.23.46/: `rustls-0.23.46/LICENSE-APACHE`, `rustls-0.23.46/LICENSE-ISC`, `rustls-0.23.46/LICENSE-MIT`)
- `rustls-native-certs` 0.8.5 Apache-2.0 OR ISC OR MIT Â© 2016, Joseph Birr-Pixton <jpixton@gmail.com>; Â© 2016 Joseph Birr-Pixton <jpixton@gmail.com> [source](https://github.com/rustls/rustls-native-certs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustls-native-certs-0.8.5/: `rustls-native-certs-0.8.5/LICENSE`, `rustls-native-certs-0.8.5/LICENSE-APACHE`, `rustls-native-certs-0.8.5/LICENSE-ISC`, `rustls-native-certs-0.8.5/LICENSE-MIT`)
- `rustls-pemfile` 2.2.0 Apache-2.0 OR ISC OR MIT Â© 2016, Joseph Birr-Pixton <jpixton@gmail.com>; Â© 2016 Joseph Birr-Pixton <jpixton@gmail.com> [source](https://github.com/rustls/pemfile) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustls-pemfile-2.2.0/: `rustls-pemfile-2.2.0/LICENSE`, `rustls-pemfile-2.2.0/LICENSE-APACHE`, `rustls-pemfile-2.2.0/LICENSE-ISC`, `rustls-pemfile-2.2.0/LICENSE-MIT`)
- `rustls-pki-types` 1.15.1 MIT OR Apache-2.0 Â© 2023 Dirkjan Ochtman; Â© 2023 Dirkjan Ochtman <dirkjan@ochtman.nl> [source](https://github.com/rustls/pki-types) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustls-pki-types-1.15.1/: `rustls-pki-types-1.15.1/LICENSE-APACHE`, `rustls-pki-types-1.15.1/LICENSE-MIT`)
- `rustybuzz` 0.20.1 MIT Â© 2020 Yevhenii Reizner [source](https://github.com/harfbuzz/rustybuzz) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustybuzz-0.20.1/: `rustybuzz-0.20.1/LICENSE`)
- `schannel` 0.1.30 MIT Â© 2015 steffengy [source](https://github.com/steffengy/schannel-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/schannel-0.1.30/: `schannel-0.1.30/LICENSE.md`)
- `schemars` 1.2.3 MIT Â© 2019 Graham Esau [source](https://github.com/GREsau/schemars) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/schemars-1.2.3/: `schemars-1.2.3/LICENSE`)
- `seahash` 4.1.0 MIT [source](https://gitlab.redox-os.org/redox-os/seahash)
- `serde` 1.0.229 MIT OR Apache-2.0 [source](https://github.com/serde-rs/serde) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde-1.0.229/: `serde-1.0.229/LICENSE-APACHE`, `serde-1.0.229/LICENSE-MIT`)
- `serde_core` 1.0.229 MIT OR Apache-2.0 [source](https://github.com/serde-rs/serde) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_core-1.0.229/: `serde_core-1.0.229/LICENSE-APACHE`, `serde_core-1.0.229/LICENSE-MIT`)
- `serde_fmt` 1.1.0 Apache-2.0 OR MIT Â© 2019 Ashley Mannix [source](https://github.com/KodrAus/serde_fmt) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_fmt-1.1.0/: `serde_fmt-1.1.0/LICENSE-APACHE`, `serde_fmt-1.1.0/LICENSE-MIT`)
- `serde_json` 1.0.154 MIT OR Apache-2.0 [source](https://github.com/serde-rs/json) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_json-1.0.154/: `serde_json-1.0.154/LICENSE-APACHE`, `serde_json-1.0.154/LICENSE-MIT`)
- `serde_json_lenient` 0.2.4 MIT/Apache-2.0 [source](https://github.com/google/serde_json_lenient) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_json_lenient-0.2.4/: `serde_json_lenient-0.2.4/LICENSE-APACHE`, `serde_json_lenient-0.2.4/LICENSE-MIT`)
- `serde_urlencoded` 0.7.1 MIT/Apache-2.0 Â© 2016 Anthony Ramine [source](https://github.com/nox/serde_urlencoded) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_urlencoded-0.7.1/: `serde_urlencoded-0.7.1/LICENSE-APACHE`, `serde_urlencoded-0.7.1/LICENSE-MIT`)
- `sha2` 0.10.9 MIT OR Apache-2.0 Â© 2006-2009 Graydon Hoare; Â© 2009-2013 Mozilla Foundation; Â© 2016 Artyom Pavlov [source](https://github.com/RustCrypto/hashes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sha2-0.10.9/: `sha2-0.10.9/LICENSE-APACHE`, `sha2-0.10.9/LICENSE-MIT`)
- `sha2` 0.11.1 MIT OR Apache-2.0 Â© 2016-2026 The RustCrypto Project Developers; Â© 2016 Artyom Pavlov; Â© 2009-2013 Mozilla Foundation; Â© 2006-2009 Graydon Hoare [source](https://github.com/RustCrypto/hashes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sha2-0.11.1/: `sha2-0.11.1/LICENSE-APACHE`, `sha2-0.11.1/LICENSE-MIT`)
- `shlex` 1.3.0 MIT OR Apache-2.0 Â© 2015 Nicholas Allegra (comex) [source](https://github.com/comex/rust-shlex) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/shlex-1.3.0/: `shlex-1.3.0/LICENSE-APACHE`, `shlex-1.3.0/LICENSE-MIT`)
- `signature` 3.0.0 Apache-2.0 OR MIT Â© 2018-2026 RustCrypto Developers [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/signature-3.0.0/: `signature-3.0.0/LICENSE-APACHE`, `signature-3.0.0/LICENSE-MIT`)
- `simd-adler32` 0.3.10 MIT [source](https://github.com/mcountryman/simd-adler32) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/simd-adler32-0.3.10/: `simd-adler32-0.3.10/LICENSE.md`)
- `simdutf8` 0.1.5 MIT OR Apache-2.0 [source](https://github.com/rusticstuff/simdutf8) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/simdutf8-0.1.5/: `simdutf8-0.1.5/LICENSE-Apache`, `simdutf8-0.1.5/LICENSE-MIT`)
- `simplecss` 0.2.2 Apache-2.0 OR MIT Â© 2018 Reizner Evgeniy [source](https://github.com/linebender/simplecss) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/simplecss-0.2.2/: `simplecss-0.2.2/LICENSE-APACHE`, `simplecss-0.2.2/LICENSE-MIT`)
- `siphasher` 1.0.4 MIT OR Apache-2.0 Â© 2012-2016 The Rust Project Developers; Â© 2016-2026 Frank Denis [source](https://github.com/jedisct1/rust-siphash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/siphasher-1.0.4/: `siphasher-1.0.4/COPYING`, `siphasher-1.0.4/LICENSE-APACHE`, `siphasher-1.0.4/LICENSE-MIT`)
- `slab` 0.4.12 MIT Â© 2019 Carl Lerche [source](https://github.com/tokio-rs/slab) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/slab-0.4.12/: `slab-0.4.12/LICENSE`)
- `smallvec` 1.16.4 MIT OR Apache-2.0 Â© 2018 The Servo Project Developers [source](https://github.com/servo/rust-smallvec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/smallvec-1.16.4/: `smallvec-1.16.4/LICENSE-APACHE`, `smallvec-1.16.4/LICENSE-MIT`)
- `smol` 2.0.2 Apache-2.0 OR MIT [source](https://github.com/smol-rs/smol) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/smol-2.0.2/: `smol-2.0.2/LICENSE-APACHE`, `smol-2.0.2/LICENSE-MIT`)
- `socket2` 0.6.5 MIT OR Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/rust-lang/socket2) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/socket2-0.6.5/: `socket2-0.6.5/LICENSE-APACHE`, `socket2-0.6.5/LICENSE-MIT`)
- `spin` 0.9.9 MIT Â© 2014 Mathijs van de Nes [source](https://github.com/mvdnes/spin-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/spin-0.9.9/: `spin-0.9.9/LICENSE`)
- `stacker` 0.1.25 MIT OR Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/rust-lang/stacker) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/stacker-0.1.25/: `stacker-0.1.25/LICENSE-APACHE`, `stacker-0.1.25/LICENSE-MIT`)
- `static_assertions` 1.1.0 MIT OR Apache-2.0 Â© 2017 Nikolai Vazquez [source](https://github.com/nvzqz/static-assertions-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/static_assertions-1.1.0/: `static_assertions-1.1.0/LICENSE-APACHE`, `static_assertions-1.1.0/LICENSE-MIT`)
- `strict-num` 0.1.1 MIT Â© 2022 Yevhenii Reizner [source](https://github.com/RazrFalcon/strict-num) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/strict-num-0.1.1/: `strict-num-0.1.1/LICENSE`)
- `strum` 0.26.3 MIT Â© 2019 Peter Glotfelty [source](https://github.com/Peternator7/strum) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/strum-0.26.3/: `strum-0.26.3/LICENSE`)
- `strum` 0.27.2 MIT Â© 2019 Peter Glotfelty [source](https://github.com/Peternator7/strum) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/strum-0.27.2/: `strum-0.27.2/LICENSE`)
- `sval` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval-2.22.0/: `sval-2.22.0/LICENSE-APACHE`, `sval-2.22.0/LICENSE-MIT`)
- `sval_buffer` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_buffer-2.22.0/: `sval_buffer-2.22.0/LICENSE-APACHE`, `sval_buffer-2.22.0/LICENSE-MIT`)
- `sval_dynamic` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_dynamic-2.22.0/: `sval_dynamic-2.22.0/LICENSE-APACHE`, `sval_dynamic-2.22.0/LICENSE-MIT`)
- `sval_fmt` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_fmt-2.22.0/: `sval_fmt-2.22.0/LICENSE-APACHE`, `sval_fmt-2.22.0/LICENSE-MIT`)
- `sval_json` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_json-2.22.0/: `sval_json-2.22.0/LICENSE-APACHE`, `sval_json-2.22.0/LICENSE-MIT`)
- `sval_nested` 2.22.0 Apache-2.0 OR MIT [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_nested-2.22.0/: `sval_nested-2.22.0/LICENSE-APACHE`, `sval_nested-2.22.0/LICENSE-MIT`)
- `sval_ref` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_ref-2.22.0/: `sval_ref-2.22.0/LICENSE-APACHE`, `sval_ref-2.22.0/LICENSE-MIT`)
- `sval_serde` 2.22.0 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/sval) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sval_serde-2.22.0/: `sval_serde-2.22.0/LICENSE-APACHE`, `sval_serde-2.22.0/LICENSE-MIT`)
- `svg_fmt` 0.4.5 MIT/Apache-2.0 [source](https://github.com/nical/rust_debug)
- `svgtypes` 0.15.3 Apache-2.0 OR MIT Â© 2018 Yevhenii Reizner [source](https://github.com/linebender/svgtypes) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/svgtypes-0.15.3/: `svgtypes-0.15.3/LICENSE-APACHE`, `svgtypes-0.15.3/LICENSE-MIT`)
- `sysinfo` 0.31.4 MIT Â© 2015 Guillaume Gomez [source](https://github.com/GuillaumeGomez/sysinfo) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sysinfo-0.31.4/: `sysinfo-0.31.4/LICENSE`)
- `taffy` 0.9.0 MIT [source](https://github.com/DioxusLabs/taffy)
- `take-until` 0.2.0 MIT Â© 2019 Hannes De Valkeneer [source](https://github.com/hdevalke/take-until) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/take-until-0.2.0/: `take-until-0.2.0/LICENSE`)
- `tempfile` 3.27.0 MIT OR Apache-2.0 Â© 2015 Steven Allen [source](https://github.com/Stebalien/tempfile) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tempfile-3.27.0/: `tempfile-3.27.0/LICENSE-APACHE`, `tempfile-3.27.0/LICENSE-MIT`)
- `tendril` 0.4.3 MIT/Apache-2.0 Â© 2015 Keegan McAllister [source](https://github.com/servo/tendril) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tendril-0.4.3/: `tendril-0.4.3/LICENSE-APACHE`, `tendril-0.4.3/LICENSE-MIT`)
- `termcolor` 1.4.1 Unlicense OR MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/termcolor) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/termcolor-1.4.1/: `termcolor-1.4.1/COPYING`, `termcolor-1.4.1/LICENSE-MIT`, `termcolor-1.4.1/UNLICENSE`)
- `thiserror` 1.0.69 MIT OR Apache-2.0 [source](https://github.com/dtolnay/thiserror) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/thiserror-1.0.69/: `thiserror-1.0.69/LICENSE-APACHE`, `thiserror-1.0.69/LICENSE-MIT`)
- `tiff` 0.11.3 MIT Â© 2018 PistonDevelopers [source](https://github.com/image-rs/image-tiff) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tiff-0.11.3/: `tiff-0.11.3/LICENSE`)
- `tinyvec` 1.13.3 Zlib OR Apache-2.0 OR MIT Â© 2019 Daniel "Lokathor" Gee [source](https://github.com/Lokathor/tinyvec) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tinyvec-1.13.3/: `tinyvec-1.13.3/LICENSE-APACHE.md`, `tinyvec-1.13.3/LICENSE-MIT.md`, `tinyvec-1.13.3/LICENSE-ZLIB.md`)
- `tokio` 1.54.1 MIT Â© Tokio Contributors [source](https://github.com/tokio-rs/tokio) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/: `tokio-1.54.1/LICENSE`)
- `tokio-rustls` 0.26.6 MIT OR Apache-2.0 Â© 2017 quininer kel [source](https://github.com/rustls/tokio-rustls) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-rustls-0.26.6/: `tokio-rustls-0.26.6/LICENSE-APACHE`, `tokio-rustls-0.26.6/LICENSE-MIT`)
- `tokio-socks` 0.5.3 MIT Â© 2018 Yilin Chen [source](https://github.com/sticnarf/tokio-socks) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-socks-0.5.3/: `tokio-socks-0.5.3/LICENSE`)
- `tokio-util` 0.7.20 MIT Â© Tokio Contributors [source](https://github.com/tokio-rs/tokio) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-util-0.7.20/: `tokio-util-0.7.20/LICENSE`)
- `toml` 1.2.2+spec-1.1.0 MIT OR Apache-2.0 [source](https://github.com/toml-rs/toml) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/toml-1.2.2+spec-1.1.0/: `toml-1.2.2+spec-1.1.0/LICENSE-APACHE`, `toml-1.2.2+spec-1.1.0/LICENSE-MIT`)
- `tower` 0.5.3 MIT Â© 2019 Tower Contributors [source](https://github.com/tower-rs/tower) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tower-0.5.3/: `tower-0.5.3/LICENSE`)
- `tower-layer` 0.3.3 MIT Â© 2019 Tower Contributors [source](https://github.com/tower-rs/tower) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tower-layer-0.3.3/: `tower-layer-0.3.3/LICENSE`)
- `tower-service` 0.3.3 MIT Â© 2019 Tower Contributors [source](https://github.com/tower-rs/tower) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tower-service-0.3.3/: `tower-service-0.3.3/LICENSE`)
- `tracing-core` 0.1.36 MIT Â© 2019 Tokio Contributors [source](https://github.com/tokio-rs/tracing) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tracing-core-0.1.36/: `tracing-core-0.1.36/LICENSE`)
- `try-lock` 0.2.5 MIT Â© 2018-2023 Sean McArthur; Â© 2016 Alex Crichton [source](https://github.com/seanmonstar/try-lock) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/try-lock-0.2.5/: `try-lock-0.2.5/LICENSE`)
- `ttf-parser` 0.25.1 MIT OR Apache-2.0 Â© 2018 Yevhenii Reizner [source](https://github.com/harfbuzz/ttf-parser) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ttf-parser-0.25.1/: `ttf-parser-0.25.1/LICENSE-APACHE`, `ttf-parser-0.25.1/LICENSE-MIT`)
- `typenum` 1.20.1 MIT OR Apache-2.0 Â© 2014 Paho Lurie-Gregg [source](https://github.com/paholg/typenum) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/typenum-1.20.1/: `typenum-1.20.1/LICENSE`, `typenum-1.20.1/LICENSE-APACHE`, `typenum-1.20.1/LICENSE-MIT`)
- `unicase` 2.10.0 MIT OR Apache-2.0 Â© 2014-2026 Sean McArthur [source](https://github.com/seanmonstar/unicase) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicase-2.10.0/: `unicase-2.10.0/LICENSE-APACHE`, `unicase-2.10.0/LICENSE-MIT`)
- `unicode-bidi` 0.3.18 MIT OR Apache-2.0 Â© 2015 The Rust Project Developers [source](https://github.com/servo/unicode-bidi) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-bidi-0.3.18/: `unicode-bidi-0.3.18/LICENSE-APACHE`, `unicode-bidi-0.3.18/LICENSE-MIT`)
- `unicode-bidi-mirroring` 0.4.0 MIT/Apache-2.0 Â© 2020 Yevhenii Reizner [source](https://github.com/RazrFalcon/unicode-bidi-mirroring) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-bidi-mirroring-0.4.0/: `unicode-bidi-mirroring-0.4.0/LICENSE-APACHE`, `unicode-bidi-mirroring-0.4.0/LICENSE-MIT`)
- `unicode-ccc` 0.4.0 MIT/Apache-2.0 Â© 2020 Yevhenii Reizner [source](https://github.com/RazrFalcon/unicode-ccc) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-ccc-0.4.0/: `unicode-ccc-0.4.0/LICENSE-APACHE`, `unicode-ccc-0.4.0/LICENSE-MIT`)
- `unicode-properties` 0.1.5 (MIT OR Apache-2.0) AND Unicode-3.0 Â© 2015 The Rust Project Developers [source](https://github.com/unicode-rs/unicode-properties) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-properties-0.1.5/: `unicode-properties-0.1.5/LICENSE-APACHE`, `unicode-properties-0.1.5/LICENSE-MIT`, `unicode-properties-0.1.5/LICENSE-UNICODE`)
- `unicode-script` 0.5.9 MIT OR Apache-2.0 Â© 2021 The Unicode-rs Developers; Â© 2019 Manish Goregaokar [source](https://github.com/unicode-rs/unicode-script) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-script-0.5.9/: `unicode-script-0.5.9/LICENSE-APACHE`, `unicode-script-0.5.9/LICENSE-MIT`)
- `unicode-vo` 0.1.0 MIT/Apache-2.0 Â© 2018 Reizner Evgeniy [source](https://github.com/RazrFalcon/unicode-vo) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-vo-0.1.0/: `unicode-vo-0.1.0/LICENSE-APACHE`, `unicode-vo-0.1.0/LICENSE-MIT`)
- `unicode-width` 0.2.3 MIT OR Apache-2.0 Â© 2015 The Rust Project Developers [source](https://github.com/unicode-rs/unicode-width) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/unicode-width-0.2.3/: `unicode-width-0.2.3/LICENSE-APACHE`, `unicode-width-0.2.3/LICENSE-MIT`)
- `universal-hash` 0.5.1 MIT OR Apache-2.0 Â© 2019-2020 RustCrypto Developers [source](https://github.com/RustCrypto/traits) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/universal-hash-0.5.1/: `universal-hash-0.5.1/LICENSE-APACHE`, `universal-hash-0.5.1/LICENSE-MIT`)
- `usvg` 0.45.1 Apache-2.0 OR MIT Â© 2017 the Resvg Authors [source](https://github.com/linebender/resvg) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/usvg-0.45.1/: `usvg-0.45.1/LICENSE-APACHE`, `usvg-0.45.1/LICENSE-MIT`)
- `utf-8` 0.7.6 MIT OR Apache-2.0 [source](https://github.com/SimonSapin/rust-utf8) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/utf-8-0.7.6/: `utf-8-0.7.6/LICENSE-APACHE`, `utf-8-0.7.6/LICENSE-MIT`)
- `value-bag` 1.14.1 Apache-2.0 OR MIT Â© 2020 sval-rs [source](https://github.com/sval-rs/value-bag) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/value-bag-1.14.1/: `value-bag-1.14.1/LICENSE-APACHE`, `value-bag-1.14.1/LICENSE-MIT`)
- `value-bag-serde1` 1.14.1 Apache-2.0 OR MIT Â© 2020 sval-rs (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/value-bag-serde1-1.14.1/: `value-bag-serde1-1.14.1/LICENSE-APACHE`, `value-bag-serde1-1.14.1/LICENSE-MIT`)
- `value-bag-sval2` 1.14.1 Apache-2.0 OR MIT Â© 2020 sval-rs (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/value-bag-sval2-1.14.1/: `value-bag-sval2-1.14.1/LICENSE-APACHE`, `value-bag-sval2-1.14.1/LICENSE-MIT`)
- `waker-fn` 1.2.0 Apache-2.0 OR MIT [source](https://github.com/smol-rs/waker-fn) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/waker-fn-1.2.0/: `waker-fn-1.2.0/LICENSE-APACHE`, `waker-fn-1.2.0/LICENSE-MIT`)
- `walkdir` 2.5.0 Unlicense/MIT Â© 2015 Andrew Gallant [source](https://github.com/BurntSushi/walkdir) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/walkdir-2.5.0/: `walkdir-2.5.0/COPYING`, `walkdir-2.5.0/LICENSE-MIT`, `walkdir-2.5.0/UNLICENSE`)
- `want` 0.3.2 MIT Â© 2018-2019 Sean McArthur [source](https://github.com/seanmonstar/want) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/want-0.3.2/: `want-0.3.2/LICENSE`)
- `wasm-bindgen` 0.2.130 MIT OR Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/wasm-bindgen/wasm-bindgen) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/wasm-bindgen-0.2.130/: `wasm-bindgen-0.2.130/LICENSE-APACHE`, `wasm-bindgen-0.2.130/LICENSE-MIT`)
- `wasm-bindgen-shared` 0.2.130 MIT OR Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/wasm-bindgen/wasm-bindgen/tree/master/crates/shared) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/wasm-bindgen-shared-0.2.130/: `wasm-bindgen-shared-0.2.130/LICENSE-APACHE`, `wasm-bindgen-shared-0.2.130/LICENSE-MIT`)
- `weezl` 0.1.12 MIT OR Apache-2.0 [source](https://github.com/image-rs/weezl) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/weezl-0.1.12/: `weezl-0.1.12/LICENSE-APACHE`, `weezl-0.1.12/LICENSE-MIT`)
- `which` 6.0.3 MIT Â© 2015 fangyuanziti [source](https://github.com/harryfei/which-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/which-6.0.3/: `which-6.0.3/LICENSE.txt`)
- `windows` 0.57.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-0.57.0/: `windows-0.57.0/license-apache-2.0`, `windows-0.57.0/license-mit`)
- `windows` 0.61.3 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-0.61.3/: `windows-0.61.3/license-apache-2.0`, `windows-0.61.3/license-mit`)
- `windows-capture` 1.5.0 MIT Â© 2023 NiiightmareXD [source](https://github.com/NiiightmareXD/windows-capture) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-capture-1.5.0/: `windows-capture-1.5.0/LICENCE`)
- `windows-collections` 0.2.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-collections-0.2.0/: `windows-collections-0.2.0/license-apache-2.0`, `windows-collections-0.2.0/license-mit`)
- `windows-core` 0.57.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-core-0.57.0/: `windows-core-0.57.0/license-apache-2.0`, `windows-core-0.57.0/license-mit`)
- `windows-core` 0.61.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-core-0.61.2/: `windows-core-0.61.2/license-apache-2.0`, `windows-core-0.61.2/license-mit`)
- `windows-future` 0.2.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-future-0.2.1/: `windows-future-0.2.1/license-apache-2.0`, `windows-future-0.2.1/license-mit`)
- `windows-link` 0.1.3 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-link-0.1.3/: `windows-link-0.1.3/license-apache-2.0`, `windows-link-0.1.3/license-mit`)
- `windows-link` 0.100.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-link-0.100.0/: `windows-link-0.100.0/license-apache-2.0`, `windows-link-0.100.0/license-mit`)
- `windows-numerics` 0.2.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-numerics-0.2.0/: `windows-numerics-0.2.0/license-apache-2.0`, `windows-numerics-0.2.0/license-mit`)
- `windows-registry` 0.100.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-registry-0.100.0/: `windows-registry-0.100.0/license-apache-2.0`, `windows-registry-0.100.0/license-mit`)
- `windows-registry` 0.4.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-registry-0.4.0/: `windows-registry-0.4.0/license-apache-2.0`, `windows-registry-0.4.0/license-mit`)
- `windows-registry` 0.5.3 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-registry-0.5.3/: `windows-registry-0.5.3/license-apache-2.0`, `windows-registry-0.5.3/license-mit`)
- `windows-result` 0.1.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-result-0.1.2/: `windows-result-0.1.2/license-apache-2.0`, `windows-result-0.1.2/license-mit`)
- `windows-result` 0.100.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-result-0.100.0/: `windows-result-0.100.0/license-apache-2.0`, `windows-result-0.100.0/license-mit`)
- `windows-result` 0.3.4 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-result-0.3.4/: `windows-result-0.3.4/license-apache-2.0`, `windows-result-0.3.4/license-mit`)
- `windows-strings` 0.100.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-strings-0.100.0/: `windows-strings-0.100.0/license-apache-2.0`, `windows-strings-0.100.0/license-mit`)
- `windows-strings` 0.3.1 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-strings-0.3.1/: `windows-strings-0.3.1/license-apache-2.0`, `windows-strings-0.3.1/license-mit`)
- `windows-strings` 0.4.2 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-strings-0.4.2/: `windows-strings-0.4.2/license-apache-2.0`, `windows-strings-0.4.2/license-mit`)
- `windows-threading` 0.1.0 MIT OR Apache-2.0 Â© Microsoft Corporation [source](https://github.com/microsoft/windows-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/windows-threading-0.1.0/: `windows-threading-0.1.0/license-apache-2.0`, `windows-threading-0.1.0/license-mit`)
- `winsafe` 0.0.19 MIT Â© 2019-present, Rodrigo Cesar de Freitas Dias [source](https://github.com/rodrigocfd/winsafe) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/winsafe-0.0.19/: `winsafe-0.0.19/LICENSE.md`)
- `xmlwriter` 0.1.0 MIT Â© 2019 Reizner Evgeniy [source](https://github.com/RazrFalcon/xmlwriter) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/xmlwriter-0.1.0/: `xmlwriter-0.1.0/LICENSE`)
- `y4m` 0.8.0 MIT Â© 2015-2019 PistonDevelopers; Â© 2019 image-rs contributors [source](https://github.com/image-rs/y4m) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/y4m-0.8.0/: `y4m-0.8.0/LICENSE`)
- `zed-async-tar` 0.5.0-zed MIT/Apache-2.0 Â© 2014 Alex Crichton [source](https://github.com/dignifiedquire/async-tar) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zed-async-tar-0.5.0-zed/: `zed-async-tar-0.5.0-zed/LICENSE-APACHE`, `zed-async-tar-0.5.0-zed/LICENSE-MIT`)
- `zed-reqwest` 0.12.15-zed MIT OR Apache-2.0 Â© 2016 Sean McArthur; Â© 2016-2025 Sean McArthur [source](https://github.com/seanmonstar/reqwest) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zed-reqwest-0.12.15-zed/: `zed-reqwest-0.12.15-zed/LICENSE-APACHE`, `zed-reqwest-0.12.15-zed/LICENSE-MIT`)
- `zed-scap` 0.0.8-zed MIT Â© 2024 Siddharth Jha [source](https://github.com/helmerapp/scap) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zed-scap-0.0.8-zed/: `zed-scap-0.0.8-zed/LICENSE`)
- `zerocopy` 0.8.63 BSD-2-Clause OR Apache-2.0 OR MIT Â© 2023 The Fuchsia Authors; Â© 2019 The Fuchsia Authors; Â© 2024 The Fuchsia Authors [source](https://github.com/google/zerocopy) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zerocopy-0.8.63/: `zerocopy-0.8.63/LICENSE-APACHE`, `zerocopy-0.8.63/LICENSE-BSD`, `zerocopy-0.8.63/LICENSE-MIT`)
- `zeroize` 1.9.2 Apache-2.0 OR MIT Â© 2018-2026 The RustCrypto Project Developers [source](https://github.com/RustCrypto/utils) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zeroize-1.9.2/: `zeroize-1.9.2/LICENSE-APACHE`, `zeroize-1.9.2/LICENSE-MIT`)
- `zune-core` 0.5.3 MIT OR Apache-2.0 OR Zlib [source](https://github.com/etemesi254/zune-image) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zune-core-0.5.3/: `zune-core-0.5.3/LICENSE-APACHE`, `zune-core-0.5.3/LICENSE-MIT`, `zune-core-0.5.3/LICENSE-ZLIB`)
- `zune-inflate` 0.2.54 MIT OR Apache-2.0 OR Zlib [source](https://github.com/etemesi254/zune-image/tree/main/zune-inflate)
- `zune-jpeg` 0.5.15 MIT OR Apache-2.0 OR Zlib [source](https://github.com/etemesi254/zune-image/tree/dev/crates/zune-jpeg) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zune-jpeg-0.5.15/: `zune-jpeg-0.5.15/LICENSE-APACHE`, `zune-jpeg-0.5.15/LICENSE-MIT`, `zune-jpeg-0.5.15/LICENSE-ZLIB`)

#### Apache-2.0 16 components

- `codespan-reporting` 0.12.0 Apache-2.0 [source](https://github.com/brendanzab/codespan) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/codespan-reporting-0.12.0/: `codespan-reporting-0.12.0/LICENSE`)
- `gpui` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc [source](https://github.com/zed-industries/zed) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui-0.2.2/: `gpui-0.2.2/LICENSE-APACHE`)
- `gpui_collections` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui_collections-0.2.2/: `gpui_collections-0.2.2/LICENSE-APACHE`)
- `gpui_http_client` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui_http_client-0.2.2/: `gpui_http_client-0.2.2/LICENSE-APACHE`)
- `gpui_refineable` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui_refineable-0.2.2/: `gpui_refineable-0.2.2/LICENSE-APACHE`)
- `gpui_semantic_version` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui_semantic_version-0.2.2/: `gpui_semantic_version-0.2.2/LICENSE-APACHE`)
- `gpui_sum_tree` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui_sum_tree-0.2.2/: `gpui_sum_tree-0.2.2/LICENSE-APACHE`)
- `gpui_util` 0.2.2 Apache-2.0 Â© 2022 - 2025 Zed Industries, Inc (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/gpui_util-0.2.2/: `gpui_util-0.2.2/LICENSE-APACHE`)
- `imgref` 1.12.3 CC0-1.0 OR Apache-2.0 [source](https://github.com/kornelski/imgref) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/imgref-1.12.3/: `imgref-1.12.3/LICENSE-APACHE`, `imgref-1.12.3/LICENSE-CC0`)
- `moxcms` 0.8.1 BSD-3-Clause OR Apache-2.0 Â© 2024 Radzivon Bartoshyk; Â© Radzivon Bartoshyk. All rights reserved [source](https://github.com/awxkee/moxcms) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/moxcms-0.8.1/: `moxcms-0.8.1/LICENSE-APACHE.md`, `moxcms-0.8.1/LICENSE.md`)
- `pxfm` 0.1.30 BSD-3-Clause OR Apache-2.0 Â© 2024 Radzivon Bartoshyk; Â© Radzivon Bartoshyk. All rights reserved [source](https://github.com/awxkee/pxfm) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/pxfm-0.1.30/: `pxfm-0.1.30/LICENSE-APACHE.md`, `pxfm-0.1.30/LICENSE.md`)
- `ring` 0.17.14 Apache-2.0 AND ISC Â© 2009 The Go Authors. All rights reserved; Â© 2015 The Chromium Authors. All rights reserved; Â© 2015-2025 Brian Smith [source](https://github.com/briansmith/ring) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ring-0.17.14/: `ring-0.17.14/LICENSE`, `ring-0.17.14/LICENSE-BoringSSL`, `ring-0.17.14/LICENSE-other-bits`)
- `ryu` 1.0.23 Apache-2.0 OR BSL-1.0 [source](https://github.com/dtolnay/ryu) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ryu-1.0.23/: `ryu-1.0.23/LICENSE-APACHE`, `ryu-1.0.23/LICENSE-BOOST`)
- `spirv` 0.3.0+sdk-1.3.268.0 Apache-2.0 [source](https://github.com/gfx-rs/rspirv)
- `stacksafe` 0.1.4 Apache-2.0 [source](https://github.com/fast/stacksafe)
- `sync_wrapper` 1.0.2 Apache-2.0 [source](https://github.com/Actyx/sync_wrapper) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sync_wrapper-1.0.2/: `sync_wrapper-1.0.2/LICENSE`)

#### BSD-3-Clause 13 components

- `avif-serialize` 0.8.9 BSD-3-Clause Â© 2020, Cloudflare, Inc [source](https://github.com/kornelski/avif-serialize) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/avif-serialize-0.8.9/: `avif-serialize-0.8.9/LICENSE`)
- `curve25519-dalek` 5.0.0 BSD-3-Clause Â© 2016-2021 isis agora lovecruft. All rights reserved; Â© 2016-2021 Henry de Valence. All rights reserved [source](https://github.com/dalek-cryptography/curve25519-dalek/tree/main/curve25519-dalek) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/curve25519-dalek-5.0.0/: `curve25519-dalek-5.0.0/LICENSE`)
- `ed25519-dalek` 3.0.0 BSD-3-Clause Â© 2017-2019 isis agora lovecruft. All rights reserved [source](https://github.com/dalek-cryptography/curve25519-dalek/tree/main/ed25519-dalek) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ed25519-dalek-3.0.0/: `ed25519-dalek-3.0.0/LICENSE`)
- `exr` 1.74.2 BSD-3-Clause [source](https://github.com/johannesvollmer/exrs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/exr-1.74.2/: `exr-1.74.2/LICENSE.md`)
- `lebe` 0.5.3 BSD-3-Clause Â© 2022 Contributors to the lebe Project. All rights reserved [source](https://github.com/johannesvollmer/lebe) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/lebe-0.5.3/: `lebe-0.5.3/LICENSE-BSD-3-Clause`)
- `ravif` 0.13.0 BSD-3-Clause Â© 2020, Kornel [source](https://github.com/kornelski/cavif-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/ravif-0.13.0/: `ravif-0.13.0/LICENSE`)
- `sha1_smol` 1.0.1 BSD-3-Clause Â© 2018, the respective contributors, as shown by the AUTHORS file; Â© 2006-2009 Graydon Hoare; Â© 2009-2013 Mozilla Foundation [source](https://github.com/mitsuhiko/sha1-smol) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/sha1_smol-1.0.1/: `sha1_smol-1.0.1/LICENSE`)
- `subtle` 2.6.1 BSD-3-Clause Â© 2016-2017 Isis Agora Lovecruft, Henry de Valence. All rights reserved; Â© 2016-2024 Isis Agora Lovecruft. All rights reserved [source](https://github.com/dalek-cryptography/subtle) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/subtle-2.6.1/: `subtle-2.6.1/LICENSE`)
- `tiny-skia` 0.11.4 BSD-3-Clause Â© 2011 Google Inc. All rights reserved; Â© 2020 Yevhenii Reizner All rights reserved [source](https://github.com/RazrFalcon/tiny-skia) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tiny-skia-0.11.4/: `tiny-skia-0.11.4/LICENSE`)
- `tiny-skia-path` 0.11.4 BSD-3-Clause Â© 2011 Google Inc. All rights reserved; Â© 2020 Yevhenii Reizner All rights reserved [source](https://github.com/RazrFalcon/tiny-skia/tree/master/path) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tiny-skia-path-0.11.4/: `tiny-skia-path-0.11.4/LICENSE`)
- `zstd` 0.14.5 BSD-3-Clause Â© 2026, Alexandre Bury [source](https://github.com/gyscos/zstd-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zstd-0.14.5/: `zstd-0.14.5/LICENSE`)
- `zstd-safe` 8.4.0 BSD-3-Clause Â© 2026, Alexandre Bury [source](https://github.com/gyscos/zstd-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zstd-safe-8.4.0/: `zstd-safe-8.4.0/LICENSE`)
- `zstd-sys` 2.2.0+zstd.1.6.0 BSD-3-Clause AND BSD-2-Clause Â© 2026, Alexandre Bury; Â© 2013-2016, Yann Collet; Â© Meta Platforms, Inc. and affiliates. All rights reserved [source](https://github.com/gyscos/zstd-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zstd-sys-2.2.0+zstd.1.6.0/: `zstd-sys-2.2.0+zstd.1.6.0/LICENSE`, `zstd-sys-2.2.0+zstd.1.6.0/LICENSE.BSD-2-Clause`, `zstd-sys-2.2.0+zstd.1.6.0/LICENSE.BSD-3-Clause`)

#### BSD-2-Clause 4 components

- `arrayref` 0.3.9 BSD-2-Clause Â© 2015 David Roundy <roundyd@physics.oregonstate.edu> [source](https://github.com/droundy/arrayref) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/arrayref-0.3.9/: `arrayref-0.3.9/LICENSE`)
- `av1-grain` 0.2.5 BSD-2-Clause Â© 2022-2022, the rav1e contributors [source](https://github.com/rust-av/av1-grain) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/av1-grain-0.2.5/: `av1-grain-0.2.5/LICENSE`)
- `rav1e` 0.8.1 BSD-2-Clause Â© 2017-2023, the rav1e contributors [source](https://github.com/xiph/rav1e/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rav1e-0.8.1/: `rav1e-0.8.1/LICENSE`)
- `v_frame` 0.3.9 BSD-2-Clause Â© 2017-2022, the rav1e contributors [source](https://github.com/rust-av/v_frame) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/v_frame-0.3.9/: `v_frame-0.3.9/LICENSE`)

#### Zlib 4 components

- `foldhash` 0.1.5 Zlib Â© 2024 Orson Peters [source](https://github.com/orlp/foldhash) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/foldhash-0.1.5/: `foldhash-0.1.5/LICENSE`)
- `nanorand` 0.7.0 Zlib Â© 2021 lucy; Â© 2022 Lucy <lucy@absolucy.moe> [source](https://github.com/Absolucy/nanorand-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/nanorand-0.7.0/: `nanorand-0.7.0/LICENSE.md`)
- `slotmap` 1.1.1 Zlib Â© 2021 Orson Peters <orsonpeters@gmail.com> [source](https://github.com/orlp/slotmap) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/slotmap-1.1.1/: `slotmap-1.1.1/LICENSE`)
- `zlib-rs` 0.6.8 Zlib Â© 2024 Trifecta Tech Foundation [source](https://github.com/trifectatechfoundation/zlib-rs) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/zlib-rs-0.6.8/: `zlib-rs-0.6.8/LICENSE`)

#### ISC 3 components

- `libloading` 0.8.9 ISC [source](https://github.com/nagisa/rust_libloading/) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/libloading-0.8.9/: `libloading-0.8.9/LICENSE`)
- `rustls-webpki` 0.103.16 ISC Â© 2015 Brian Smith [source](https://github.com/rustls/webpki) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/rustls-webpki-0.103.16/: `rustls-webpki-0.103.16/LICENSE`)
- `untrusted` 0.9.0 ISC Â© 2015-2016 Brian Smith [source](https://github.com/briansmith/untrusted) (â€¦/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/untrusted-0.9.0/: `untrusted-0.9.0/LICENSE.txt`)

#### CC0-1.0 1 component

- `hexf-parse` 0.2.1 CC0-1.0 [source](https://github.com/lifthrasiir/hexf)

### Application frontend (`marklet.exe`)

#### MIT 127 components

- `@codemirror/autocomplete` 6.20.4 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/autocomplete) `node_modules/@codemirror/autocomplete/LICENSE`
- `@codemirror/commands` 6.11.2 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/commands) `node_modules/@codemirror/commands/LICENSE`
- `@codemirror/lang-css` 6.3.1 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://github.com/codemirror/lang-css) `node_modules/@codemirror/lang-css/LICENSE`
- `@codemirror/lang-html` 6.4.12 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/lang-html) `node_modules/@codemirror/lang-html/LICENSE`
- `@codemirror/lang-javascript` 6.2.5 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://github.com/codemirror/lang-javascript) `node_modules/@codemirror/lang-javascript/LICENSE`
- `@codemirror/lang-markdown` 6.5.3 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/lang-markdown) `node_modules/@codemirror/lang-markdown/LICENSE`
- `@codemirror/language` 6.13.1 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/language) `node_modules/@codemirror/language/LICENSE`
- `@codemirror/lint` 6.9.8 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/lint) `node_modules/@codemirror/lint/LICENSE`
- `@codemirror/search` 6.7.3 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/search) `node_modules/@codemirror/search/LICENSE`
- `@codemirror/state` 6.7.6 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/state) `node_modules/@codemirror/state/LICENSE`
- `@codemirror/streamparser` 6.0.0 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/streamparser) `node_modules/@codemirror/streamparser/LICENSE`
- `@codemirror/view` 6.44.3 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/codemirror/view) `node_modules/@codemirror/view/LICENSE`
- `@hugeicons/core-free-icons` 4.5.0 MIT Â© 2025 Hugeicons [source](https://github.com/hugeicons/hugeicons) `node_modules/@hugeicons/core-free-icons/LICENSE.md`
- `@hugeicons/react` 1.1.11 MIT Â© 2025 Hugeicons [source](https://github.com/hugeicons/hugeicons) `node_modules/@hugeicons/react/LICENSE.md`
- `@lezer/common` 1.5.7 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/common) `node_modules/@lezer/common/LICENSE`
- `@lezer/css` 1.3.9 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/css) `node_modules/@lezer/css/LICENSE`
- `@lezer/highlight` 1.2.5 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/highlight) `node_modules/@lezer/highlight/LICENSE`
- `@lezer/html` 1.3.14 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/html) `node_modules/@lezer/html/LICENSE`
- `@lezer/javascript` 1.5.8 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/javascript) `node_modules/@lezer/javascript/LICENSE`
- `@lezer/lr` 1.4.13 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/lr) `node_modules/@lezer/lr/LICENSE`
- `@lezer/markdown` 1.8.3 MIT Â© 2020 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/lezer/markdown) `node_modules/@lezer/markdown/LICENSE`
- `@marijn/find-cluster-break` 1.0.4 MIT Â© 2024 by Marijn Haverbeke <marijn@haverbeke.berlin> [source](https://code.haverbeke.berlin/marijn/find-cluster-break) `node_modules/@marijn/find-cluster-break/LICENSE`
- `@tauri-apps/api` 2.13.0 Apache-2.0 OR MIT Â© 2017 - Present Tauri Apps Contributors [source](https://github.com/tauri-apps/tauri) `node_modules/@tauri-apps/api/LICENSE-APACHE-2.0`, `node_modules/@tauri-apps/api/LICENSE-MIT`
- `@tauri-apps/plugin-opener` 2.7.3 MIT OR Apache-2.0 [source](https://github.com/tauri-apps/plugins-workspace) `node_modules/@tauri-apps/plugin-opener/LICENSE.spdx`
- `@types/debug` 4.1.13 MIT Â© Microsoft Corporation [source](https://github.com/DefinitelyTyped/DefinitelyTyped) `node_modules/@types/debug/LICENSE`
- `@types/hast` 3.0.5 MIT Â© Microsoft Corporation [source](https://github.com/DefinitelyTyped/DefinitelyTyped) `node_modules/@types/hast/LICENSE`
- `@types/mdast` 4.0.4 MIT Â© Microsoft Corporation [source](https://github.com/DefinitelyTyped/DefinitelyTyped) `node_modules/@types/mdast/LICENSE`
- `@types/ms` 2.1.0 MIT Â© Microsoft Corporation [source](https://github.com/DefinitelyTyped/DefinitelyTyped) `node_modules/@types/ms/LICENSE`
- `@types/unist` 3.0.3 MIT Â© Microsoft Corporation [source](https://github.com/DefinitelyTyped/DefinitelyTyped) `node_modules/@types/unist/LICENSE`
- `bail` 2.0.2 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](wooorm/bail) `node_modules/bail/license`
- `ccount` 2.0.1 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](wooorm/ccount) `node_modules/ccount/license`
- `character-entities` 2.0.2 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](wooorm/character-entities) `node_modules/character-entities/license`
- `character-entities-html4` 2.1.0 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](wooorm/character-entities-html4) `node_modules/character-entities-html4/license`
- `character-entities-legacy` 3.0.0 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](wooorm/character-entities-legacy) `node_modules/character-entities-legacy/license`
- `codemirror` 6.0.2 MIT Â© 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://github.com/codemirror/basic-setup) `node_modules/codemirror/LICENSE`
- `comma-separated-tokens` 2.0.3 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](wooorm/comma-separated-tokens) `node_modules/comma-separated-tokens/license`
- `crelt` 1.0.7 MIT Â© 2020 by Marijn Haverbeke <marijn@haverbeke.berlin> [source](https://code.haverbeke.berlin/marijn/crelt) `node_modules/crelt/LICENSE`
- `debug` 4.4.3 MIT Â© 2014-2017 TJ Holowaychuk <tj@vision-media.ca>; Â© 2018-2021 Josh Junon; Â© 2014-2017 TJ Holowaychuk &lt;tj@vision-media.ca&gt [source](https://github.com/debug-js/debug) `node_modules/debug/LICENSE`
- `decode-named-character-reference` 1.3.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](wooorm/decode-named-character-reference) `node_modules/decode-named-character-reference/license`
- `dequal` 2.0.3 MIT Â© Luke Edwards <luke.edwards05@gmail.com> (lukeed.com) [source](lukeed/dequal) `node_modules/dequal/license`
- `devlop` 1.1.0 MIT Â© 2023 Titus Wormer <tituswormer@gmail.com> [source](wooorm/devlop) `node_modules/devlop/license`
- `escape-string-regexp` 4.0.0 MIT Â© Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com) [source](sindresorhus/escape-string-regexp) `node_modules/escape-string-regexp/license`
- `extend` 3.0.2 MIT Â© 2014 Stefan Thomas [source](https://github.com/justmoon/node-extend) `node_modules/extend/LICENSE`
- `hast-util-from-parse5` 8.0.4 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-from-parse5) `node_modules/hast-util-from-parse5/license`
- `hast-util-parse-selector` 4.0.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-parse-selector) `node_modules/hast-util-parse-selector/license`
- `hast-util-raw` 9.2.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-raw) `node_modules/hast-util-raw/license`
- `hast-util-sanitize` 5.0.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-sanitize) `node_modules/hast-util-sanitize/license`
- `hast-util-to-html` 9.0.7 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-to-html) `node_modules/hast-util-to-html/license`
- `hast-util-to-parse5` 8.0.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-to-parse5) `node_modules/hast-util-to-parse5/license`
- `hast-util-whitespace` 3.0.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hast-util-whitespace) `node_modules/hast-util-whitespace/license`
- `hastscript` 9.0.3 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/hastscript) `node_modules/hastscript/license`
- `html-void-elements` 3.0.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](wooorm/html-void-elements) `node_modules/html-void-elements/license`
- `is-plain-obj` 4.1.0 MIT Â© Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com) [source](sindresorhus/is-plain-obj) `node_modules/is-plain-obj/license`
- `longest-streak` 3.1.0 MIT Â© 2015 Titus Wormer <mailto:tituswormer@gmail.com> [source](wooorm/longest-streak) `node_modules/longest-streak/license`
- `markdown-table` 3.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](wooorm/markdown-table) `node_modules/markdown-table/license`
- `mdast-util-find-and-replace` 3.0.5 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-find-and-replace) `node_modules/mdast-util-find-and-replace/license`
- `mdast-util-from-markdown` 2.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-from-markdown) `node_modules/mdast-util-from-markdown/license`
- `mdast-util-gfm` 3.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-gfm) `node_modules/mdast-util-gfm/license`
- `mdast-util-gfm-autolink-literal` 2.1.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-gfm-autolink-literal) `node_modules/mdast-util-gfm-autolink-literal/license`
- `mdast-util-gfm-footnote` 2.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-gfm-footnote) `node_modules/mdast-util-gfm-footnote/license`
- `mdast-util-gfm-strikethrough` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-gfm-strikethrough) `node_modules/mdast-util-gfm-strikethrough/license`
- `mdast-util-gfm-table` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-gfm-table) `node_modules/mdast-util-gfm-table/license`
- `mdast-util-gfm-task-list-item` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-gfm-task-list-item) `node_modules/mdast-util-gfm-task-list-item/license`
- `mdast-util-phrasing` 4.1.0 MIT Â© 2017 Titus Wormer <tituswormer@gmail.com>; Â© 2017 Victor Felder <victor@draft.li> [source](syntax-tree/mdast-util-phrasing) `node_modules/mdast-util-phrasing/license`
- `mdast-util-to-hast` 13.2.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-to-hast) `node_modules/mdast-util-to-hast/license`
- `mdast-util-to-markdown` 2.2.6 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-to-markdown) `node_modules/mdast-util-to-markdown/license`
- `mdast-util-to-string` 4.0.0 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/mdast-util-to-string) `node_modules/mdast-util-to-string/license`
- `micromark` 4.0.3 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark) `node_modules/micromark/license`
- `micromark-core-commonmark` 2.0.4 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-core-commonmark) `node_modules/micromark-core-commonmark/license`
- `micromark-extension-gfm` 3.0.0 MIT Â© 2020 Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm) `node_modules/micromark-extension-gfm/license`
- `micromark-extension-gfm-autolink-literal` 2.1.0 MIT Â© 2020 Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm-autolink-literal) `node_modules/micromark-extension-gfm-autolink-literal/license`
- `micromark-extension-gfm-footnote` 2.1.0 MIT Â© 2021 Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm-footnote) `node_modules/micromark-extension-gfm-footnote/license`
- `micromark-extension-gfm-strikethrough` 2.1.0 MIT Â© 2020 Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm-strikethrough) `node_modules/micromark-extension-gfm-strikethrough/license`
- `micromark-extension-gfm-table` 2.1.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm-table) `node_modules/micromark-extension-gfm-table/license`
- `micromark-extension-gfm-tagfilter` 2.0.0 MIT Â© 2020 Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm-tagfilter) `node_modules/micromark-extension-gfm-tagfilter/license`
- `micromark-extension-gfm-task-list-item` 2.1.0 MIT Â© 2020 Titus Wormer <tituswormer@gmail.com> [source](micromark/micromark-extension-gfm-task-list-item) `node_modules/micromark-extension-gfm-task-list-item/license`
- `micromark-factory-destination` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-factory-destination) `node_modules/micromark-factory-destination/license`
- `micromark-factory-label` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-factory-label) `node_modules/micromark-factory-label/license`
- `micromark-factory-space` 2.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-factory-space) `node_modules/micromark-factory-space/license`
- `micromark-factory-title` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-factory-title) `node_modules/micromark-factory-title/license`
- `micromark-factory-whitespace` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-factory-whitespace) `node_modules/micromark-factory-whitespace/license`
- `micromark-util-character` 2.1.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-character) `node_modules/micromark-util-character/license`
- `micromark-util-chunked` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-chunked) `node_modules/micromark-util-chunked/license`
- `micromark-util-classify-character` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-classify-character) `node_modules/micromark-util-classify-character/license`
- `micromark-util-combine-extensions` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-combine-extensions) `node_modules/micromark-util-combine-extensions/license`
- `micromark-util-decode-numeric-character-reference` 2.0.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-decode-numeric-character-reference) `node_modules/micromark-util-decode-numeric-character-reference/license`
- `micromark-util-decode-string` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-decode-string) `node_modules/micromark-util-decode-string/license`
- `micromark-util-edit-map` 1.0.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-edit-map) `node_modules/micromark-util-edit-map/license`
- `micromark-util-encode` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-encode) `node_modules/micromark-util-encode/license`
- `micromark-util-html-tag-name` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-html-tag-name) `node_modules/micromark-util-html-tag-name/license`
- `micromark-util-normalize-identifier` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-normalize-identifier) `node_modules/micromark-util-normalize-identifier/license`
- `micromark-util-resolve-all` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-resolve-all) `node_modules/micromark-util-resolve-all/license`
- `micromark-util-sanitize-uri` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-sanitize-uri) `node_modules/micromark-util-sanitize-uri/license`
- `micromark-util-subtokenize` 2.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-subtokenize) `node_modules/micromark-util-subtokenize/license`
- `micromark-util-symbol` 2.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-symbol) `node_modules/micromark-util-symbol/license`
- `micromark-util-types` 2.0.3 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](https://github.com/micromark/micromark/tree/main/packages/micromark-util-types) `node_modules/micromark-util-types/license`
- `ms` 2.1.3 MIT Â© 2020 Vercel, Inc [source](vercel/ms) `node_modules/ms/license.md`
- `parse5` 8.1.1 MIT Â© 2013-2019 Ivan Nikulin (ifaaan@gmail.com, https://github.com/inikulin) [source](https://github.com/inikulin/parse5) `node_modules/parse5/LICENSE`
- `property-information` 7.2.0 MIT Â© Titus Wormer <mailto:tituswormer@gmail.com> [source](wooorm/property-information) `node_modules/property-information/license`
- `react` 19.3.1 MIT Â© Meta Platforms, Inc. and affiliates [source](https://github.com/react/react) `node_modules/react/LICENSE`
- `react-dom` 19.3.1 MIT Â© Meta Platforms, Inc. and affiliates [source](https://github.com/react/react) `node_modules/react-dom/LICENSE`
- `rehype-raw` 7.0.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](rehypejs/rehype-raw) `node_modules/rehype-raw/license`
- `rehype-sanitize` 6.0.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](rehypejs/rehype-sanitize) `node_modules/rehype-sanitize/license`
- `rehype-stringify` 10.0.1 MIT Â© Titus Wormer [source](https://github.com/rehypejs/rehype/tree/main/packages/rehype-stringify) `node_modules/rehype-stringify/license`
- `remark-gfm` 4.0.1 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](remarkjs/remark-gfm) `node_modules/remark-gfm/license`
- `remark-parse` 11.0.0 MIT Â© 2014 Titus Wormer <tituswormer@gmail.com> [source](https://github.com/remarkjs/remark/tree/main/packages/remark-parse) `node_modules/remark-parse/license`
- `remark-rehype` 11.1.2 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](remarkjs/remark-rehype) `node_modules/remark-rehype/license`
- `remark-stringify` 11.0.0 MIT Â© 2014 Titus Wormer <tituswormer@gmail.com> [source](https://github.com/remarkjs/remark/tree/main/packages/remark-stringify) `node_modules/remark-stringify/license`
- `scheduler` 0.28.0 MIT Â© Meta Platforms, Inc. and affiliates [source](https://github.com/react/react) `node_modules/scheduler/LICENSE`
- `space-separated-tokens` 2.0.2 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](wooorm/space-separated-tokens) `node_modules/space-separated-tokens/license`
- `stringify-entities` 4.0.5 MIT Â© Titus Wormer <mailto:tituswormer@gmail.com> [source](wooorm/stringify-entities) `node_modules/stringify-entities/license`
- `style-mod` 4.1.5 MIT Â© 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://code.haverbeke.berlin/marijn/style-mod) `node_modules/style-mod/LICENSE`
- `trim-lines` 3.0.1 MIT Â© 2015 Titus Wormer <mailto:tituswormer@gmail.com> [source](wooorm/trim-lines) `node_modules/trim-lines/license`
- `trough` 2.2.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](wooorm/trough) `node_modules/trough/license`
- `unified` 11.0.5 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](unifiedjs/unified) `node_modules/unified/license`
- `unist-util-is` 6.0.1 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/unist-util-is) `node_modules/unist-util-is/license`
- `unist-util-position` 5.0.0 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/unist-util-position) `node_modules/unist-util-position/license`
- `unist-util-stringify-position` 4.0.0 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/unist-util-stringify-position) `node_modules/unist-util-stringify-position/license`
- `unist-util-visit` 5.2.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/unist-util-visit) `node_modules/unist-util-visit/license`
- `unist-util-visit-parents` 6.1.0 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](syntax-tree/unist-util-visit-parents) `node_modules/unist-util-visit-parents/license`
- `vfile` 6.0.3 MIT Â© 2015 Titus Wormer <tituswormer@gmail.com> [source](vfile/vfile) `node_modules/vfile/license`
- `vfile-location` 5.0.4 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](vfile/vfile-location) `node_modules/vfile-location/license`
- `vfile-message` 4.0.4 MIT Â© Titus Wormer <tituswormer@gmail.com> [source](vfile/vfile-message) `node_modules/vfile-message/license`
- `w3c-keyname` 2.2.8 MIT Â© 2016 by Marijn Haverbeke <marijn@haverbeke.berlin> and others [source](https://github.com/marijnh/w3c-keyname) `node_modules/w3c-keyname/LICENSE`
- `web-namespaces` 2.0.1 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](wooorm/web-namespaces) `node_modules/web-namespaces/license`
- `zustand` 5.1.0 MIT Â© 2019 Paul Henschel [source](https://github.com/pmndrs/zustand) `node_modules/zustand/LICENSE`
- `zwitch` 2.0.4 MIT Â© 2016 Titus Wormer <tituswormer@gmail.com> [source](wooorm/zwitch) `node_modules/zwitch/license`

#### OFL-1.1 2 components

- `@fontsource-variable/ibm-plex-sans` 5.3.1 OFL-1.1 Â© 2019 IBM Corp. All rights reserved [source](https://github.com/fontsource/font-files) `node_modules/@fontsource-variable/ibm-plex-sans/LICENSE`
- `@fontsource/ibm-plex-mono` 5.3.2 OFL-1.1 Â© 2017 IBM Corp. All rights reserved [source](https://github.com/fontsource/font-files) `node_modules/@fontsource/ibm-plex-mono/LICENSE`

#### BSD-2-Clause 1 component

- `entities` 9.0.0 BSD-2-Clause Â© Felix Böhm [source](https://github.com/fb55/entities) `node_modules/entities/LICENSE`

#### ISC 1 component

- `@ungap/structured-clone` 1.4.0 ISC Â© 2021, Andrea Giammarchi, @WebReflection [source](https://github.com/ungap/structured-clone) `node_modules/@ungap/structured-clone/LICENSE`

### The products behind the dependencies

- [Tauri](https://github.com/tauri-apps/tauri) application framework and WebView2 bindings (Apache-2.0 OR MIT)
- [React](https://github.com/facebook/react) and [Zustand](https://github.com/pmndrs/zustand) the interface (MIT)
- [CodeMirror](https://github.com/codemirror) and [Lezer](https://github.com/lezer-parser) the editor and Markdown grammar (MIT)
- [unified](https://github.com/unifiedjs), [remark](https://github.com/remarkjs/remark), [rehype](https://github.com/rehypejs/rehype) Markdown to HTML (MIT)
- [IBM Plex](https://github.com/IBM/plex) the interface typefaces (SIL OFL 1.1)
- [Hugeicons](https://github.com/hugeicons/hugeicons-react) interface icons (MIT)
- [Bach Installer](https://github.com/usebach/bach-installer) the installer and uninstaller (MIT, Â© Contributors Bach)
- [GPUI](https://github.com/zed-industries/zed) the window Bach's installer is drawn in (Apache-2.0)
- [Microsoft Edge WebView2](https://learn.microsoft.com/microsoft-edge/webview2/) the browser engine the app renders in (Microsoft's terms, not redistributed)

### Components used under the MPL-2.0

Components used under the Mozilla Public Licence 2.0, with the repository their source lives in. None of them has been modified: the copies compiled into Marklet are the ones published on crates.io, so the linked repository is the source for the exact code that ships (the crate page at https://crates.io/crates/<name>/<version> holds the published package itself).

- `dwrote` 0.11.5 (application) [github.com/servo/dwrote-rs](https://github.com/servo/dwrote-rs)
- `option-ext` 0.2.0 (application) [github.com/soc/option-ext](https://github.com/soc/option-ext)
- `cssparser` 0.38.0 (application) [github.com/servo/rust-cssparser](https://github.com/servo/rust-cssparser)
- `selectors` 0.41.0 (application) [github.com/servo/stylo](https://github.com/servo/stylo)
- `dtoa-short` 0.3.5 (application) [github.com/upsuper/dtoa-short](https://github.com/upsuper/dtoa-short)

MPL-2.0 is file-level copyleft: it covers those files, not the program that links them, so Marklet's own code is licensed under the GPL-3.0-or-later alone. Keep this section current (the list is generated) and keep the MPL licence texts in section 4 in any copy of the software.

## 4. Licence texts

The canonical texts of the 16 licences used above. They are kept in `scripts/third-party-licenses/` so this file regenerates offline; the files there are verbatim copies of the [SPDX licence list](https://spdx.org/licenses/).

- [`0BSD`](#0bsd) used by 1 component

- [`Apache-2.0`](#apache-2.0) used by 404 components

- [`BSD-2-Clause`](#bsd-2-clause) used by 7 components

- [`BSD-3-Clause`](#bsd-3-clause) used by 20 components

- [`BSL-1.0`](#bsl-1.0) used by 1 component

- [`CC0-1.0`](#cc0-1.0) used by 4 components

- [`GPL-3.0-or-later`](#gpl-3.0-or-later) used by 1 component

- [`ISC`](#isc) used by 9 components

- [`LLVM-exception`](#llvm-exception) used by 1 component

- [`MIT`](#mit) used by 617 components

- [`MIT-0`](#mit-0) used by 1 component

- [`MPL-2.0`](#mpl-2.0) used by 5 components

- [`OFL-1.1`](#ofl-1.1) used by 2 components

- [`Unicode-3.0`](#unicode-3.0) used by 17 components

- [`Unlicense`](#unlicense) used by 11 components

- [`Zlib`](#zlib) used by 14 components

### 0BSD

```text
Copyright (C) YEAR by AUTHOR EMAIL

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

### Apache-2.0

```text
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

"License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.

"Licensor" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.

"Legal Entity" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, "control" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.

"You" (or "Your") shall mean an individual or Legal Entity exercising permissions granted by this License.

"Source" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.

"Object" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.

"Work" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).

"Derivative Works" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.

"Contribution" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, "submitted" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as "Not a Contribution."

"Contributor" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.

3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:

     (a) You must give any other recipients of the Work or Derivative Works a copy of this License; and

     (b) You must cause any modified files to carry prominent notices stating that You changed the files; and

     (c) You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and

     (d) If the Work includes a "NOTICE" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License.

     You may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.

5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS

APPENDIX: How to apply the Apache License to your work.

To apply the Apache License to your work, attach the following boilerplate notice, with the fields enclosed by brackets "[]" replaced with your own identifying information. (Don't include the brackets!)  The text should be enclosed in the appropriate comment syntax for the file format. We also recommend that a file or class name and description of purpose be included on the same "printed page" as the copyright notice for easier identification within third-party archives.

Copyright [yyyy] [name of copyright owner]

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

### BSD-2-Clause

```text
Copyright (c) <year> <owner>

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### BSD-3-Clause

```text
Copyright (c) <year> <owner>.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### BSL-1.0

```text
Boost Software License - Version 1.0 - August 17th, 2003

Permission is hereby granted, free of charge, to any person or organization obtaining a copy of the software and accompanying documentation covered by this license (the "Software") to use, reproduce, display, distribute, execute, and transmit the Software, and to prepare derivative works of the Software, and to permit third-parties to whom the Software is furnished to do so, all subject to the following:

The copyright notices in the Software and this entire statement, including the above license grant, this restriction and the following disclaimer, must be included in all copies of the Software, in whole or in part, and all derivative works of the Software, unless such copies or derivative works are solely in the form of machine-executable object code generated by a source language processor.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE AND NON-INFRINGEMENT. IN NO EVENT SHALL THE COPYRIGHT HOLDERS OR ANYONE DISTRIBUTING THE SOFTWARE BE LIABLE FOR ANY DAMAGES OR OTHER LIABILITY, WHETHER IN CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### CC0-1.0

```text
Creative Commons Legal Code

CC0 1.0 Universal

    CREATIVE COMMONS CORPORATION IS NOT A LAW FIRM AND DOES NOT PROVIDE
    LEGAL SERVICES. DISTRIBUTION OF THIS DOCUMENT DOES NOT CREATE AN
    ATTORNEY-CLIENT RELATIONSHIP. CREATIVE COMMONS PROVIDES THIS
    INFORMATION ON AN "AS-IS" BASIS. CREATIVE COMMONS MAKES NO WARRANTIES
    REGARDING THE USE OF THIS DOCUMENT OR THE INFORMATION OR WORKS
    PROVIDED HEREUNDER, AND DISCLAIMS LIABILITY FOR DAMAGES RESULTING FROM
    THE USE OF THIS DOCUMENT OR THE INFORMATION OR WORKS PROVIDED
    HEREUNDER.

Statement of Purpose

The laws of most jurisdictions throughout the world automatically confer
exclusive Copyright and Related Rights (defined below) upon the creator
and subsequent owner(s) (each and all, an "owner") of an original work of
authorship and/or a database (each, a "Work").

Certain owners wish to permanently relinquish those rights to a Work for
the purpose of contributing to a commons of creative, cultural and
scientific works ("Commons") that the public can reliably and without fear
of later claims of infringement build upon, modify, incorporate in other
works, reuse and redistribute as freely as possible in any form whatsoever
and for any purposes, including without limitation commercial purposes.
These owners may contribute to the Commons to promote the ideal of a free
culture and the further production of creative, cultural and scientific
works, or to gain reputation or greater distribution for their Work in
part through the use and efforts of others.

For these and/or other purposes and motivations, and without any
expectation of additional consideration or compensation, the person
associating CC0 with a Work (the "Affirmer"), to the extent that he or she
is an owner of Copyright and Related Rights in the Work, voluntarily
elects to apply CC0 to the Work and publicly distribute the Work under its
terms, with knowledge of his or her Copyright and Related Rights in the
Work and the meaning and intended legal effect of CC0 on those rights.

1. Copyright and Related Rights. A Work made available under CC0 may be
protected by copyright and related or neighboring rights ("Copyright and
Related Rights"). Copyright and Related Rights include, but are not
limited to, the following:

  i. the right to reproduce, adapt, distribute, perform, display,
     communicate, and translate a Work;
 ii. moral rights retained by the original author(s) and/or performer(s);
iii. publicity and privacy rights pertaining to a person's image or
     likeness depicted in a Work;
 iv. rights protecting against unfair competition in regards to a Work,
     subject to the limitations in paragraph 4(a), below;
  v. rights protecting the extraction, dissemination, use and reuse of data
     in a Work;
 vi. database rights (such as those arising under Directive 96/9/EC of the
     European Parliament and of the Council of 11 March 1996 on the legal
     protection of databases, and under any national implementation
     thereof, including any amended or successor version of such
     directive); and
vii. other similar, equivalent or corresponding rights throughout the
     world based on applicable law or treaty, and any national
     implementations thereof.

2. Waiver. To the greatest extent permitted by, but not in contravention
of, applicable law, Affirmer hereby overtly, fully, permanently,
irrevocably and unconditionally waives, abandons, and surrenders all of
Affirmer's Copyright and Related Rights and associated claims and causes
of action, whether now known or unknown (including existing as well as
future claims and causes of action), in the Work (i) in all territories
worldwide, (ii) for the maximum duration provided by applicable law or
treaty (including future time extensions), (iii) in any current or future
medium and for any number of copies, and (iv) for any purpose whatsoever,
including without limitation commercial, advertising or promotional
purposes (the "Waiver"). Affirmer makes the Waiver for the benefit of each
member of the public at large and to the detriment of Affirmer's heirs and
successors, fully intending that such Waiver shall not be subject to
revocation, rescission, cancellation, termination, or any other legal or
equitable action to disrupt the quiet enjoyment of the Work by the public
as contemplated by Affirmer's express Statement of Purpose.

3. Public License Fallback. Should any part of the Waiver for any reason
be judged legally invalid or ineffective under applicable law, then the
Waiver shall be preserved to the maximum extent permitted taking into
account Affirmer's express Statement of Purpose. In addition, to the
extent the Waiver is so judged Affirmer hereby grants to each affected
person a royalty-free, non transferable, non sublicensable, non exclusive,
irrevocable and unconditional license to exercise Affirmer's Copyright and
Related Rights in the Work (i) in all territories worldwide, (ii) for the
maximum duration provided by applicable law or treaty (including future
time extensions), (iii) in any current or future medium and for any number
of copies, and (iv) for any purpose whatsoever, including without
limitation commercial, advertising or promotional purposes (the
"License"). The License shall be deemed effective as of the date CC0 was
applied by Affirmer to the Work. Should any part of the License for any
reason be judged legally invalid or ineffective under applicable law, such
partial invalidity or ineffectiveness shall not invalidate the remainder
of the License, and in such case Affirmer hereby affirms that he or she
will not (i) exercise any of his or her remaining Copyright and Related
Rights in the Work or (ii) assert any associated claims and causes of
action with respect to the Work, in either case contrary to Affirmer's
express Statement of Purpose.

4. Limitations and Disclaimers.

 a. No trademark or patent rights held by Affirmer are waived, abandoned,
    surrendered, licensed or otherwise affected by this document.
 b. Affirmer offers the Work as-is and makes no representations or
    warranties of any kind concerning the Work, express, implied,
    statutory or otherwise, including without limitation warranties of
    title, merchantability, fitness for a particular purpose, non
    infringement, or the absence of latent or other defects, accuracy, or
    the present or absence of errors, whether or not discoverable, all to
    the greatest extent permissible under applicable law.
 c. Affirmer disclaims responsibility for clearing rights of other persons
    that may apply to the Work or any use thereof, including without
    limitation any person's Copyright and Related Rights in the Work.
    Further, Affirmer disclaims responsibility for obtaining any necessary
    consents, permissions or other rights required for any use of the
    Work.
 d. Affirmer understands and acknowledges that Creative Commons is not a
    party to this document and has no duty or obligation with respect to
    this CC0 or use of the Work.
```

### GPL-3.0-or-later

```text
GNU GENERAL PUBLIC LICENSE
                       Version 3, 29 June 2007

 Copyright (C) 2007 Free Software Foundation, Inc. <https://fsf.org/>
 Everyone is permitted to copy and distribute verbatim copies
 of this license document, but changing it is not allowed.

                            Preamble

  The GNU General Public License is a free, copyleft license for
software and other kinds of works.

  The licenses for most software and other practical works are designed
to take away your freedom to share and change the works.  By contrast,
the GNU General Public License is intended to guarantee your freedom to
share and change all versions of a program--to make sure it remains free
software for all its users.  We, the Free Software Foundation, use the
GNU General Public License for most of our software; it applies also to
any other work released this way by its authors.  You can apply it to
your programs, too.

  When we speak of free software, we are referring to freedom, not
price.  Our General Public Licenses are designed to make sure that you
have the freedom to distribute copies of free software (and charge for
them if you wish), that you receive source code or can get it if you
want it, that you can change the software or use pieces of it in new
free programs, and that you know you can do these things.

  To protect your rights, we need to prevent others from denying you
these rights or asking you to surrender the rights.  Therefore, you have
certain responsibilities if you distribute copies of the software, or if
you modify it: responsibilities to respect the freedom of others.

  For example, if you distribute copies of such a program, whether
gratis or for a fee, you must pass on to the recipients the same
freedoms that you received.  You must make sure that they, too, receive
or can get the source code.  And you must show them these terms so they
know their rights.

  Developers that use the GNU GPL protect your rights with two steps:
(1) assert copyright on the software, and (2) offer you this License
giving you legal permission to copy, distribute and/or modify it.

  For the developers' and authors' protection, the GPL clearly explains
that there is no warranty for this free software.  For both users' and
authors' sake, the GPL requires that modified versions be marked as
changed, so that their problems will not be attributed erroneously to
authors of previous versions.

  Some devices are designed to deny users access to install or run
modified versions of the software inside them, although the manufacturer
can do so.  This is fundamentally incompatible with the aim of
protecting users' freedom to change the software.  The systematic
pattern of such abuse occurs in the area of products for individuals to
use, which is precisely where it is most unacceptable.  Therefore, we
have designed this version of the GPL to prohibit the practice for those
products.  If such problems arise substantially in other domains, we
stand ready to extend this provision to those domains in future versions
of the GPL, as needed to protect the freedom of users.

  Finally, every program is threatened constantly by software patents.
States should not allow patents to restrict development and use of
software on general-purpose computers, but in those that do, we wish to
avoid the special danger that patents applied to a free program could
make it effectively proprietary.  To prevent this, the GPL assures that
patents cannot be used to render the program non-free.

  The precise terms and conditions for copying, distribution and
modification follow.

                       TERMS AND CONDITIONS

  0. Definitions.

  "This License" refers to version 3 of the GNU General Public License.

  "Copyright" also means copyright-like laws that apply to other kinds of
works, such as semiconductor masks.

  "The Program" refers to any copyrightable work licensed under this
License.  Each licensee is addressed as "you".  "Licensees" and
"recipients" may be individuals or organizations.

  To "modify" a work means to copy from or adapt all or part of the work
in a fashion requiring copyright permission, other than the making of an
exact copy.  The resulting work is called a "modified version" of the
earlier work or a work "based on" the earlier work.

  A "covered work" means either the unmodified Program or a work based
on the Program.

  To "propagate" a work means to do anything with it that, without
permission, would make you directly or secondarily liable for
infringement under applicable copyright law, except executing it on a
computer or modifying a private copy.  Propagation includes copying,
distribution (with or without modification), making available to the
public, and in some countries other activities as well.

  To "convey" a work means any kind of propagation that enables other
parties to make or receive copies.  Mere interaction with a user through
a computer network, with no transfer of a copy, is not conveying.

  An interactive user interface displays "Appropriate Legal Notices"
to the extent that it includes a convenient and prominently visible
feature that (1) displays an appropriate copyright notice, and (2)
tells the user that there is no warranty for the work (except to the
extent that warranties are provided), that licensees may convey the
work under this License, and how to view a copy of this License.  If
the interface presents a list of user commands or options, such as a
menu, a prominent item in the list meets this criterion.

  1. Source Code.

  The "source code" for a work means the preferred form of the work
for making modifications to it.  "Object code" means any non-source
form of a work.

  A "Standard Interface" means an interface that either is an official
standard defined by a recognized standards body, or, in the case of
interfaces specified for a particular programming language, one that
is widely used among developers working in that language.

  The "System Libraries" of an executable work include anything, other
than the work as a whole, that (a) is included in the normal form of
packaging a Major Component, but which is not part of that Major
Component, and (b) serves only to enable use of the work with that
Major Component, or to implement a Standard Interface for which an
implementation is available to the public in source code form.  A
"Major Component", in this context, means a major essential component
(kernel, window system, and so on) of the specific operating system
(if any) on which the executable work runs, or a compiler used to
produce the work, or an object code interpreter used to run it.

  The "Corresponding Source" for a work in object code form means all
the source code needed to generate, install, and (for an executable
work) run the object code and to modify the work, including scripts to
control those activities.  However, it does not include the work's
System Libraries, or general-purpose tools or generally available free
programs which are used unmodified in performing those activities but
which are not part of the work.  For example, Corresponding Source
includes interface definition files associated with source files for
the work, and the source code for shared libraries and dynamically
linked subprograms that the work is specifically designed to require,
such as by intimate data communication or control flow between those
subprograms and other parts of the work.

  The Corresponding Source need not include anything that users
can regenerate automatically from other parts of the Corresponding
Source.

  The Corresponding Source for a work in source code form is that
same work.

  2. Basic Permissions.

  All rights granted under this License are granted for the term of
copyright on the Program, and are irrevocable provided the stated
conditions are met.  This License explicitly affirms your unlimited
permission to run the unmodified Program.  The output from running a
covered work is covered by this License only if the output, given its
content, constitutes a covered work.  This License acknowledges your
rights of fair use or other equivalent, as provided by copyright law.

  You may make, run and propagate covered works that you do not
convey, without conditions so long as your license otherwise remains
in force.  You may convey covered works to others for the sole purpose
of having them make modifications exclusively for you, or provide you
with facilities for running those works, provided that you comply with
the terms of this License in conveying all material for which you do
not control copyright.  Those thus making or running the covered works
for you must do so exclusively on your behalf, under your direction
and control, on terms that prohibit them from making any copies of
your copyrighted material outside their relationship with you.

  Conveying under any other circumstances is permitted solely under
the conditions stated below.  Sublicensing is not allowed; section 10
makes it unnecessary.

  3. Protecting Users' Legal Rights From Anti-Circumvention Law.

  No covered work shall be deemed part of an effective technological
measure under any applicable law fulfilling obligations under article
11 of the WIPO copyright treaty adopted on 20 December 1996, or
similar laws prohibiting or restricting circumvention of such
measures.

  When you convey a covered work, you waive any legal power to forbid
circumvention of technological measures to the extent such circumvention
is effected by exercising rights under this License with respect to
the covered work, and you disclaim any intention to limit operation or
modification of the work as a means of enforcing, against the work's
users, your or third parties' legal rights to forbid circumvention of
technological measures.

  4. Conveying Verbatim Copies.

  You may convey verbatim copies of the Program's source code as you
receive it, in any medium, provided that you conspicuously and
appropriately publish on each copy an appropriate copyright notice;
keep intact all notices stating that this License and any
non-permissive terms added in accord with section 7 apply to the code;
keep intact all notices of the absence of any warranty; and give all
recipients a copy of this License along with the Program.

  You may charge any price or no price for each copy that you convey,
and you may offer support or warranty protection for a fee.

  5. Conveying Modified Source Versions.

  You may convey a work based on the Program, or the modifications to
produce it from the Program, in the form of source code under the
terms of section 4, provided that you also meet all of these conditions:

    a) The work must carry prominent notices stating that you modified
    it, and giving a relevant date.

    b) The work must carry prominent notices stating that it is
    released under this License and any conditions added under section
    7.  This requirement modifies the requirement in section 4 to
    "keep intact all notices".

    c) You must license the entire work, as a whole, under this
    License to anyone who comes into possession of a copy.  This
    License will therefore apply, along with any applicable section 7
    additional terms, to the whole of the work, and all its parts,
    regardless of how they are packaged.  This License gives no
    permission to license the work in any other way, but it does not
    invalidate such permission if you have separately received it.

    d) If the work has interactive user interfaces, each must display
    Appropriate Legal Notices; however, if the Program has interactive
    interfaces that do not display Appropriate Legal Notices, your
    work need not make them do so.

  A compilation of a covered work with other separate and independent
works, which are not by their nature extensions of the covered work,
and which are not combined with it such as to form a larger program,
in or on a volume of a storage or distribution medium, is called an
"aggregate" if the compilation and its resulting copyright are not
used to limit the access or legal rights of the compilation's users
beyond what the individual works permit.  Inclusion of a covered work
in an aggregate does not cause this License to apply to the other
parts of the aggregate.

  6. Conveying Non-Source Forms.

  You may convey a covered work in object code form under the terms
of sections 4 and 5, provided that you also convey the
machine-readable Corresponding Source under the terms of this License,
in one of these ways:

    a) Convey the object code in, or embodied in, a physical product
    (including a physical distribution medium), accompanied by the
    Corresponding Source fixed on a durable physical medium
    customarily used for software interchange.

    b) Convey the object code in, or embodied in, a physical product
    (including a physical distribution medium), accompanied by a
    written offer, valid for at least three years and valid for as
    long as you offer spare parts or customer support for that product
    model, to give anyone who possesses the object code either (1) a
    copy of the Corresponding Source for all the software in the
    product that is covered by this License, on a durable physical
    medium customarily used for software interchange, for a price no
    more than your reasonable cost of physically performing this
    conveying of source, or (2) access to copy the
    Corresponding Source from a network server at no charge.

    c) Convey individual copies of the object code with a copy of the
    written offer to provide the Corresponding Source.  This
    alternative is allowed only occasionally and noncommercially, and
    only if you received the object code with such an offer, in accord
    with subsection 6b.

    d) Convey the object code by offering access from a designated
    place (gratis or for a charge), and offer equivalent access to the
    Corresponding Source in the same way through the same place at no
    further charge.  You need not require recipients to copy the
    Corresponding Source along with the object code.  If the place to
    copy the object code is a network server, the Corresponding Source
    may be on a different server (operated by you or a third party)
    that supports equivalent copying facilities, provided you maintain
    clear directions next to the object code saying where to find the
    Corresponding Source.  Regardless of what server hosts the
    Corresponding Source, you remain obligated to ensure that it is
    available for as long as needed to satisfy these requirements.

    e) Convey the object code using peer-to-peer transmission, provided
    you inform other peers where the object code and Corresponding
    Source of the work are being offered to the general public at no
    charge under subsection 6d.

  A separable portion of the object code, whose source code is excluded
from the Corresponding Source as a System Library, need not be
included in conveying the object code work.

  A "User Product" is either (1) a "consumer product", which means any
tangible personal property which is normally used for personal, family,
or household purposes, or (2) anything designed or sold for incorporation
into a dwelling.  In determining whether a product is a consumer product,
doubtful cases shall be resolved in favor of coverage.  For a particular
product received by a particular user, "normally used" refers to a
typical or common use of that class of product, regardless of the status
of the particular user or of the way in which the particular user
actually uses, or expects or is expected to use, the product.  A product
is a consumer product regardless of whether the product has substantial
commercial, industrial or non-consumer uses, unless such uses represent
the only significant mode of use of the product.

  "Installation Information" for a User Product means any methods,
procedures, authorization keys, or other information required to install
and execute modified versions of a covered work in that User Product from
a modified version of its Corresponding Source.  The information must
suffice to ensure that the continued functioning of the modified object
code is in no case prevented or interfered with solely because
modification has been made.

  If you convey an object code work under this section in, or with, or
specifically for use in, a User Product, and the conveying occurs as
part of a transaction in which the right of possession and use of the
User Product is transferred to the recipient in perpetuity or for a
fixed term (regardless of how the transaction is characterized), the
Corresponding Source conveyed under this section must be accompanied
by the Installation Information.  But this requirement does not apply
if neither you nor any third party retains the ability to install
modified object code on the User Product (for example, the work has
been installed in ROM).

  The requirement to provide Installation Information does not include a
requirement to continue to provide support service, warranty, or updates
for a work that has been modified or installed by the recipient, or for
the User Product in which it has been modified or installed.  Access to a
network may be denied when the modification itself materially and
adversely affects the operation of the network or violates the rules and
protocols for communication across the network.

  Corresponding Source conveyed, and Installation Information provided,
in accord with this section must be in a format that is publicly
documented (and with an implementation available to the public in
source code form), and must require no special password or key for
unpacking, reading or copying.

  7. Additional Terms.

  "Additional permissions" are terms that supplement the terms of this
License by making exceptions from one or more of its conditions.
Additional permissions that are applicable to the entire Program shall
be treated as though they were included in this License, to the extent
that they are valid under applicable law.  If additional permissions
apply only to part of the Program, that part may be used separately
under those permissions, but the entire Program remains governed by
this License without regard to the additional permissions.

  When you convey a copy of a covered work, you may at your option
remove any additional permissions from that copy, or from any part of
it.  (Additional permissions may be written to require their own
removal in certain cases when you modify the work.)  You may place
additional permissions on material, added by you to a covered work,
for which you have or can give appropriate copyright permission.

  Notwithstanding any other provision of this License, for material you
add to a covered work, you may (if authorized by the copyright holders of
that material) supplement the terms of this License with terms:

    a) Disclaiming warranty or limiting liability differently from the
    terms of sections 15 and 16 of this License; or

    b) Requiring preservation of specified reasonable legal notices or
    author attributions in that material or in the Appropriate Legal
    Notices displayed by works containing it; or

    c) Prohibiting misrepresentation of the origin of that material, or
    requiring that modified versions of such material be marked in
    reasonable ways as different from the original version; or

    d) Limiting the use for publicity purposes of names of licensors or
    authors of the material; or

    e) Declining to grant rights under trademark law for use of some
    trade names, trademarks, or service marks; or

    f) Requiring indemnification of licensors and authors of that
    material by anyone who conveys the material (or modified versions of
    it) with contractual assumptions of liability to the recipient, for
    any liability that these contractual assumptions directly impose on
    those licensors and authors.

  All other non-permissive additional terms are considered "further
restrictions" within the meaning of section 10.  If the Program as you
received it, or any part of it, contains a notice stating that it is
governed by this License along with a term that is a further
restriction, you may remove that term.  If a license document contains
a further restriction but permits relicensing or conveying under this
License, you may add to a covered work material governed by the terms
of that license document, provided that the further restriction does
not survive such relicensing or conveying.

  If you add terms to a covered work in accord with this section, you
must place, in the relevant source files, a statement of the
additional terms that apply to those files, or a notice indicating
where to find the applicable terms.

  Additional terms, permissive or non-permissive, may be stated in the
form of a separately written license, or stated as exceptions;
the above requirements apply either way.

  8. Termination.

  You may not propagate or modify a covered work except as expressly
provided under this License.  Any attempt otherwise to propagate or
modify it is void, and will automatically terminate your rights under
this License (including any patent licenses granted under the third
paragraph of section 11).

  However, if you cease all violation of this License, then your
license from a particular copyright holder is reinstated (a)
provisionally, unless and until the copyright holder explicitly and
finally terminates your license, and (b) permanently, if the copyright
holder fails to notify you of the violation by some reasonable means
prior to 60 days after the cessation.

  Moreover, your license from a particular copyright holder is
reinstated permanently if the copyright holder notifies you of the
violation by some reasonable means, this is the first time you have
received notice of violation of this License (for any work) from that
copyright holder, and you cure the violation prior to 30 days after
your receipt of the notice.

  Termination of your rights under this section does not terminate the
licenses of parties who have received copies or rights from you under
this License.  If your rights have been terminated and not permanently
reinstated, you do not qualify to receive new licenses for the same
material under section 10.

  9. Acceptance Not Required for Having Copies.

  You are not required to accept this License in order to receive or
run a copy of the Program.  Ancillary propagation of a covered work
occurring solely as a consequence of using peer-to-peer transmission
to receive a copy likewise does not require acceptance.  However,
nothing other than this License grants you permission to propagate or
modify any covered work.  These actions infringe copyright if you do
not accept this License.  Therefore, by modifying or propagating a
covered work, you indicate your acceptance of this License to do so.

  10. Automatic Licensing of Downstream Recipients.

  Each time you convey a covered work, the recipient automatically
receives a license from the original licensors, to run, modify and
propagate that work, subject to this License.  You are not responsible
for enforcing compliance by third parties with this License.

  An "entity transaction" is a transaction transferring control of an
organization, or substantially all assets of one, or subdividing an
organization, or merging organizations.  If propagation of a covered
work results from an entity transaction, each party to that
transaction who receives a copy of the work also receives whatever
licenses to the work the party's predecessor in interest had or could
give under the previous paragraph, plus a right to possession of the
Corresponding Source of the work from the predecessor in interest, if
the predecessor has it or can get it with reasonable efforts.

  You may not impose any further restrictions on the exercise of the
rights granted or affirmed under this License.  For example, you may
not impose a license fee, royalty, or other charge for exercise of
rights granted under this License, and you may not initiate litigation
(including a cross-claim or counterclaim in a lawsuit) alleging that
any patent claim is infringed by making, using, selling, offering for
sale, or importing the Program or any portion of it.

  11. Patents.

  A "contributor" is a copyright holder who authorizes use under this
License of the Program or a work on which the Program is based.  The
work thus licensed is called the contributor's "contributor version".

  A contributor's "essential patent claims" are all patent claims
owned or controlled by the contributor, whether already acquired or
hereafter acquired, that would be infringed by some manner, permitted
by this License, of making, using, or selling its contributor version,
but do not include claims that would be infringed only as a
consequence of further modification of the contributor version.  For
purposes of this definition, "control" includes the right to grant
patent sublicenses in a manner consistent with the requirements of
this License.

  Each contributor grants you a non-exclusive, worldwide, royalty-free
patent license under the contributor's essential patent claims, to
make, use, sell, offer for sale, import and otherwise run, modify and
propagate the contents of its contributor version.

  In the following three paragraphs, a "patent license" is any express
agreement or commitment, however denominated, not to enforce a patent
(such as an express permission to practice a patent or covenant not to
sue for patent infringement).  To "grant" such a patent license to a
party means to make such an agreement or commitment not to enforce a
patent against the party.

  If you convey a covered work, knowingly relying on a patent license,
and the Corresponding Source of the work is not available for anyone
to copy, free of charge and under the terms of this License, through a
publicly available network server or other readily accessible means,
then you must either (1) cause the Corresponding Source to be so
available, or (2) arrange to deprive yourself of the benefit of the
patent license for this particular work, or (3) arrange, in a manner
consistent with the requirements of this License, to extend the patent
license to downstream recipients.  "Knowingly relying" means you have
actual knowledge that, but for the patent license, your conveying the
covered work in a country, or your recipient's use of the covered work
in a country, would infringe one or more identifiable patents in that
country that you have reason to believe are valid.

  If, pursuant to or in connection with a single transaction or
arrangement, you convey, or propagate by procuring conveyance of, a
covered work, and grant a patent license to some of the parties
receiving the covered work authorizing them to use, propagate, modify
or convey a specific copy of the covered work, then the patent license
you grant is automatically extended to all recipients of the covered
work and works based on it.

  A patent license is "discriminatory" if it does not include within
the scope of its coverage, prohibits the exercise of, or is
conditioned on the non-exercise of one or more of the rights that are
specifically granted under this License.  You may not convey a covered
work if you are a party to an arrangement with a third party that is
in the business of distributing software, under which you make payment
to the third party based on the extent of your activity of conveying
the work, and under which the third party grants, to any of the
parties who would receive the covered work from you, a discriminatory
patent license (a) in connection with copies of the covered work
conveyed by you (or copies made from those copies), or (b) primarily
for and in connection with specific products or compilations that
contain the covered work, unless you entered into that arrangement,
or that patent license was granted, prior to 28 March 2007.

  Nothing in this License shall be construed as excluding or limiting
any implied license or other defenses to infringement that may
otherwise be available to you under applicable patent law.

  12. No Surrender of Others' Freedom.

  If conditions are imposed on you (whether by court order, agreement or
otherwise) that contradict the conditions of this License, they do not
excuse you from the conditions of this License.  If you cannot convey a
covered work so as to satisfy simultaneously your obligations under this
License and any other pertinent obligations, then as a consequence you may
not convey it at all.  For example, if you agree to terms that obligate you
to collect a royalty for further conveying from those to whom you convey
the Program, the only way you could satisfy both those terms and this
License would be to refrain entirely from conveying the Program.

  13. Use with the GNU Affero General Public License.

  Notwithstanding any other provision of this License, you have
permission to link or combine any covered work with a work licensed
under version 3 of the GNU Affero General Public License into a single
combined work, and to convey the resulting work.  The terms of this
License will continue to apply to the part which is the covered work,
but the special requirements of the GNU Affero General Public License,
section 13, concerning interaction through a network will apply to the
combination as such.

  14. Revised Versions of this License.

  The Free Software Foundation may publish revised and/or new versions of
the GNU General Public License from time to time.  Such new versions will
be similar in spirit to the present version, but may differ in detail to
address new problems or concerns.

  Each version is given a distinguishing version number.  If the
Program specifies that a certain numbered version of the GNU General
Public License "or any later version" applies to it, you have the
option of following the terms and conditions either of that numbered
version or of any later version published by the Free Software
Foundation.  If the Program does not specify a version number of the
GNU General Public License, you may choose any version ever published
by the Free Software Foundation.

  If the Program specifies that a proxy can decide which future
versions of the GNU General Public License can be used, that proxy's
public statement of acceptance of a version permanently authorizes you
to choose that version for the Program.

  Later license versions may give you additional or different
permissions.  However, no additional obligations are imposed on any
author or copyright holder as a result of your choosing to follow a
later version.

  15. Disclaimer of Warranty.

  THERE IS NO WARRANTY FOR THE PROGRAM, TO THE EXTENT PERMITTED BY
APPLICABLE LAW.  EXCEPT WHEN OTHERWISE STATED IN WRITING THE COPYRIGHT
HOLDERS AND/OR OTHER PARTIES PROVIDE THE PROGRAM "AS IS" WITHOUT WARRANTY
OF ANY KIND, EITHER EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO,
THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE.  THE ENTIRE RISK AS TO THE QUALITY AND PERFORMANCE OF THE PROGRAM
IS WITH YOU.  SHOULD THE PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF
ALL NECESSARY SERVICING, REPAIR OR CORRECTION.

  16. Limitation of Liability.

  IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING
WILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MODIFIES AND/OR CONVEYS
THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY
GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE
USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF
DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY YOU OR THIRD
PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER PROGRAMS),
EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF
SUCH DAMAGES.

  17. Interpretation of Sections 15 and 16.

  If the disclaimer of warranty and limitation of liability provided
above cannot be given local legal effect according to their terms,
reviewing courts shall apply local law that most closely approximates
an absolute waiver of all civil liability in connection with the
Program, unless a warranty or assumption of liability accompanies a
copy of the Program in return for a fee.

                     END OF TERMS AND CONDITIONS

            How to Apply These Terms to Your New Programs

  If you develop a new program, and you want it to be of the greatest
possible use to the public, the best way to achieve this is to make it
free software which everyone can redistribute and change under these terms.

  To do so, attach the following notices to the program.  It is safest
to attach them to the start of each source file to most effectively
state the exclusion of warranty; and each file should have at least
the "copyright" line and a pointer to where the full notice is found.

    <one line to give the program's name and a brief idea of what it does.>
    Copyright (C) <year>  <name of author>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with this program.  If not, see <https://www.gnu.org/licenses/>.

Also add information on how to contact you by electronic and paper mail.

  If the program does terminal interaction, make it output a short
notice like this when it starts in an interactive mode:

    <program>  Copyright (C) <year>  <name of author>
    This program comes with ABSOLUTELY NO WARRANTY; for details type `show w'.
    This is free software, and you are welcome to redistribute it
    under certain conditions; type `show c' for details.

The hypothetical commands `show w' and `show c' should show the appropriate
parts of the General Public License.  Of course, your program's commands
might be different; for a GUI interface, you would use an "about box".

  You should also get your employer (if you work as a programmer) or school,
if any, to sign a "copyright disclaimer" for the program, if necessary.
For more information on this, and how to apply and follow the GNU GPL, see
<https://www.gnu.org/licenses/>.

  The GNU General Public License does not permit incorporating your program
into proprietary programs.  If your program is a subroutine library, you
may consider it more useful to permit linking proprietary applications with
the library.  If this is what you want to do, use the GNU Lesser General
Public License instead of this License.  But first, please read
<https://www.gnu.org/licenses/why-not-lgpl.html>.
```

### ISC

```text
ISC License

Copyright <year> <owner>

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

### LLVM-exception

```text
---- LLVM Exceptions to the Apache 2.0 License ----

   As an exception, if, as a result of your compiling your source code, portions
   of this Software are embedded into an Object form of such source code, you
   may redistribute such embedded portions in such Object form without complying
   with the conditions of Sections 4(a), 4(b) and 4(d) of the License.

   In addition, if you combine or link compiled forms of this Software with
   software that is licensed under the GPLv2 ("Combined Software") and if a
   court of competent jurisdiction determines that the patent provision (Section
   3), the indemnity provision (Section 9) or other Section of the License
   conflicts with the conditions of the GPLv2, you may retroactively and
   prospectively choose to deem waived or otherwise exclude such Section(s) of
   the License, but only in their entirety and only with respect to the Combined
   Software.
```

### MIT

```text
MIT License

Copyright (c) <year> <copyright holders>

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### MIT-0

```text
MIT No Attribution

Copyright <YEAR> <COPYRIGHT HOLDER>

Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files (the "Software"), to deal in the Software
without restriction, including without limitation the rights to use, copy, modify,
merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### MPL-2.0

```text
Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

1.1. "Contributor"
    means each individual or legal entity that creates, contributes to
    the creation of, or owns Covered Software.

1.2. "Contributor Version"
    means the combination of the Contributions of others (if any) used
    by a Contributor and that particular Contributor's Contribution.

1.3. "Contribution"
    means Covered Software of a particular Contributor.

1.4. "Covered Software"
    means Source Code Form to which the initial Contributor has attached
    the notice in Exhibit A, the Executable Form of such Source Code
    Form, and Modifications of such Source Code Form, in each case
    including portions thereof.

1.5. "Incompatible With Secondary Licenses"
    means

    (a) that the initial Contributor has attached the notice described
        in Exhibit B to the Covered Software; or

    (b) that the Covered Software was made available under the terms of
        version 1.1 or earlier of the License, but not also under the
        terms of a Secondary License.

1.6. "Executable Form"
    means any form of the work other than Source Code Form.

1.7. "Larger Work"
    means a work that combines Covered Software with other material, in
    a separate file or files, that is not Covered Software.

1.8. "License"
    means this document.

1.9. "Licensable"
    means having the right to grant, to the maximum extent possible,
    whether at the time of the initial grant or subsequently, any and
    all of the rights conveyed by this License.

1.10. "Modifications"
    means any of the following:

    (a) any file in Source Code Form that results from an addition to,
        deletion from, or modification of the contents of Covered
        Software; or

    (b) any new file in Source Code Form that contains any Covered
        Software.

1.11. "Patent Claims" of a Contributor
    means any patent claim(s), including without limitation, method,
    process, and apparatus claims, in any patent Licensable by such
    Contributor that would be infringed, but for the grant of the
    License, by the making, using, selling, offering for sale, having
    made, import, or transfer of either its Contributions or its
    Contributor Version.

1.12. "Secondary License"
    means either the GNU General Public License, Version 2.0, the GNU
    Lesser General Public License, Version 2.1, the GNU Affero General
    Public License, Version 3.0, or any later versions of those
    licenses.

1.13. "Source Code Form"
    means the form of the work preferred for making modifications.

1.14. "You" (or "Your")
    means an individual or a legal entity exercising rights under this
    License. For legal entities, "You" includes any entity that
    controls, is controlled by, or is under common control with You. For
    purposes of this definition, "control" means (a) the power, direct
    or indirect, to cause the direction or management of such entity,
    whether by contract or otherwise, or (b) ownership of more than
    fifty percent (50%) of the outstanding shares or beneficial
    ownership of such entity.

2. License Grants and Conditions
--------------------------------

2.1. Grants

Each Contributor hereby grants You a world-wide, royalty-free,
non-exclusive license:

(a) under intellectual property rights (other than patent or trademark)
    Licensable by such Contributor to use, reproduce, make available,
    modify, display, perform, distribute, and otherwise exploit its
    Contributions, either on an unmodified basis, with Modifications, or
    as part of a Larger Work; and

(b) under Patent Claims of such Contributor to make, use, sell, offer
    for sale, have made, import, and otherwise transfer either its
    Contributions or its Contributor Version.

2.2. Effective Date

The licenses granted in Section 2.1 with respect to any Contribution
become effective for each Contribution on the date the Contributor first
distributes such Contribution.

2.3. Limitations on Grant Scope

The licenses granted in this Section 2 are the only rights granted under
this License. No additional rights or licenses will be implied from the
distribution or licensing of Covered Software under this License.
Notwithstanding Section 2.1(b) above, no patent license is granted by a
Contributor:

(a) for any code that a Contributor has removed from Covered Software;
    or

(b) for infringements caused by: (i) Your and any other third party's
    modifications of Covered Software, or (ii) the combination of its
    Contributions with other software (except as part of its Contributor
    Version); or

(c) under Patent Claims infringed by Covered Software in the absence of
    its Contributions.

This License does not grant any rights in the trademarks, service marks,
or logos of any Contributor (except as may be necessary to comply with
the notice requirements in Section 3.4).

2.4. Subsequent Licenses

No Contributor makes additional grants as a result of Your choice to
distribute the Covered Software under a subsequent version of this
License (see Section 10.2) or under the terms of a Secondary License (if
permitted under the terms of Section 3.3).

2.5. Representation

Each Contributor represents that the Contributor believes its
Contributions are its original creation(s) or it has sufficient rights
to grant the rights to its Contributions conveyed by this License.

2.6. Fair Use

This License is not intended to limit any rights You have under
applicable copyright doctrines of fair use, fair dealing, or other
equivalents.

2.7. Conditions

Sections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted
in Section 2.1.

3. Responsibilities
-------------------

3.1. Distribution of Source Form

All distribution of Covered Software in Source Code Form, including any
Modifications that You create or to which You contribute, must be under
the terms of this License. You must inform recipients that the Source
Code Form of the Covered Software is governed by the terms of this
License, and how they can obtain a copy of this License. You may not
attempt to alter or restrict the recipients' rights in the Source Code
Form.

3.2. Distribution of Executable Form

If You distribute Covered Software in Executable Form then:

(a) such Covered Software must also be made available in Source Code
    Form, as described in Section 3.1, and You must inform recipients of
    the Executable Form how they can obtain a copy of such Source Code
    Form by reasonable means in a timely manner, at a charge no more
    than the cost of distribution to the recipient; and

(b) You may distribute such Executable Form under the terms of this
    License, or sublicense it under different terms, provided that the
    license for the Executable Form does not attempt to limit or alter
    the recipients' rights in the Source Code Form under this License.

3.3. Distribution of a Larger Work

You may create and distribute a Larger Work under terms of Your choice,
provided that You also comply with the requirements of this License for
the Covered Software. If the Larger Work is a combination of Covered
Software with a work governed by one or more Secondary Licenses, and the
Covered Software is not Incompatible With Secondary Licenses, this
License permits You to additionally distribute such Covered Software
under the terms of such Secondary License(s), so that the recipient of
the Larger Work may, at their option, further distribute the Covered
Software under the terms of either this License or such Secondary
License(s).

3.4. Notices

You may not remove or alter the substance of any license notices
(including copyright notices, patent notices, disclaimers of warranty,
or limitations of liability) contained within the Source Code Form of
the Covered Software, except that You may alter any license notices to
the extent required to remedy known factual inaccuracies.

3.5. Application of Additional Terms

You may choose to offer, and to charge a fee for, warranty, support,
indemnity or liability obligations to one or more recipients of Covered
Software. However, You may do so only on Your own behalf, and not on
behalf of any Contributor. You must make it absolutely clear that any
such warranty, support, indemnity, or liability obligation is offered by
You alone, and You hereby agree to indemnify every Contributor for any
liability incurred by such Contributor as a result of warranty, support,
indemnity or liability terms You offer. You may include additional
disclaimers of warranty and limitations of liability specific to any
jurisdiction.

4. Inability to Comply Due to Statute or Regulation
---------------------------------------------------

If it is impossible for You to comply with any of the terms of this
License with respect to some or all of the Covered Software due to
statute, judicial order, or regulation then You must: (a) comply with
the terms of this License to the maximum extent possible; and (b)
describe the limitations and the code they affect. Such description must
be placed in a text file included with all distributions of the Covered
Software under this License. Except to the extent prohibited by statute
or regulation, such description must be sufficiently detailed for a
recipient of ordinary skill to be able to understand it.

5. Termination
--------------

5.1. The rights granted under this License will terminate automatically
if You fail to comply with any of its terms. However, if You become
compliant, then the rights granted under this License from a particular
Contributor are reinstated (a) provisionally, unless and until such
Contributor explicitly and finally terminates Your grants, and (b) on an
ongoing basis, if such Contributor fails to notify You of the
non-compliance by some reasonable means prior to 60 days after You have
come back into compliance. Moreover, Your grants from a particular
Contributor are reinstated on an ongoing basis if such Contributor
notifies You of the non-compliance by some reasonable means, this is the
first time You have received notice of non-compliance with this License
from such Contributor, and You become compliant prior to 30 days after
Your receipt of the notice.

5.2. If You initiate litigation against any entity by asserting a patent
infringement claim (excluding declaratory judgment actions,
counter-claims, and cross-claims) alleging that a Contributor Version
directly or indirectly infringes any patent, then the rights granted to
You by any and all Contributors for the Covered Software under Section
2.1 of this License shall terminate.

5.3. In the event of termination under Sections 5.1 or 5.2 above, all
end user license agreements (excluding distributors and resellers) which
have been validly granted by You or Your distributors under this License
prior to termination shall survive termination.

************************************************************************
*                                                                      *
*  6. Disclaimer of Warranty                                           *
*  -------------------------                                           *
*                                                                      *
*  Covered Software is provided under this License on an "as is"       *
*  basis, without warranty of any kind, either expressed, implied, or  *
*  statutory, including, without limitation, warranties that the       *
*  Covered Software is free of defects, merchantable, fit for a        *
*  particular purpose or non-infringing. The entire risk as to the     *
*  quality and performance of the Covered Software is with You.        *
*  Should any Covered Software prove defective in any respect, You     *
*  (not any Contributor) assume the cost of any necessary servicing,   *
*  repair, or correction. This disclaimer of warranty constitutes an   *
*  essential part of this License. No use of any Covered Software is   *
*  authorized under this License except under this disclaimer.         *
*                                                                      *
************************************************************************

************************************************************************
*                                                                      *
*  7. Limitation of Liability                                          *
*  --------------------------                                          *
*                                                                      *
*  Under no circumstances and under no legal theory, whether tort      *
*  (including negligence), contract, or otherwise, shall any           *
*  Contributor, or anyone who distributes Covered Software as          *
*  permitted above, be liable to You for any direct, indirect,         *
*  special, incidental, or consequential damages of any character      *
*  including, without limitation, damages for lost profits, loss of    *
*  goodwill, work stoppage, computer failure or malfunction, or any    *
*  and all other commercial damages or losses, even if such party      *
*  shall have been informed of the possibility of such damages. This   *
*  limitation of liability shall not apply to liability for death or   *
*  personal injury resulting from such party's negligence to the       *
*  extent applicable law prohibits such limitation. Some               *
*  jurisdictions do not allow the exclusion or limitation of           *
*  incidental or consequential damages, so this exclusion and          *
*  limitation may not apply to You.                                    *
*                                                                      *
************************************************************************

8. Litigation
-------------

Any litigation relating to this License may be brought only in the
courts of a jurisdiction where the defendant maintains its principal
place of business and such litigation shall be governed by laws of that
jurisdiction, without reference to its conflict-of-law provisions.
Nothing in this Section shall prevent a party's ability to bring
cross-claims or counter-claims.

9. Miscellaneous
----------------

This License represents the complete agreement concerning the subject
matter hereof. If any provision of this License is held to be
unenforceable, such provision shall be reformed only to the extent
necessary to make it enforceable. Any law or regulation which provides
that the language of a contract shall be construed against the drafter
shall not be used to construe this License against a Contributor.

10. Versions of the License
---------------------------

10.1. New Versions

Mozilla Foundation is the license steward. Except as provided in Section
10.3, no one other than the license steward has the right to modify or
publish new versions of this License. Each version will be given a
distinguishing version number.

10.2. Effect of New Versions

You may distribute the Covered Software under the terms of the version
of the License under which You originally received the Covered Software,
or under the terms of any subsequent version published by the license
steward.

10.3. Modified Versions

If you create software not governed by this License, and you want to
create a new license for such software, you may create and use a
modified version of this License if you rename the license and remove
any references to the name of the license steward (except to note that
such modified license differs from this License).

10.4. Distributing Source Code Form that is Incompatible With Secondary
Licenses

If You choose to distribute Source Code Form that is Incompatible With
Secondary Licenses under the terms of this version of the License, the
notice described in Exhibit B of this License must be attached.

Exhibit A - Source Code Form License Notice
-------------------------------------------

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at https://mozilla.org/MPL/2.0/.

If it is not possible or desirable to put the notice in a particular
file, then You may include the notice in a location (such as a LICENSE
file in a relevant directory) where a recipient would be likely to look
for such a notice.

You may add additional accurate notices of copyright ownership.

Exhibit B - "Incompatible With Secondary Licenses" Notice
---------------------------------------------------------

  This Source Code Form is "Incompatible With Secondary Licenses", as
  defined by the Mozilla Public License, v. 2.0.
```

### OFL-1.1

```text
SIL OPEN FONT LICENSE

Version 1.1 - 26 February 2007

PREAMBLE

The goals of the Open Font License (OFL) are to stimulate worldwide development of collaborative font projects, to support the font creation efforts of academic and linguistic communities, and to provide a free and open framework in which fonts may be shared and improved in partnership with others.

The OFL allows the licensed fonts to be used, studied, modified and redistributed freely as long as they are not sold by themselves. The fonts, including any derivative works, can be bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works. The fonts and derivatives, however, cannot be released under any other type of license. The requirement for fonts to remain under this license does not apply to any document created using the fonts or their derivatives.

DEFINITIONS

"Font Software" refers to the set of files released by the Copyright Holder(s) under this license and clearly marked as such. This may include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the copyright statement(s).

"Original Version" refers to the collection of Font Software components as distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting, or substituting — in part or in whole — any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment.

"Author" refers to any designer, engineer, programmer, technical writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS

Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software shall not be used to promote, endorse or advertise any Modified Version, except to acknowledge the contribution(s) of the Copyright Holder(s) and the Author(s) or with their explicit written permission.

5) The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license, and must not be distributed under any other license. The requirement for fonts to remain under this license does not apply to any document created using the Font Software.

TERMINATION

This license becomes null and void if any of the above conditions are not met.

DISCLAIMER

THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE.
```

### Unicode-3.0

```text
UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 1991-2023 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.
```

### Unlicense

```text
This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or distribute this software, either in source code form or as a compiled binary, for any purpose, commercial or non-commercial, and by any means.

In jurisdictions that recognize copyright laws, the author or authors of this software dedicate any and all copyright interest in the software to the public domain. We make this dedication for the benefit of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of relinquishment in perpetuity of all present and future rights to this software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org/>
```

### Zlib

```text
zlib License

This software is provided 'as-is', without any express or implied warranty.  In no event will the authors be held liable for any damages arising from the use of this software.

Permission is granted to anyone to use this software for any purpose, including commercial applications, and to alter it and redistribute it freely, subject to the following restrictions:

     1. The origin of this software must not be misrepresented; you must not claim that you wrote the original software. If you use this software in a product, an acknowledgment in the product documentation would be appreciated but is not required.

     2. Altered source versions must be plainly marked as such, and must not be misrepresented as being the original software.

     3. This notice may not be removed or altered from any source distribution.
```

## Marklet's own licence

Marklet is free software: you can redistribute it and/or modify it under the terms of the [GNU General Public License](https://www.gnu.org/licenses/gpl-3.0.html) as published by the Free Software Foundation, either version 3 of the Licence, or (at your option) any later version.

The full text is in [`LICENSE`](LICENSE); [`COPYING`](COPYING) is the same licence under the name the GPL uses for it. Until a release is actually published, the source lives in the private repository and the licence has not yet been granted to anyone. Every third-party component listed above keeps its own licence terms: the GPL covers Marklet's own code and does not override the MIT, Apache-2.0, MPL-2.0, OFL or other terms of the components it is built from.
