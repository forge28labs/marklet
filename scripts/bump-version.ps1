# Sets the Marklet version in every file that carries one.
#
# Usage: powershell -NoLogo -File scripts/bump-version.ps1 <x.y.z>
param(
    [Parameter(Mandatory = $true)]
    [string]$Version
)

if ($Version -notmatch '^\d+\.\d+\.\d+$') {
    Write-Error "Version must be semver (x.y.z), got '$Version'"
    exit 1
}

$root = Split-Path -Parent $PSScriptRoot
$replacements = @(
    @{ Path = "package.json";            Pattern = '("version"\s*:\s*")[\d\.]+(")';  Replacement = "`$1$Version`$2" },
    @{ Path = "src-tauri/tauri.conf.json"; Pattern = '("version"\s*:\s*")[\d\.]+(")'; Replacement = "`$1$Version`$2" },
    @{ Path = "bach.toml";               Pattern = '(?m)^version\s*=\s*"[\d\.]+"'; Replacement = "version = `"$Version`"" },
    @{ Path = "src-tauri/Cargo.toml";    Pattern = '(?m)^version\s*=\s*"[\d\.]+"'; Replacement = "version = `"$Version`"" }
)

foreach ($entry in $replacements) {
    $path = Join-Path $root $entry.Path
    $text = Get-Content $path -Raw

    $updated = $text -replace $entry.Pattern, $entry.Replacement
    if ($updated -eq $text) {
        Write-Error "No version substitution matched in $($entry.Path) - pattern needs updating"
        exit 1
    }

    Set-Content -Path $path -Value $updated -NoNewline
    Write-Host "Updated $($entry.Path)"
}

Push-Location (Join-Path $root "src-tauri")
cargo update -p marklet --quiet
Pop-Location

Write-Host "Marklet version set to $Version"
