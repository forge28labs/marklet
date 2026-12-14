// Generates THIRD_PARTY_NOTICES.md: every third-party component that ends up in
// the shipped Windows build (the app executable and the setup file), with its
// licence, copyright notice and required licence text.
//
//   bun run licenses            (or: node scripts/generate-third-party-notices.mjs)
//   bun run licenses:check      (are the committed notices current, and are all
//                                licences accounted for?)
//
// Sources of truth:
//   - Rust crates: `cargo metadata` for src-tauri/Cargo.toml, walked over the
//     normal (non build, non dev, non proc-macro) dependencies for
//     x86_64-pc-windows-msvc.
//   - npm packages: package.json dependencies, walked over their dependencies.
//   - Bach Installer, the installer runtime embedded in the setup file: its
//     `bach-setup` crate is walked the same way. The clone and its metadata are
//     cached under node_modules, so this is not checked in.
//
// Every licence a dependency declares must be accounted for in
// scripts/third-party-licence-policy.json. A licence that appears there for the
// first time stops the run and names the components that brought it in, so a
// new or unexpected licence is a deliberate decision rather than something that
// slips into a release.
//
// Licence texts live in scripts/third-party-licenses (canonical SPDX texts) so
// the report can be regenerated offline.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const output = join(root, "THIRD_PARTY_NOTICES.md");
const textDir = join(root, "scripts", "third-party-licenses");
const policyFile = join(root, "scripts", "third-party-licence-policy.json");
const cacheDir = join(root, "node_modules", ".cache", "third-party-notices");
const platform = "x86_64-pc-windows-msvc";
const bachVersion = "0.11.5";
const argv = process.argv.slice(2);
const check = argv.includes("--check");
const positional = argv.filter((argument) => !argument.startsWith("--"));

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 1024,
    ...options,
  });
  if (result.error && result.error.code === "ENOENT") return null;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed:\n${result.stderr || result.error || ""}`);
  }
  return result.stdout;
};

/** An executable on PATH (with the Windows extension), or the first of the given alternatives that exists. */
function findProgram(name, extra = []) {
  const suffixes = process.platform === "win32" ? ["", ".exe", ".cmd"] : [""];
  const directories = (process.env.PATH ?? "")
    .split(process.platform === "win32" ? ";" : ":")
    .filter(Boolean);
  for (const directory of directories) {
    for (const suffix of suffixes) {
      const candidate = join(directory, name + suffix);
      if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    }
  }
  for (const candidate of extra) if (candidate && existsSync(candidate)) return candidate;
  throw new Error(`Could not find ${name}. Install it or add it to PATH.`);
}

const cargo =
  process.env.CARGO ??
  findProgram("cargo", [
    join(process.env.USERPROFILE ?? process.env.HOME ?? "", ".cargo", "bin", "cargo.exe"),
  ]);

function cargoMetadata(manifestPath, offline) {
  const args = [
    "metadata",
    "--format-version",
    "1",
    "--filter-platform",
    platform,
    "--manifest-path",
    manifestPath,
  ];
  if (offline) args.splice(1, 0, "--offline");
  const stdout = run(cargo, args);
  return JSON.parse(stdout);
}

/** Walks the runtime dependency graph of a cargo metadata dump. */
function rustClosure(metadata, roots) {
  const packages = new Map(metadata.packages.map((pkg) => [pkg.id, pkg]));
  const nodes = new Map(metadata.resolve.nodes.map((node) => [node.id, node]));
  const stack = roots.map(([name, version]) => {
    const root = metadata.packages.find(
      (pkg) => pkg.name === name && (version ? pkg.version === version : pkg.source === null),
    );
    if (!root)
      throw new Error(`Could not find the root crate ${name}${version ? ` ${version}` : ""}.`);
    return root.id;
  });
  // Breadth-first, so the first parent that reaches a crate is its closest
  // dependency: that is the one a surprising licence is traced back to.
  const seen = new Map();
  const visited = new Set();
  while (stack.length) {
    const id = stack.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    // A root's parent is itself, so its line does not claim to be "via" anything.
    if (!seen.has(id)) seen.set(id, packages.get(id)?.name ?? "");
    for (const dep of nodes.get(id)?.deps ?? []) {
      // Build and dev dependencies are not linked into the shipped program,
      // and proc-macro crates only run at compile time. `deps` is already
      // filtered for the target platform, so platform-only crates are absent.
      if (dep.dep_kinds.every((kind) => kind.kind !== null)) continue;
      const pkg = packages.get(dep.pkg);
      if (!pkg) continue;
      // Cheap typing crates (`windows-*`, `windows-targets`) carry no build
      // script and no proc-macro output, so what they list is not shipped.
      if (pkg.targets.some((target) => target.kind.includes("proc-macro"))) continue;
      if (!seen.has(dep.pkg)) seen.set(dep.pkg, packages.get(id)?.name ?? "");
      stack.push(dep.pkg);
    }
  }
  return [...seen.entries()].map(([id, via]) => ({ pkg: packages.get(id), via }));
}

function licenceFiles(dir) {
  try {
    return readdirSync(dir)
      .filter((name) => /^(licen[cs]e|copying|notice|unlicense)/i.test(name))
      .filter((name) => statSync(join(dir, name)).isFile());
  } catch {
    return [];
  }
}

const readText = (path) => {
  try {
    return statSync(path).size < 512 * 1024 ? readFileSync(path, "utf8") : "";
  } catch {
    return "";
  }
};

/** Copyright lines from a licence or notice file, with the boilerplate left out. */
const copy = /^(?:copyright(?:\s*\(c\))?\s*(?:Â©\s*)?|Â©\s*|\(c\)\s*)/i;
// A real notice starts with a year, a name, or a company; licence text starts with prose.
const holder = /^(Â©\s*)?(\d{4}|[A-Z][\w.&'â€™-]*(,| [A-Z]))/;
const prose =
  /\b(notice|work|owner|licen[cs]e|warranty|liability|holders|holder|permission|software|statement|claim|copyright|restriction|author)\b/i;
function copyrightLines(text) {
  const notices = [];
  for (const raw of text.replace(/\r?\n/g, "\n").split(/\n|(?<=rights\.)\s+/)) {
    // Webfonts list one notice per file: "Copyright 2017 IBM Corp. All rights reserved. Foo.ttf: â€¦".
    const line = raw
      .replace(/\s+/g, " ")
      .replace(/^.*?(?=copyright|Â©|\(c\))/i, "")
      .split(/ \S+\.(?:ttf|otf|woff2?):/i)[0]
      .trim();
    if (!line || line.length > 160 || !/^(copyright\b|Â©|\(c\))/i.test(line)) continue;
    const notice = line
      .replace(copy, "")
      .replace(/[.,;]+$/, "")
      .replace(/^by /i, "")
      .trim();
    if (notice.length < 3 || notice.length > 100) continue;
    if (/\{\s*(yyyy|name)|\[yyyy\]|\[name|\bholder\(s\)\b/i.test(notice)) continue;
    if (!holder.test(notice) && !/^\d{4}/.test(notice)) continue;
    if (prose.test(notice) && !/^(19|20)\d{2}/.test(notice)) continue;
    notices.push(notice);
  }
  return [...new Set(notices)].slice(0, 4).map((notice) => `Â© ${notice}`);
}

function copyrightFor(dir, authors) {
  const found = [];
  for (const name of licenceFiles(dir)) found.push(...copyrightLines(readText(join(dir, name))));
  for (const name of ["README.md", "Cargo.toml", "package.json"]) {
    if (!existsSync(join(dir, name))) continue;
    const text = readText(join(dir, name));
    if (!/copyright/i.test(text)) continue;
    found.push(...copyrightLines(text));
  }
  const unique = [...new Set(found)];
  if (!unique.length) {
    // Typical for crates published by a project: "the Servo Project Developers".
    const project = typeof authors?.[0] === "string" && /Project Developers$/i.test(authors[0]);
    return project ? `Â© ${authors[0]}` : "";
  }
  // A bare name (a declared author, not a shipped notice) is prefixed with its own Â©.
  return unique.map((line) => (line.startsWith("Â©") ? line : `Â© ${line}`)).join("; ");
}

// Licence identifiers the report has a text for. Anything else the parser reads
// as an identifier (GPL-3.0-or-later, LGPL-2.1-only, â€¦) is kept as written
// rather than dropped, so a new licence shows up instead of vanishing.
const spdx = [
  "MIT",
  "MIT-0",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "MPL-2.0",
  "Unicode-3.0",
  "Unlicense",
  "Zlib",
  "CC0-1.0",
  "OFL-1.1",
  "0BSD",
  "BSL-1.0",
  "LLVM-exception",
  "GPL-3.0-or-later",
  "AGPL-3.0-or-later",
  "LGPL-3.0-or-later",
];

// The licence expression a component is used under, among the ones it offers.
const preference = [
  "MIT",
  "Apache-2.0",
  "MPL-2.0",
  "BSD-3-Clause",
  "BSD-2-Clause",
  "ISC",
  "Unicode-3.0",
  "OFL-1.1",
];
/** Licence identifiers inside a SPDX expression, without the operators. */
const operators = ["AND", "OR", "WITH"];
const ids = (expression) =>
  (expression.match(/[A-Za-z0-9.+-]+/g) ?? []).filter(
    (token) => !operators.includes(token.toUpperCase()),
  );
const chosen = (expression) => {
  const found = ids(expression);
  return preference.find((id) => found.includes(id)) ?? found[0] ?? "";
};

// Licence texts: line endings normalised and trailing spaces dropped, as Prettier does.
const licenceText = (id) =>
  readFileSync(join(textDir, `${id}.txt`), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();

/** A repository as a link, normalised (git+https:, .git, bare host roots). */
const repositoryUrl = (value) => {
  if (!value) return "";
  let url = String(value.url ?? value).trim();
  url = url
    .replace(/^git\+/, "")
    .replace(/^git:\/\//, "https://")
    .replace(/\.git\/?$/, "");
  url = url
    .replace(/^git@github\.com:/, "https://github.com/")
    .replace(/^ssh:\/\/git@/, "https://");
  // A bare host (no project path) is not a repository page.
  if (!url || /^https?:\/\/(www\.)?[^/]+\/?$/.test(url)) return "";
  return url;
};

const collectRust = (packages, runtime) => {
  const entries = [];
  for (const { pkg, via } of packages) {
    const dir = join(pkg.manifest_path, "..");
    entries.push({
      name: pkg.name,
      version: pkg.version,
      runtime,
      via,
      expression: pkg.license ?? (pkg.license_file ? "see file" : ""),
      copyright: copyrightFor(dir, pkg.authors),
      repository: repositoryUrl(pkg.repository ?? pkg.homepage),
      files: licenceFiles(dir),
      dir,
    });
  }
  return entries;
};

// --- Rust: the application ---------------------------------------------------

const appMetadata = cargoMetadata(join(root, "src-tauri", "Cargo.toml"), true);
const appPackage = appMetadata.packages.find((pkg) => pkg.source === null);
const entries = collectRust(rustClosure(appMetadata, [[appPackage.name]]), "app");
const appCrates = entries.length;

// --- Rust: the Bach Installer runtime embedded in the setup file --------------

async function bachMetadata() {
  const cached = join(cacheDir, `bach-${bachVersion}-${platform}.json`);
  if (existsSync(cached)) return JSON.parse(readFileSync(cached, "utf8"));
  const source = join(cacheDir, `bach-${bachVersion}`);
  if (!existsSync(join(source, "Cargo.toml"))) {
    mkdirSync(cacheDir, { recursive: true });
    run("git", [
      "clone",
      "--depth",
      "1",
      "--branch",
      `v${bachVersion}`,
      "https://github.com/usebach/bach-installer.git",
      source,
    ]);
  }
  const metadata = cargoMetadata(join(source, "crates", "setup", "Cargo.toml"), false);
  writeFileSync(cached, JSON.stringify(metadata));
  return metadata;
}

const bach = await bachMetadata();
const seen = new Set(entries.map((entry) => `${entry.name}@${entry.version}`));
const bachEntries = [];
for (const entry of collectRust(rustClosure(bach, [["bach-setup"]]), "installer")) {
  const key = `${entry.name}@${entry.version}`;
  if (seen.has(key)) continue;
  seen.add(key);
  bachEntries.push(entry);
}
const bachCrates = bachEntries.length;
entries.push(...bachEntries);

// --- npm ---------------------------------------------------------------------

const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const npm = [];
// Each queue item carries the package that depends on it, so a new licence can
// be traced back to the dependency that pulled it in.
const queue = Object.keys(manifest.dependencies ?? {}).map((name) => ({ name, via: name }));
while (queue.length) {
  const { name, via } = queue.shift();
  if (npm.some((pkg) => pkg.name === name)) continue;
  const dir = join(root, "node_modules", ...name.split("/"));
  if (!existsSync(join(dir, "package.json")))
    throw new Error(`Missing npm dependency ${name}. Run \`bun install\`.`);
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  npm.push({
    name,
    version: pkg.version,
    via,
    expression: typeof pkg.license === "string" ? pkg.license : (pkg.license?.type ?? ""),
    copyright: copyrightFor(
      dir,
      typeof pkg.author === "string" ? [pkg.author] : (pkg.authors ?? []),
    ),
    repository: repositoryUrl(pkg.repository ?? pkg.homepage),
    files: licenceFiles(dir),
    dir,
  });
  queue.push(...Object.keys(pkg.dependencies ?? {}).map((child) => ({ name: child, via: name })));
}
npm.sort((a, b) => a.name.localeCompare(b.name));

// --- licences used ----------------------------------------------------------

const all = [...entries, ...npm];
const used = new Map();
for (const entry of all) {
  for (const id of ids(entry.expression)) used.set(id, (used.get(id) ?? 0) + 1);
}
const usedIds = [...used.keys()].sort();

// --- the licence policy -----------------------------------------------------
//
// Every expression a dependency declares has to be a decision recorded in
// scripts/third-party-licence-policy.json. This is the guard against a new
// dependency arriving with a licence nobody looked at: the run stops, says
// which components brought it in and what would have to be done about it.

const policyPath = relative(root, policyFile).split(sep).join("/");
if (!existsSync(policyFile)) {
  throw new Error(`Missing ${policyPath}. It records which licences are allowed.`);
}
const policy = JSON.parse(readFileSync(policyFile, "utf8"));
const decisions = new Map(policy.expressions.map((rule) => [rule.expression, rule]));

/** "`a` 1.0 (application, via b), `c` 2.0 (frontend), and 3 more". */
const describe = (list, limit = 4) => {
  const named = list.slice(0, limit).map(({ entry, via }) => {
    const where =
      entry.runtime === "installer"
        ? "installer"
        : entry.runtime === "app"
          ? "application"
          : "frontend";
    const because = via && via !== entry.name ? `, via ${via}` : "";
    return `\`${entry.name}\` ${entry.version} (${where}${because})`;
  });
  const rest = list.length - named.length;
  return named.join(", ") + (rest > 0 ? `, and ${rest} more` : "");
};

const unmet = [];
for (const entry of all) {
  const expression = entry.expression || "(none declared)";
  const rule = decisions.get(expression);
  if (!rule) {
    if (!unmet.some((item) => item.expression === expression)) {
      unmet.push({ expression, list: [] });
    }
    unmet.find((item) => item.expression === expression).list.push({ entry, via: entry.via });
  } else if (rule.rejected) {
    unmet.push({ expression, list: [{ entry, via: entry.via }], rule });
  }
}

const unknownTexts = usedIds.filter((id) => !existsSync(join(textDir, `${id}.txt`)));

if (unmet.length || unknownTexts.length) {
  const lines = ["THIRD_PARTY_NOTICES.md was not written: licences need a decision.", ""];
  for (const { expression, list, rule } of unmet) {
    const source = list[0]?.via ? ` it came in through \`${list[0].via}\`` : "";
    lines.push(
      rule
        ? `  ${expression} is listed as rejected in ${policyPath}${source}.`
        : `  ${expression} is not in ${policyPath}${source}.`,
      `    Used by: ${describe(list)}.`,
    );
    if (rule?.risk) lines.push(`    Risk: ${rule.risk}. ${rule.reason}`);
    lines.push("");
  }
  for (const id of unknownTexts) {
    lines.push(
      `  No licence text for ${id}: add scripts/third-party-licenses/${id}.txt (a verbatim copy from https://spdx.org/licenses/).`,
      "",
    );
  }
  lines.push(
    "Add the expression to the policy with a decision once you are happy to ship it, for example:",
    "",
    `  { "expression": "${unmet[0]?.expression ?? unknownTexts[0]}", "risk": "notice", "reason": "Keep the notice and licence text." }`,
  );
  console.error(lines.join("\n"));
  process.exit(1);
}

// A decision that no longer matches anything is probably stale: the dependency
// left, or its licence changed. Entries marked "standing" are policy for future
// dependencies, so they are not worth mentioning.
const unused = policy.expressions
  .filter((rule) => !rule.standing)
  .filter((rule) => !all.some((entry) => entry.expression === rule.expression))
  .map((rule) => rule.expression);
if (unused.length) {
  console.warn(
    `Note: ${policyPath} still lists ${unused.join(", ")}, which no dependency declares any more. Remove the entries, or keep one on purpose with "standing": true.`,
  );
}

// --- report -----------------------------------------------------------------

const count = (list, key) => {
  const tally = new Map();
  for (const item of list) tally.set(key(item), (tally.get(key(item)) ?? 0) + 1);
  return [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/** "MIT Ã—174, Unicode-3.0 Ã—15, â€¦" for the licence each component is used under. */
const tally = (list) =>
  count(list, (entry) => chosen(entry.expression) || "unstated")
    .map(([id, n]) => `${id} Ã—${n}`)
    .join(", ");

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** GitHub's heading anchor for a licence name ("MIT", "Apache-2.0", "OFL-1.1"). */
const anchor = (id) => id.toLowerCase();
const appVersion = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const rust = [...entries].sort(
  (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
);
const installerCrates = rust.filter((entry) => entry.runtime === "installer").length;

const section = (title, body) => `## ${title}\n\n${body}\n`;

const summary = [
  `| Component | Version | Licence |`,
  `| --- | --- | --- |`,
  `| Marklet (this application) | ${appVersion} | GPL-3.0-or-later see [Marklet's own licence](#marklets-own-licence) |`,
  `| ${plural(appCrates, "Rust crate")} (application, \`marklet.exe\`) | | ${tally(rust.filter((e) => e.runtime === "app"))} |`,
  `| Bach Installer setup runtime | ${bachVersion} | MIT (plus ${plural(installerCrates, "dependency crate")}) |`,
  `| ${plural(npm.length, "npm package")} (frontend bundle) | | ${tally(npm)} |`,
  `| IBM Plex Sans & IBM Plex Mono | via \`@fontsource\` | SIL OFL 1.1 |`,
  `| Microsoft Edge WebView2 | user's own runtime | Microsoft terms not redistributed |`,
  `| Rust standard library | ${run(cargo, ["--version"]).trim().replace("cargo ", "")} | MIT OR Apache-2.0 |`,
].join("\n");

const obligations = [
  "**Attribution.** The MIT, BSD, ISC, Zlib, Unicode and OFL licences require the copyright notice and licence text to travel with every copy of the software. Keep this file in the repository, ship it with every release, and make it reachable from the installed app (an **About** window or a Start menu entry). The per-component copyright lines in section 3 and the licence texts in section 4 are the notices themselves.",
  "**Apache-2.0 NOTICE.** Apache-2.0 requires the contents of any `NOTICE` file a component ships to be reproduced. Section 3 lists each component's copyright lines and, at the end, any separate `NOTICE` files found in the dependency tree.",
  "**GPL-3.0-or-later.** Marklet itself is licensed under the GNU General Public License, version 3 or later ([\`LICENSE\`](LICENSE)). Every release ships, in the same place as the download, a copy of this file and the source code of exactly that release (or a written offer to provide it), so recipients get both the licence and the Corresponding Source the GPL asks for.",
  "**MPL-2.0 (file-level copyleft).** Five crates are used under the Mozilla Public Licence 2.0: `cssparser`, `selectors`, `dwrote`, `dtoa-short` and `option-ext`. They are pulled in by dependencies rather than by Marklet itself, and none of them has been modified: each stays under the MPL, so keep their notices intact and keep their source available. [Their repositories are listed in section 3](#components-used-under-the-mpl-2-0). File-level copyleft reaches only those files, so it does not change the licence of Marklet's own code.",
  "**Fonts (SIL OFL 1.1).** IBM Plex Sans and IBM Plex Mono ship as WOFF/WOFF2 subsets via `@fontsource`. The OFL permits redistribution inside a larger work but forbids selling the fonts on their own and requires Modified Versions to drop the reserved font names.",
  "**WebView2.** Marklet links Microsoft's WebView2 loader statically but does not bundle the WebView2 runtime: it is a Microsoft-distributed prerequisite that the installer offers to download from Microsoft, so no Microsoft runtime binaries are redistributed here.",
  "**Bach Installer.** The setup runtime inside `Marklet-Setup-*.exe` is a statically linked, MIT-licensed program with its own dependency tree (section 3). Nothing in the third-party tree is GPL, LGPL or AGPL; the GPL above applies to Marklet's own code.",
]
  .map((line) => `- ${line}`)
  .join("\n\n");

const files = (entry) => {
  if (!entry.files.length) return "";
  const paths = entry.files.map((name) =>
    relative(root, join(entry.dir, name)).split(sep).join("/"),
  );
  // Rust crates live in the cargo registry: name the checkout once, not per file.
  const registry = paths[0]?.match(/^(.*\/registry\/src\/[^/]+\/)/)?.[1];
  if (registry && paths.every((path) => path.startsWith(registry))) {
    const names = paths.map((path) => `\`${path.slice(registry.length)}\``);
    const where = registry.replace(/^(\.\.\/)+/, "â€¦/");
    return `(${where}${entry.name}-${entry.version}/: ${names.join(", ")})`;
  }
  return paths.map((path) => `\`${path.replace(/^(\.\.\/)+/, "â€¦/")}\``).join(", ");
};

const entryLine = (entry) => {
  const fileList = files(entry);
  const bits = [
    `\`${entry.name}\` ${entry.version}`,
    `${entry.expression || "no licence expression declared"}`,
  ];
  if (entry.copyright) bits.push(entry.copyright);
  if (entry.repository) bits.push(`[source](${entry.repository})`);
  if (fileList) bits.push(fileList);
  return `- ${bits.join(" ")}`;
};

const byLicence = (list) => {
  const groups = new Map();
  for (const item of list) {
    const id = chosen(item.expression);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(item);
  }
  return [...groups.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]),
  );
};

const componentSections = (list) => {
  if (!list.length) return "Nothing beyond the components listed for the application.";
  return byLicence(list)
    .map(([id, items]) => {
      const title = id ? id : "No licence expression declared";
      return `#### ${title} ${plural(items.length, "component")}\n\n${items.map(entryLine).join("\n")}`;
    })
    .join("\n\n");
};

const noticeFiles = rust.filter((entry) => entry.files.some((name) => /^notice/i.test(name)));

// Markdown tables are padded the way Prettier formats them (each column 10
// characters wider than its content), so regenerating the file never fights
// `bun run format`.
const CELL = 10;
const summarise = (items) => {
  const names = items.map((item) => `\`${item.name}\``);
  let text = "";
  for (let count = Math.min(8, names.length); count > 0; count--) {
    text = names.slice(0, count).join(", ") + (count < names.length ? ", â€¦" : "");
    if ([...text].length <= 2 * CELL) break;
  }
  return items.length === 1 ? text : `${items.length}: ${text}`;
};
const summaryRows = byLicence(all).map(([id, items]) => [
  id ? `\`${id}\`` : "none declared",
  items.length === 1 ? items.map((item) => `\`${item.name}\``).join(", ") : summarise(items),
]);
const summaryTable = [
  `| Licence | Components |`,
  ...summaryRows.map((row) => `| ${row[0]} | ${row[1]} |`),
].join("\n");

// Components used under the MPL-2.0: the licence asks for their source to stay
// available, so each one's repository is disclosed below rather than only
// described in the obligation.
const mpl = all.filter((entry) => ids(entry.expression).includes("MPL-2.0"));
const sourceSection = [
  "Components used under the Mozilla Public Licence 2.0, with the repository their source lives in. None of them has been modified: the copies compiled into Marklet are the ones published on crates.io, so the linked repository is the source for the exact code that ships (the crate page at https://crates.io/crates/<name>/<version> holds the published package itself).",
  "",
  mpl
    .map((entry) => {
      const link = entry.repository
        ? `[${entry.repository.replace(/^https?:\/\//, "")}](${entry.repository})`
        : "_no repository declared_";
      const where = entry.runtime === "installer" ? "installer" : "application";
      return `- \`${entry.name}\` ${entry.version} (${where}) ${link}`;
    })
    .join("\n"),
  "",
  "MPL-2.0 is file-level copyleft: it covers those files, not the program that links them, so Marklet's own code is licensed under the GPL-3.0-or-later alone. Keep this section current (the list is generated) and keep the MPL licence texts in section 4 in any copy of the software.",
].join("\n");

const parts = [];
parts.push(`# Third-party notices

Marklet is a Windows desktop application built from open-source software. This file lists every third-party component that ends up in a shipped release inside \`marklet.exe\` and inside \`Marklet-Setup-<version>.exe\` with the licence it is used under, the copyright notice it must carry, and the full text of every licence involved.

It is generated from the real build inputs: \`cargo metadata\` for the Rust dependency graphs (application and installer), and \`package.json\` for the bundled frontend. Regenerate it with \`just licenses\` after changing dependencies; \`just licenses-check\` fails when it is stale. Development-only tooling (Vite, TypeScript, ESLint, Prettier, Vitest, VitePress) is not part of the shipped build and is not listed.

- [1. Summary](#1-summary)
- [2. What ships, and what it is built from](#2-what-ships-and-what-it-is-built-from)
- [3. Components by licence](#3-components-by-licence)
- [Components used under the MPL-2.0](#components-used-under-the-mpl-2-0)
- [4. Licence texts](#4-licence-texts)
- [Marklet's own licence](#marklets-own-licence)
`);

parts.push(
  section("1. Summary", `${summaryTable}\n\n### Obligations that follow\n\n${obligations}`),
);

parts.push(
  section(
    "2. What ships, and what it is built from",
    [
      `- **\`marklet.exe\`** the application. Its Rust backend statically links ${plural(appCrates, "crate")} (runtime dependencies only: build scripts, proc-macros and dev-dependencies are excluded), and its React frontend embeds ${plural(npm.length, "npm package")}. Tauri's WebView2 bindings are MIT, the Rust standard library is MIT OR Apache-2.0.`,
      `- **\`Marklet-Setup-<version>.exe\`** the installer, built with [Bach Installer](https://github.com/usebach/bach-installer) ${bachVersion} (MIT). Bach statically links its setup runtime into every setup file, which brings in ${plural(bachCrates, "further crate")} (its window layer is built on GPUI, so the count is large).`,
      `- **Not bundled:** developer tooling, the documentation site, test dependencies, and the Microsoft Edge WebView2 runtime the app links Microsoft's loader but the runtime itself is a prerequisite installed and updated by Microsoft.`,
      `- **How the crate list is decided:** the walk follows the normal (non-build, non-dev) edges of the platform-filtered \`cargo metadata\` resolve graph for ${platform}, skips crates whose only target is a proc-macro (they run at compile time), and therefore also leaves out the dependency lists of crates that only define types or specify build flags (\`windows-*\`, \`windows-targets\`), which add no shipped code.`,
      "",
      "How the lists are produced:",
      "",
      "- Rust: `cargo metadata --filter-platform x86_64-pc-windows-msvc` for `src-tauri/Cargo.toml` and for Bach's `bach-setup` crate at tag `v" +
        bachVersion +
        "`, each walked over normal (non-build, non-dev, non-proc-macro) dependencies of the binary.",
      "- Frontend: `dependencies` in `package.json`, walked over each package's own `dependencies` as installed in `node_modules`.",
      "- Copyright lines are the `Â©` lines the packages ship in their `LICENSE*`/`COPYING`/`NOTICE` files, with licence boilerplate filtered out; where a package ships no notice, its declared authors are used.",
    ].join("\n"),
  ),
);

parts.push(
  section(
    "3. Components by licence",
    [
      "Expressions are reproduced as each package declares them (`OR`, `AND`; `/` is an older spelling of `OR`). Components offering a choice such as `MIT OR Apache-2.0` may be used under either this build relies on both, so both texts appear in section 4. Paths are where the notice is reproduced once dependencies are installed.",
      `### Application Rust (\`marklet.exe\`)`,
      componentSections(rust.filter((entry) => entry.runtime === "app")),
      `### Installer Rust (\`Marklet-Setup-<version>.exe\`)`,
      componentSections(rust.filter((entry) => entry.runtime === "installer")),
      `### Application frontend (\`marklet.exe\`)`,
      componentSections(npm),
      noticeFiles.length
        ? `### Separate NOTICE files\n\n${noticeFiles.map((entry) => `- \`${entry.name}\` ${entry.version}: ${files(entry)}`).join("\n")}`
        : "",
      `### The products behind the dependencies\n\n${[
        "- [Tauri](https://github.com/tauri-apps/tauri) application framework and WebView2 bindings (Apache-2.0 OR MIT)",
        "- [React](https://github.com/facebook/react) and [Zustand](https://github.com/pmndrs/zustand) the interface (MIT)",
        "- [CodeMirror](https://github.com/codemirror) and [Lezer](https://github.com/lezer-parser) the editor and Markdown grammar (MIT)",
        "- [unified](https://github.com/unifiedjs), [remark](https://github.com/remarkjs/remark), [rehype](https://github.com/rehypejs/rehype) Markdown to HTML (MIT)",
        "- [IBM Plex](https://github.com/IBM/plex) the interface typefaces (SIL OFL 1.1)",
        "- [Hugeicons](https://github.com/hugeicons/hugeicons-react) interface icons (MIT)",
        "- [Bach Installer](https://github.com/usebach/bach-installer) the installer and uninstaller (MIT, Â© Contributors Bach)",
        "- [GPUI](https://github.com/zed-industries/zed) the window Bach's installer is drawn in (Apache-2.0)",
        "- [Microsoft Edge WebView2](https://learn.microsoft.com/microsoft-edge/webview2/) the browser engine the app renders in (Microsoft's terms, not redistributed)",
      ].join("\n")}`,
      mpl.length ? `### Components used under the MPL-2.0\n\n${sourceSection}` : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
  ),
);

parts.push(
  section(
    "4. Licence texts",
    [
      `The canonical texts of the ${plural(usedIds.length, "licence")} used above. They are kept in \`scripts/third-party-licenses/\` so this file regenerates offline; the files there are verbatim copies of the [SPDX licence list](https://spdx.org/licenses/).`,
      ...usedIds.map(
        (id) => `- [\`${id}\`](#${anchor(id)}) used by ${plural(used.get(id), "component")}`,
      ),
      ...usedIds.map((id) => `### ${id}\n\n\`\`\`text\n${licenceText(id)}\n\`\`\``),
    ].join("\n\n"),
  ),
);

parts.push(`## Marklet's own licence

Marklet is free software: you can redistribute it and/or modify it under the terms of the [GNU General Public License](https://www.gnu.org/licenses/gpl-3.0.html) as published by the Free Software Foundation, either version 3 of the Licence, or (at your option) any later version.

The full text is in [\`LICENSE\`](LICENSE); [\`COPYING\`](COPYING) is the same licence under the name the GPL uses for it. Until a release is actually published, the source lives in the private repository and the licence has not yet been granted to anyone. Every third-party component listed above keeps its own licence terms: the GPL covers Marklet's own code and does not override the MIT, Apache-2.0, MPL-2.0, OFL or other terms of the components it is built from.
`);

const report = parts.join("\n").replace(/\n{3,}/g, "\n\n");

if (check) {
  const current = existsSync(output) ? readFileSync(output, "utf8") : "";
  if (current !== report) {
    console.error("THIRD_PARTY_NOTICES.md is out of date. Run `just licenses`.");
    process.exit(1);
  }
  console.log(
    `THIRD_PARTY_NOTICES.md is up to date (${appCrates} + ${bachCrates} crates, ${npm.length} npm packages).`,
  );
} else {
  writeFileSync(output, report);
  console.log(
    `Wrote THIRD_PARTY_NOTICES.md: ${appCrates} application crates, ${bachCrates} installer crates, ${npm.length} npm packages, ${usedIds.length} licences.`,
  );
}
