# 서버가 실제로 응답할 때까지 기다렸다가 브라우저를 연다 (start.bat에서 사용)
# 서버보다 브라우저가 먼저 열리면 'localhost 연결 거부' 화면이 떠서 새로고침해야 했다.
param([int]$Port = 8765, [int]$TimeoutSec = 60, [switch]$NoOpen)
$url = "http://localhost:$Port"
# 확인은 127.0.0.1로: 'localhost'는 IPv6(::1)를 먼저 시도해서 매번 2초쯤 늦어진다
$health = "http://127.0.0.1:$Port/api/health"
$deadline = (Get-Date).AddSeconds($TimeoutSec)
while ((Get-Date) -lt $deadline) {
  try {
    Invoke-WebRequest $health -UseBasicParsing -TimeoutSec 2 | Out-Null
    if ($NoOpen) { "ready" } else { Start-Process $url }
    exit 0
  } catch { Start-Sleep -Milliseconds 300 }
}
# 시간 안에 안 켜졌으면 그래도 열어서 오류 화면이라도 보이게 한다
if ($NoOpen) { "timeout" } else { Start-Process $url }
