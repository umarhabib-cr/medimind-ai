$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)
New-Item -ItemType Directory -Force -Path "backups" | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$target = "backups/medimind-$stamp.sql"
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | Set-Content -Path $target -Encoding UTF8
if ($LASTEXITCODE -ne 0) { throw "Database backup failed." }
Write-Host "Database backup created: $target" -ForegroundColor Green
