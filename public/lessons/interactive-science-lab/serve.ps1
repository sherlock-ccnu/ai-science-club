# Serve the lesson on loopback using Windows PowerShell 5.1 or later.
param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$port = 8745
$url = "http://127.0.0.1:$port/"
$rootPath = [IO.Path]::GetFullPath($PSScriptRoot)
$mime = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.webp'='image/webp'; '.mjs'='text/javascript; charset=utf-8'; '.wasm'='application/wasm'; '.task'='application/octet-stream' }
$listener = New-Object Net.Sockets.TcpListener -ArgumentList ([Net.IPAddress]::Loopback),$port
try { $listener.Start() } catch {
  try { $existing = (New-Object Net.WebClient).DownloadString($url + 'index.html') } catch { $existing = '' }
  $current = $false
  if ($existing.Contains('name="lesson-build" content="interactive-lab-systems-3"')) {
    try { $current = (New-Object Net.WebClient).DownloadString($url + 'camera.js').Contains('function attachHandInput') } catch { $current = $false }
  }
  if ($current) {
    if (-not $NoBrowser -and $env:LESSON5_NO_BROWSER -ne '1') { Start-Process $url }
    exit 0
  }
  Write-Host "Port $port is occupied. Close the other local service or open index.html directly."
  exit 1
}
Write-Host "AI Interactive Science Lab   $url"
Write-Host 'Keep this window open during class. Press Ctrl+C to stop.'
try {
  if (-not $NoBrowser -and $env:LESSON5_NO_BROWSER -ne '1') { Start-Process $url }
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 1500
      $client.SendTimeout = 3000
      $stream = $client.GetStream()
      $reader = [IO.StreamReader]::new($stream,[Text.Encoding]::ASCII,$false,1024,$true)
      $first = $reader.ReadLine()
      if (-not $first) { continue }
      $httpLine = $first -split ' '
      if ($httpLine.Length -lt 2) { continue }
      do { $header = $reader.ReadLine() } while ($header)
      $route = ($httpLine[1] -split '\?')[0]
      if ($route -eq '/') { $route='/index.html' }
      $status = '404 Not Found'
      $type = 'text/plain'
      $data = [byte[]]@()
      if ($httpLine[0] -in @('GET','HEAD') -and $route -match '^/([a-z][a-z0-9-]*\.(html|css|js)|art/[a-z0-9-]+\.webp|vendor/hand/(vision_bundle\.mjs|hand_landmarker\.task|wasm/vision_wasm_(nosimd_)?internal\.(js|wasm)))$') {
        $file = Join-Path $rootPath ($route.Substring(1))
        if ([IO.File]::Exists($file)) {
          $data = [IO.File]::ReadAllBytes($file)
          $type = $mime[[IO.Path]::GetExtension($file)]
          $status = '200 OK'
        }
      }
      $crlf = [string][char]13 + [char]10
      $head = [Text.Encoding]::ASCII.GetBytes(("HTTP/1.1 $status","Content-Type: $type","Content-Length: $($data.Length)",'Connection: close','Cache-Control: no-cache','X-Content-Type-Options: nosniff','','') -join $crlf)
      $stream.Write($head,0,$head.Length)
      if ($httpLine[0] -ne 'HEAD' -and $data.Length) { $stream.Write($data,0,$data.Length) }
    } catch [IO.IOException] { } finally { $client.Close() }
  }
} finally { $listener.Stop() }
