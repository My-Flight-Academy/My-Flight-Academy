# Genera el paquete del conector listo para usar (connector\MfaConnector\publish y MFA-Conector.zip).
# SOLO para quien compila: necesita el SDK de .NET 8 y el SDK de MSFS 2024 (variable MSFS2024_SDK).
# Quien usa el conector NO necesita nada de esto: descomprime el ZIP y ejecuta 0-instalar.bat.
#
# Uso (desde la carpeta del proyecto):
#   powershell -ExecutionPolicy Bypass -File connector\publicar.ps1
#   powershell -ExecutionPolicy Bypass -File connector\publicar.ps1 -Origin https://usuario.github.io
# -Origin: dirección donde está publicada la página (solo esquema y dominio). Sin él, el servidor
#          local solo responde a páginas abiertas desde localhost.
param([string]$Origin = '')
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$proj = Join-Path $here 'MfaConnector'
$out  = Join-Path $proj 'publish'

if (-not $env:MSFS2024_SDK) { throw 'Falta la variable MSFS2024_SDK (SDK de MSFS 2024: menu Developer > Help > SDK Installer).' }

dotnet publish $proj -c Release -r win-x64 --self-contained true -o $out
if ($LASTEXITCODE -ne 0) { throw 'dotnet publish fallo.' }

# Configuracion PUBLICA tomada de js\config.js (la misma que usa la pagina). No contiene secretos.
$cfg = Get-Content (Join-Path $here '..\js\config.js') -Raw
$url = [regex]::Match($cfg, "SUPABASE_URL\s*=\s*['""]([^'""]+)").Groups[1].Value
$key = [regex]::Match($cfg, "SUPABASE_ANON_KEY\s*=\s*['""]([^'""]+)").Groups[1].Value
if (-not $url -or -not $key) { throw 'No se pudo leer SUPABASE_URL / SUPABASE_ANON_KEY de js\config.js.' }
if ($key -like 'sb_secret_*') { throw 'js\config.js contiene una clave secreta. Usa solo la clave publica.' }

$origins = @()
if ($Origin) { $origins = @($Origin.TrimEnd('/')) }
$json = [ordered]@{ url = $url; anonKey = $key; origins = $origins } | ConvertTo-Json
Set-Content -Path (Join-Path $out 'mfa-public.json') -Value $json -Encoding UTF8

$zip = Join-Path $proj 'MFA-Conector.zip'
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path (Join-Path $out '*') -DestinationPath $zip
Write-Host "Listo: $zip"