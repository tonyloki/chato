$ErrorActionPreference = "Stop"

$root = "c:\Users\Logesh\Documents\chato\realtime-chat-app"
$backend = Join-Path $root "backend"
$advanced = Join-Path $backend "tests\advanced-smoke.mjs"
$outLog = Join-Path $root "advanced-backend.out.log"
$errLog = Join-Path $root "advanced-backend.err.log"

if (-not (Test-Path (Join-Path $backend ".env"))) {
  Copy-Item (Join-Path $backend ".env.example") (Join-Path $backend ".env") -Force
}

$existing = (Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique)
if ($existing) {
  foreach ($procId in $existing) {
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Seconds 1
}

if (Test-Path $outLog) { Remove-Item $outLog -Force }
if (Test-Path $errLog) { Remove-Item $errLog -Force }

$startedByScript = $true
$backendProc = Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory $backend -PassThru -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog

try {
  $ready = $false
  for ($i = 0; $i -lt 60; $i++) {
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

  & node $advanced
  if ($LASTEXITCODE -ne 0) {
    if (Test-Path $outLog) {
      Write-Host "--- backend stdout ---"
      Get-Content $outLog -Tail 120
    }
    if (Test-Path $errLog) {
      Write-Host "--- backend stderr ---"
      Get-Content $errLog -Tail 120
    }
    throw "Advanced smoke script failed"
  }

  Write-Host "ADVANCED_LIVE_SMOKE_RESULT: PASS"
} finally {
  if ($startedByScript -and $backendProc -and -not $backendProc.HasExited) {
    Stop-Process -Id $backendProc.Id -Force
  }
}
