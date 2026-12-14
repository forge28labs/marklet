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

# Replacement strings are built with ${1}/${2} group references so a version
# that starts with a digit (all of them do) can never merge with a backreference:
# "$1" + "1.1.0" would be read by the regex engine as group "$11".
$replacements = @(
    @{ Path = "package.json";            Pattern = '("version"\s*:\s*")[\d\.]+(")';  Replacement = ('${1}' + $Version + '${2}') },
    @{ Path = "src-tauri/tauri.conf.json"; Pattern = '("version"\s*:\s*")[\d\.]+(")'; Replacement = ('${1}' + $Version + '${2}') },
    @{ Path = "bach.toml";               Pattern = '(?m)^version\s*=\s*"[\d\.]+"'; Replacement = ('version = "' + $Version + '"') },
    @{ Path = "src-tauri/Cargo.toml";    Pattern = '(?m)^version\s*=\s*"[\d\.]+"'; Replacement = ('version = "' + $Version + '"') }
)

foreach ($entry in $replacements) {
    $path = Join-Path $root $entry.Path
    $text = Get-Content $path -Raw

    $updated = $text -replace $entry.Pattern, $entry.Replacement
    if ($updated -eq $text) {
        # Already at the requested version is fine; only a missing pattern is an error.
        if ($text -match $entry.Pattern -and $Matches[0].Contains($Version)) {
            Write-Host "Already at $Version in $($entry.Path)"
            continue
        }
        Write-Error "No version substitution matched in $($entry.Path) - pattern needs updating"
        exit 1
    }

    if (-not $updated.Contains($Version)) {
        Write-Error "Version substitution produced unexpected output in $($entry.Path)"
        exit 1
    }

    Set-Content -Path $path -Value $updated -NoNewline
    Write-Host "Updated $($entry.Path)"
}

Push-Location (Join-Path $root "src-tauri")
if (Get-Command cargo -ErrorAction SilentlyContinue) {
    cargo update -p marklet --quiet
    if ($LASTEXITCODE -ne 0) {
        Pop-Location
        Write-Error "cargo update failed - Cargo.lock is stale"
        exit 1
    }
} else {
    Write-Warning "cargo not found - Cargo.lock not refreshed; run 'cargo update -p marklet' manually"
}
Pop-Location

Write-Host "Marklet version set to $Version"
