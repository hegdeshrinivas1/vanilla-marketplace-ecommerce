# One-command launcher for Vanilla Marketplace (FastAPI + React Vite)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Starting FastAPI backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"
Start-Sleep -Seconds 2
Write-Host "Starting React Vite frontend on http://localhost:5173 ..." -ForegroundColor Cyan
Set-Location "$root\frontend"
npm run dev
