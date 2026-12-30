Set-Location $PSScriptRoot
Start-Process .venv/Scripts/python.exe -ArgumentList '-m uvicorn backend.app.main:app --port 8000' -WindowStyle Hidden -RedirectStandardOutput "$PSScriptRoot/backend-out.log" -RedirectStandardError "$PSScriptRoot/backend.log"
Start-Process node -WorkingDirectory "$PSScriptRoot/frontend" -ArgumentList 'node_modules/vite/bin/vite.js --host 127.0.0.1 --strictPort' -WindowStyle Hidden -RedirectStandardOutput "$PSScriptRoot/frontend-out.log" -RedirectStandardError "$PSScriptRoot/frontend.log"
