# Empaqueta el conector como MSIX para subirlo a Microsoft Store (Partner Center).
# SOLO para quien compila: necesita el SDK de .NET 8, el SDK de MSFS 2024 (variable MSFS2024_SDK)
# y el Windows SDK (incluye makeappx.exe).
#
# Uso (desde la raiz del proyecto):
#   powershell -ExecutionPolicy Bypass -File connector\store\empaquetar.ps1 -Origin https://my-flight-academy.github.io
#   (para una actualizacion: -Version 1.0.1.0)
# -Origin : direccion donde esta publicada la pagina (solo esquema y dominio).
# -Version: la Store reserva la 4a parte: debe terminar en .0 y subir en cada envio.
param(
  [string]$Origin = '',
  [string]$Version = '1.0.0.0'
)
$ErrorActionPreference = 'Stop'
$here   = Split-Path -Parent $MyInvocation.MyCommand.Path      # connector\store
$conn   = Split-Path -Parent $here                              # connector
$proj   = Join-Path $conn 'MfaConnector'
$layout = Join-Path $here 'layout'
$msix   = Join-Path $here "MyFlightAcademyConnector_$Version.msix"

if ($Version -notmatch '^\d+\.\d+\.\d+\.0$') { throw 'Version invalida: usa el formato x.y.z.0 (la Store reserva la ultima parte).' }
if (-not $env:MSFS2024_SDK) { throw 'Falta la variable MSFS2024_SDK (SDK de MSFS 2024: menu Developer > Help > SDK Installer).' }

$mk = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin" -Recurse -Filter makeappx.exe -ErrorAction SilentlyContinue |
      Where-Object { $_.FullName -match '\\x64\\' } | Sort-Object FullName -Descending | Select-Object -First 1
if (-not $mk) { throw 'No se encontro makeappx.exe. Instala el Windows SDK (componente "Windows SDK Signing Tools for Desktop Apps").' }

if (Test-Path $layout) { Remove-Item $layout -Recurse -Force }
dotnet publish $proj -c Release -r win-x64 --self-contained true -o $layout
if ($LASTEXITCODE -ne 0) { throw 'dotnet publish fallo.' }
Get-ChildItem $layout -Filter *.pdb -Recurse | Remove-Item -Force

foreach ($f in 'MfaConnector.exe','SimConnect.dll','Microsoft.FlightSimulator.SimConnect.dll') {
  if (-not (Test-Path (Join-Path $layout $f))) { throw "Falta $f en el paquete. Revisa MSFS2024_SDK y el csproj." }
}

# Configuracion PUBLICA tomada de js\config.js (la misma que usa la pagina). Sin secretos.
$cfg = Get-Content (Join-Path $conn '..\js\config.js') -Raw
$url = [regex]::Match($cfg, "SUPABASE_URL\s*=\s*['""]([^'""]+)").Groups[1].Value
$key = [regex]::Match($cfg, "SUPABASE_ANON_KEY\s*=\s*['""]([^'""]+)").Groups[1].Value
if (-not $url -or -not $key) { throw 'No se pudo leer SUPABASE_URL / SUPABASE_ANON_KEY de js\config.js.' }
if ($key -like 'sb_secret_*') { throw 'js\config.js contiene una clave secreta. Usa solo la clave publica.' }
$origins = @()
if ($Origin) { $origins = @($Origin.TrimEnd('/')) }
$json = [ordered]@{ url = $url; anonKey = $key; origins = $origins } | ConvertTo-Json
[System.IO.File]::WriteAllText((Join-Path $layout 'mfa-public.json'), $json, (New-Object System.Text.UTF8Encoding($false)))

# Manifiesto (con la version) e iconos
$manifest = (Get-Content (Join-Path $here 'AppxManifest.xml') -Raw).Replace('__VERSION__', $Version)
[System.IO.File]::WriteAllText((Join-Path $layout 'AppxManifest.xml'), $manifest, (New-Object System.Text.UTF8Encoding($false)))
Copy-Item (Join-Path $here 'Assets') (Join-Path $layout 'Assets') -Recurse

if (Test-Path $msix) { Remove-Item $msix -Force }
& $mk.FullName pack /d $layout /p $msix /o
if ($LASTEXITCODE -ne 0) { throw 'makeappx fallo.' }
Write-Host ""
Write-Host "Listo: $msix"
Write-Host "Subelo en Partner Center > Paquetes. La Store lo firma; no necesitas certificado."