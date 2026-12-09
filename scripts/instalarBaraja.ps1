# DealerLab: descarga de las 52 caras SVG de dominio publico.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root 'src\views\assets\cartas'
if (!(Test-Path (Join-Path $root 'package.json'))) { throw 'Ejecuta el script dentro del proyecto DealerLab.' }
$work = Join-Path ([IO.Path]::GetTempPath()) ('dealerlab-cartas-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
try {
    $zip = Join-Path $work 'baraja.zip'
    $url = 'https://github.com/notpeter/Vector-Playing-Cards/archive/refs/heads/master.zip'
    Write-Host 'Descargando la baraja clasica de dominio publico...'
    # TLS 1.2 for Windows PowerShell 5.1
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
    Expand-Archive -LiteralPath $zip -DestinationPath $work
    $source = Join-Path $work 'Vector-Playing-Cards-master\cards-svg'
    $names = @(foreach ($r in @('A','2','3','4','5','6','7','8','9','10','J','Q','K')) { foreach ($s in @('S','H','C','D')) { "$r$s.svg" } })
    foreach ($name in $names) {
        $path = Join-Path $source $name
        if (!(Test-Path -LiteralPath $path -PathType Leaf)) { throw "Falta $name en la baraja original." }
        $svg = Get-Content -LiteralPath $path -Raw -Encoding UTF8
        if ($svg -notmatch '<svg(?:\s|>)' -or $svg -match '<(?:script|foreignObject)(?:\s|>)') { throw "SVG no valido: $name" }
    }
    New-Item -ItemType Directory -Path $dest -Force | Out-Null
    foreach ($name in $names) { Copy-Item -LiteralPath (Join-Path $source $name) -Destination (Join-Path $dest $name) -Force }
    $installed = @($names | Where-Object { Test-Path -LiteralPath (Join-Path $dest $_) -PathType Leaf })
    if ($installed.Count -ne 52) { throw 'La baraja no se instalo completa.' }
    Write-Host "Baraja clasica instalada: $($installed.Count)/52 caras SVG" -ForegroundColor Green
} finally {
    if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force }
}
