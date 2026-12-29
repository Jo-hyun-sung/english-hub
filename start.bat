@echo off
cd /d "%~dp0"
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0scripts\open_when_ready.ps1"
uv run uvicorn app.main:app --port 8765
