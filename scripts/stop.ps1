$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)
docker compose down
if ($LASTEXITCODE -ne 0) { throw "Could not stop MediMind AI services." }
Write-Host "MediMind AI stopped. Database volume was preserved." -ForegroundColor Green
