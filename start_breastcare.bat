@echo off
cd /d "c:\Users\vedan\OneDrive\Desktop\breast cancer finall"
echo Starting BreastCare AI server...
start "" cmd /c "timeout /t 12 /nobreak >nul && start http://127.0.0.1:8000"
.\venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
pause
