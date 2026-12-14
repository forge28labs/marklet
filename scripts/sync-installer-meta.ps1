# Publishes the signed update feed (`latest.json`) to the release host.
#
# Usage: powershell -NoLogo -File scripts/sync-installer-meta.ps1 [-Source <path>]
#
# Run `just installer` first: this uploads the latest.json that `bach feed`
# signed, so installed copies accept it.
param(
    [string]$Source,
    [string]$Destination = "forge28-releases:forge28-releases/marklet/latest.json"
)

$ErrorActionPreference = "Stop"

# Paths. The feed lives at the repository root, one level above this script;
# joining onto $PSScriptRoot would look inside scripts/ instead.
$root = Split-Path -Parent $PSScriptRoot
if (-not $Source) {
    $Source = Join-Path $root "dist/installer/latest.json"
}

# Ensure the source file exists
if (-not (Test-Path -LiteralPath $Source -PathType Leaf)) {
    throw "Installer metadata not found: $Source. Run 'just installer' to build and sign it first."
}

# Absolute path, so the rclone arguments read the same wherever this runs from.
$Source = (Resolve-Path -LiteralPath $Source).Path

# Refuse to publish an unsigned feed: installed copies reject it with
# "the update feed isn't signed by the publisher", so uploading one only
# breaks updates that currently work.
$feed = Get-Content -LiteralPath $Source -Raw
if ($feed -notmatch '"signature"') {
    throw "$Source has no signature. Installed copies would refuse it. Run 'just installer' (or 'just feed') with .keys/feed-key.private present."
}

# Ensure rclone is installed
if (-not (Get-Command rclone -ErrorAction SilentlyContinue)) {
    throw "rclone could not be found. Make sure it is installed and available in PATH."
}

Write-Host "Uploading installer metadata..." -ForegroundColor Cyan
Write-Host "Source:      $Source"
Write-Host "Destination: $Destination"
Write-Host "Version:     $((ConvertFrom-Json $feed).version)"

# Upload and explicitly apply HTTP metadata. rclone's own --header flag is what
# sets these on an S3-style remote; --metadata-set stores x-amz-meta-* instead,
# which is not what a browser cache reads.
#
# --s3-no-check-bucket is required with the R2 token in use: it can only read and
# write objects in one bucket, so rclone's usual "does the bucket exist? create it
# if not" check fails with AccessDenied on CreateBucket and the upload never starts.
$rcloneArgs = @(
    "copyto"
    $Source
    $Destination
    "--ignore-times"
    "--s3-no-check-bucket"
    "--header-upload"
    "Cache-Control: no-cache, no-store, max-age=0, must-revalidate"
    "--header-upload"
    "Content-Type: application/json"
)

& rclone @rcloneArgs

if ($LASTEXITCODE -ne 0) {
    throw "Failed to upload installer metadata (rclone exit code: $LASTEXITCODE)"
}

Write-Host ""
Write-Host "Installer metadata uploaded successfully!" -ForegroundColor Green
Write-Host "Cache-Control: no-cache, no-store, max-age=0, must-revalidate"
