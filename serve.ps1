# Servidor local de staging para el portfolio.
# Uso:  powershell -ExecutionPolicy Bypass -File serve.ps1 [-Port 8000]
# Abre http://localhost:8000 . Ctrl+C para parar.
# Sin dependencias: usa System.Net.HttpListener de .NET (incluido en Windows).

param([int]$Port = 8000)

$root = $PSScriptRoot
$mime = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'text/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.md'   = 'text/plain; charset=utf-8'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.gif'  = 'image/gif'
    '.webp' = 'image/webp'
    '.svg'  = 'image/svg+xml'
    '.ico'  = 'image/x-icon'
    '.pdf'  = 'application/pdf'
    '.mp4'  = 'video/mp4'
    '.woff2'= 'font/woff2'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Staging local en http://localhost:$Port  (Ctrl+C para parar)"

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $res = $ctx.Response
        try {
            $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
            if ($path -eq '' -or $path.EndsWith('/')) { $path += 'index.html' }
            $file = [IO.Path]::GetFullPath((Join-Path $root $path))

            # Evita salir de la carpeta del proyecto (../)
            if (-not $file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $file -PathType Leaf)) {
                $res.StatusCode = 404
                $bytes = [Text.Encoding]::UTF8.GetBytes("404 - No encontrado: /$path")
                $res.ContentType = 'text/plain; charset=utf-8'
            } else {
                $ext = [IO.Path]::GetExtension($file).ToLower()
                $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
                $res.Headers.Add('Cache-Control', 'no-store')   # siempre la última versión al recargar
                $bytes = [IO.File]::ReadAllBytes($file)
            }
            $res.ContentLength64 = $bytes.Length
            if ($ctx.Request.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
            Write-Host "$($res.StatusCode) $($ctx.Request.HttpMethod) /$path"
        } catch {
            Write-Host "Error: $_"
        } finally {
            $res.Close()
        }
    }
} finally {
    $listener.Stop()
}
