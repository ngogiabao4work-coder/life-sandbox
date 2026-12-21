$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$stage = Join-Path $env:TEMP ("life-verify-" + [guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $stage | Out-Null
Push-Location $repo
try {
  Copy-Item -LiteralPath src,tests,scripts,package.json,package-lock.json,tsconfig.json,index.html,server.mjs,'Life Sandbox.cmd' -Destination $stage -Recurse
  Push-Location $stage
  try {
    npm ci --offline --no-audit --no-fund
    if ($LASTEXITCODE) { throw "npm ci" }
    npm run check
    if ($LASTEXITCODE) { throw "check" }
    $files = Get-ChildItem -Path dist -File -Recurse
    foreach ($file in $files) {
      $path = Join-Path $repo ($file.FullName.Substring($stage.Length + 1))
      if ((Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath $path).Hash) { throw "Mismatch $path" }
    }
    "Offline clean install + UI + matching build files = " + $files.Count
  } finally { Pop-Location }
} finally {
  Pop-Location
  $resolved = (Resolve-Path -LiteralPath $stage).Path
  if ((Split-Path $resolved -Parent) -eq (Resolve-Path -LiteralPath $env:TEMP).Path -and (Split-Path $resolved -Leaf) -match '^life-verify-[0-9a-f-]{36}$') {
    Remove-Item -LiteralPath $resolved -Recurse -Force
  }
}
