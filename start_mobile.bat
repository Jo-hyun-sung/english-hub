@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo.
echo  === English Hub (휴대폰 접속 모드) ===
echo  휴대폰과 이 컴퓨터를 같은 와이파이에 연결한 뒤, 휴대폰 브라우저에 아래 주소를 입력하세요.
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo     http://%%b:8765
)
echo.
echo  (처음 실행 시 Windows 방화벽 창이 뜨면 "개인 네트워크" 허용을 눌러 주세요)
echo  이 창을 닫으면 앱이 꺼집니다.
echo.
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0scripts\open_when_ready.ps1"
uv run uvicorn app.main:app --host 0.0.0.0 --port 8765
