$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
Write-Host ([Environment]::NewLine + "MediMind AI - Local Setup") -ForegroundColor Cyan
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw "Docker Desktop is required: https://docs.docker.com/get-started/get-docker/" }
docker compose version | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Docker Compose v2 is required." }
docker info | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Docker is not running. Start Docker Desktop and retry." }
if (-not (Test-Path ".env")) {
  $template = Get-Content ".env.example" -Raw
  $bytes = New-Object byte[] 32
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes); $jwt = [BitConverter]::ToString($bytes).Replace("-", "").ToLowerInvariant()
  $rng.GetBytes($bytes); $dbPassword = [BitConverter]::ToString($bytes).Replace("-", "").ToLowerInvariant()
  $rng.Dispose()
  $template = $template -replace '(?m)^JWT_SECRET=.*$', "JWT_SECRET=$jwt"
  $template = $template -replace '(?m)^POSTGRES_PASSWORD=.*$', "POSTGRES_PASSWORD=$dbPassword"
  [System.IO.File]::WriteAllText((Join-Path $Root ".env"), $template, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "Created .env with fresh local secrets."
} else { Write-Host "Using existing .env; current settings are preserved." }
$apiKey = Read-Host "Gemini API key (press Enter to configure AI later)"
if ($apiKey) {
  $envText = Get-Content ".env" -Raw
  if ($envText -match '(?m)^GEMINI_API_KEY=.*$') {
    $envText = [regex]::Replace($envText, '(?m)^GEMINI_API_KEY=.*$', [System.Text.RegularExpressions.MatchEvaluator]{ param($m) "GEMINI_API_KEY=$apiKey" })
  } else { $envText += [Environment]::NewLine + "GEMINI_API_KEY=$apiKey" + [Environment]::NewLine }
  [System.IO.File]::WriteAllText((Join-Path $Root ".env"), $envText, (New-Object System.Text.UTF8Encoding($false)))
}
Write-Host ([Environment]::NewLine + "Building and starting MediMind AI...") -ForegroundColor Cyan
docker compose up -d --build
if ($LASTEXITCODE -ne 0) { throw "Startup failed. Run docker compose logs to inspect the error." }
Write-Host ([Environment]::NewLine + "MediMind AI is starting at http://localhost:8080") -ForegroundColor Green
Write-Host "Check status: docker compose ps"
Write-Host "View logs: docker compose logs -f"
Write-Host "Stop: .\scripts\stop.ps1"
