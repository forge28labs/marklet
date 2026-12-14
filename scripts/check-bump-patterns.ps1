# Read-only check that the bump-version replacement patterns match every
# version-bearing file. Prints OK/NO MATCH per file; writes nothing.
$root = Split-Path -Parent $PSScriptRoot
$cases = @(
    @{ Path = "package.json";              Pattern = '("version"\s*:\s*")[\d\.]+(")' },
    @{ Path = "src-tauri/tauri.conf.json"; Pattern = '("version"\s*:\s*")[\d\.]+(")' },
    @{ Path = "bach.toml";                 Pattern = '(?m)^version\s*=\s*"[\d\.]+"' },
    @{ Path = "src-tauri/Cargo.toml";      Pattern = '(?m)^version\s*=\s*"[\d\.]+"' }
)

$failed = $false
foreach ($case in $cases) {
    $path = Join-Path $root $case.Path
    $match = Select-String -Path $path -Pattern $case.Pattern

    if ($match) {
        Write-Host "OK: $($case.Path) -> $($match.Matches[0].Value)"
    } else {
        Write-Host "NO MATCH: $($case.Path)"
        $failed = $true
    }
}

if ($failed) {
    exit 1
} else {
    exit 0
}
