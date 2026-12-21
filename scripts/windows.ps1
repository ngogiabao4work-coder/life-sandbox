param([string]$Output='Life Sandbox 4.0\Life Sandbox.exe')
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
Push-Location $repo
try {
  $outputFolder = Split-Path -Parent $Output
  if ($outputFolder -and -not (Test-Path -LiteralPath $outputFolder)) {
    New-Item -ItemType Directory -Path $outputFolder | Out-Null
  }
  $compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
  $staticRoot = (Resolve-Path 'dist').Path
  $resources = Get-ChildItem -LiteralPath $staticRoot -File -Recurse | ForEach-Object {
    $webPath = $_.FullName.Substring($staticRoot.Length).Replace('\','/')
    '/resource:' + $_.FullName + ',web' + $webPath
  }
  & $compiler '/nologo' '/optimize+' '/target:exe' '/win32icon:src\brand.ico' ('/out:' + $Output) $resources 'scripts\Launcher.cs'
  if ($LASTEXITCODE) { throw 'Compiler failed' }
  Get-FileHash -LiteralPath $Output | Format-List
} finally { Pop-Location }
