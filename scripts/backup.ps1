$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)
New-Item -ItemType Directory -Force -Path "backups" | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$target = Join-Path "backups" "medimind-$stamp.sql"
$dump = docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"'
if ($LASTEXITCODE -ne 0) { throw "Database backup failed." }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $target), ($dump -join [Environment]::NewLine), (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Database backup created: $target" -ForegroundColor Green
