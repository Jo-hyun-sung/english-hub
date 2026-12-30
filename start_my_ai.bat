@echo off
rem Runs English Hub with the AI model on this computer (no key needed). See README.
cd /d "%~dp0"
if not defined MY_AI_DIR set "MY_AI_DIR=%USERPROFILE%\english-hub-ai"
if not defined MY_AI_MODEL set "MY_AI_MODEL=%MY_AI_DIR%\models\english-hub-base-Q8_0.gguf"
if not defined MY_AI_LORA set "MY_AI_LORA=%MY_AI_DIR%\models\english-hub-lora.gguf"
if not defined MY_AI_DEVICE set "MY_AI_DEVICE=Vulkan0"
if not exist "%MY_AI_MODEL%" echo Model not found: %MY_AI_MODEL%& pause& exit /b 1
if not exist "%MY_AI_DIR%\llama\llama-server.exe" echo llama-server.exe not found in %MY_AI_DIR%\llama& pause& exit /b 1
set "LORA_ARGS="
if exist "%MY_AI_LORA%" set LORA_ARGS=--lora "%MY_AI_LORA%" --lora-init-without-apply
if exist "%MY_AI_LORA%" set "LOCAL_AI_LORA=0.5"
start "English Hub AI" /min "%MY_AI_DIR%\llama\llama-server.exe" -m "%MY_AI_MODEL%" -dev %MY_AI_DEVICE% -ngl 99 -c 32768 -np 2 --host 127.0.0.1 --port 8766 --reasoning-budget 0 --jinja %LORA_ARGS%
set "LOCAL_AI_URL=http://127.0.0.1:8766/v1"
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0scripts\open_when_ready.ps1"
uv run uvicorn app.main:app --port 8765
taskkill /fi "WINDOWTITLE eq English Hub AI*" >nul 2>nul
