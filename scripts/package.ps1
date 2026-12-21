$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
$repo = Split-Path -Parent $PSScriptRoot
$stage = Join-Path $env:TEMP ("life-package-" + [guid]::NewGuid().ToString())
$release = 'Life-Sandbox-4.0.0-Windows.zip'
$portBefore = $env:LIFE_PORT
$openBefore = $env:LIFE_NO_OPEN
Push-Location $repo
try {
  $launcher = 'Life Sandbox 4.0\Life Sandbox.exe'
  $include = @('Life Sandbox 4.0','Life Sandbox.cmd','README.md','PROGRESS.md','RESEARCH.md','research.csv',
    'PRODUCT.md','DESIGN.md','package.json','package-lock.json','index.html','tsconfig.json','server.mjs','src','tests','scripts','dist')
  New-Item -ItemType Directory -Path $stage | Out-Null
  $bundle = Join-Path $stage 'bundle'
  New-Item -ItemType Directory -Path $bundle | Out-Null
  Copy-Item -LiteralPath $include -Destination $bundle -Recurse
  $proof = Join-Path $bundle 'evidence'
  New-Item -ItemType Directory -Path $proof | Out-Null
  Get-ChildItem -LiteralPath evidence -File | Where-Object { $_.Name -notlike '*-log.png' -and $_.Name -ne 'package.txt' } | Copy-Item -Destination $proof
  Compress-Archive -Path (Join-Path $bundle '*') -DestinationPath $release -Force
  $extract = Join-Path $stage 'validated'
  Expand-Archive -LiteralPath $release -DestinationPath $extract
  $all = Get-ChildItem -LiteralPath $bundle -Recurse -File
  foreach ($file in $all) {
    $actual = Join-Path $extract $file.FullName.Substring($bundle.Length + 1)
    if ((Get-FileHash -LiteralPath $actual).Hash -ne (Get-FileHash -LiteralPath $file.FullName).Hash) { throw "Mismatch $actual" }
  }
  $env:LIFE_PORT = '4291'
  $env:LIFE_NO_OPEN = '1'
  $server = Start-Process -FilePath (Join-Path $extract $launcher) -WorkingDirectory $extract -WindowStyle Hidden -PassThru
  try {
    $base = 'http://127.0.0.1:4291/'
    $http = [System.Net.Http.HttpClient]::new()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
      if ($server.HasExited) { throw 'Launcher exited' }
      try { $result = $http.GetStringAsync($base).GetAwaiter().GetResult(); break }
      catch { Start-Sleep -Milliseconds 300 }
    }
    if ($result -notmatch 'Life Sandbox' -or $server.HasExited) { throw 'Home page missing' }
    $root = Join-Path $extract 'dist'
    $files = Get-ChildItem -LiteralPath $root -Recurse -File
    foreach ($file in $files) {
      $path = $file.FullName.Substring($root.Length + 1).Replace('\','/')
      $stream = $http.GetStreamAsync($base + $path).GetAwaiter().GetResult()
      try {
        if ((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath $file.FullName).Hash) { throw "Wrong asset $path" }
      } finally { $stream.Dispose() }
    }
    $cmd = Start-Process -FilePath (Join-Path $extract 'Life Sandbox.cmd') -WorkingDirectory $extract -WindowStyle Hidden -PassThru
    if (-not $cmd.WaitForExit(7000) -or $cmd.ExitCode) { throw 'Second launch failed' }
    "Archive verified: $($all.Count) files. EXE: $($files.Count) embedded files match dist. CMD on running instance: OK."
    Get-FileHash -LiteralPath $release,$launcher | ForEach-Object { (Split-Path -Leaf $_.Path) + '  SHA256 ' + $_.Hash }
  } finally {
    if ($http) { $http.Dispose() }
    if (-not $server.HasExited) { $server.Kill(); $server.WaitForExit(5000) | Out-Null }
  }
} finally {
  $env:LIFE_PORT = $portBefore
  $env:LIFE_NO_OPEN = $openBefore
  Pop-Location
  $resolved = (Resolve-Path -LiteralPath $stage).Path
  if ((Split-Path $resolved -Parent) -eq (Resolve-Path -LiteralPath $env:TEMP).Path -and (Split-Path $resolved -Leaf) -match '^life-package-[0-9a-f-]{36}$') {
    Remove-Item -LiteralPath $resolved -Recurse -Force
  }
}
