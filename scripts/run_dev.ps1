# Run from project root in PowerShell
# Usage: powershell -ExecutionPolicy Bypass -File .\scripts\run_dev.ps1

try {
  if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: npm is not installed or not on PATH. Install Node.js (which includes npm) first." -ForegroundColor Red
    exit 1
  }

  Write-Host "Installing dependencies..." -ForegroundColor Cyan
  npm install

  Write-Host "Generating Prisma client..." -ForegroundColor Cyan
  npx prisma generate

  Write-Host "Running Prisma migrations (interactive)..." -ForegroundColor Cyan
  Write-Host "If prompted, follow the interactive prompts to create the DB migration." -ForegroundColor Yellow
  npx prisma migrate dev --name init

  Write-Host "Seeding database (if seed script exists)..." -ForegroundColor Cyan
  if (npm run | Select-String "seed") {
    npm run seed
  } else {
    Write-Host "No seed script found in package.json, skipping." -ForegroundColor Yellow
  }

  Write-Host "Starting dev server..." -ForegroundColor Cyan
  npm run dev
} catch {
  Write-Host "An error occurred: $_" -ForegroundColor Red
  exit 1
}
