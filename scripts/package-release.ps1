param(
  [string]$Version
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$manifest = Get-Content -LiteralPath (Join-Path $repo 'plugin.json') -Raw | ConvertFrom-Json
if ([string]::IsNullOrWhiteSpace($Version)) { $Version = $manifest.version }
$dist = Join-Path $repo 'dist'
$stage = Join-Path $dist '.package-root'
$verify = Join-Path $dist '.zip-verify'
$zip = Join-Path $dist "gemini-pet-$Version.zip"

New-Item -ItemType Directory -Force -Path $dist | Out-Null
foreach ($tmp in @($stage, $verify)) {
  if (Test-Path -LiteralPath $tmp) {
    $resolved = (Resolve-Path -LiteralPath $tmp).Path
    if (-not $resolved.StartsWith($dist, [System.StringComparison]::OrdinalIgnoreCase)) {
      throw "Refusing to remove directory outside dist: $resolved"
    }
    Remove-Item -LiteralPath $resolved -Recurse -Force
  }
}
if (Test-Path -LiteralPath $zip) {
  Remove-Item -LiteralPath $zip -Force
}

New-Item -ItemType Directory -Path $stage | Out-Null
Copy-Item -LiteralPath (Join-Path $repo 'plugin.json'), (Join-Path $repo 'README.md'), (Join-Path $repo 'CHANGELOG.md'), (Join-Path $repo 'LICENSE') -Destination $stage

New-Item -ItemType Directory -Path (Join-Path $stage 'assets') | Out-Null
Copy-Item -LiteralPath (Join-Path $repo 'assets/logo.png') -Destination (Join-Path $stage 'assets')

New-Item -ItemType Directory -Path (Join-Path $stage 'sidecars/gemini-pet') | Out-Null
Copy-Item -LiteralPath (Join-Path $repo 'sidecars/gemini-pet/sidecar.json'), (Join-Path $repo 'sidecars/gemini-pet/main.mjs'), (Join-Path $repo 'sidecars/gemini-pet/pet_ui.js') -Destination (Join-Path $stage 'sidecars/gemini-pet')
$packsSrc = Join-Path $repo 'sidecars/gemini-pet/packs'
if (Test-Path -LiteralPath $packsSrc) {
  Copy-Item -LiteralPath $packsSrc -Destination (Join-Path $stage 'sidecars/gemini-pet/packs') -Recurse
}

agy plugin validate $stage --json
if ($LASTEXITCODE -ne 0) { throw 'Staged package validation failed.' }

Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip -CompressionLevel Optimal
Expand-Archive -LiteralPath $zip -DestinationPath $verify
if (-not (Test-Path -LiteralPath (Join-Path $verify 'plugin.json')) -or
    -not (Test-Path -LiteralPath (Join-Path $verify 'sidecars/gemini-pet/main.mjs')) -or
    -not (Test-Path -LiteralPath (Join-Path $verify 'sidecars/gemini-pet/pet_ui.js'))) {
  throw 'The ZIP is missing required plugin files at its root.'
}
agy plugin validate $verify --json
if ($LASTEXITCODE -ne 0) { throw 'Extracted ZIP validation failed.' }

Write-Output "Package: $zip"
foreach ($tmp in @($stage, $verify)) {
  $resolved = (Resolve-Path -LiteralPath $tmp).Path
  if ($resolved.StartsWith($dist, [System.StringComparison]::OrdinalIgnoreCase)) {
    Remove-Item -LiteralPath $resolved -Recurse -Force
  }
}
