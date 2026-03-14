$ErrorActionPreference = "Stop"

$backendDir = Join-Path $PSScriptRoot "backend"
$smokeScript = Join-Path $PSScriptRoot "smoke-test.ps1"
$proc = Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory $backendDir -PassThru

try {
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Seconds 1
    try {
      $resp = Invoke-RestMethod -Method Get -Uri "http://localhost:5000/" -TimeoutSec 2
      if ($resp.message) {
        $ready = $true
        break
      }
    } catch {
    }
  }

  if (-not $ready) {
    Write-Host "Backend did not become ready in time."
    exit 1
  }

  powershell -NoProfile -ExecutionPolicy Bypass -File $smokeScript
} finally {
  if ($proc -and -not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force
  }
}
