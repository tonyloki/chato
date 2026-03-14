$ErrorActionPreference = "Stop"

$root = "c:\Users\Logesh\Documents\chato\realtime-chat-app"
$backend = Join-Path $root "backend"
$smoke = Join-Path $root "smoke-test.ps1"

if (-not (Test-Path (Join-Path $backend ".env"))) {
  Copy-Item (Join-Path $backend ".env.example") (Join-Path $backend ".env") -Force
}

$backendProc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "cd /d $backend && npm run dev" -PassThru -WindowStyle Hidden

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
    throw "Backend did not become healthy on http://localhost:5000"
  }

  & powershell -NoProfile -ExecutionPolicy Bypass -File $smoke
  if ($LASTEXITCODE -ne 0) {
    throw "Smoke test script failed"
  }

  Write-Host "LIVE_SMOKE_RESULT: PASS"
} finally {
  if ($backendProc -and -not $backendProc.HasExited) {
    Stop-Process -Id $backendProc.Id -Force
  }
}
