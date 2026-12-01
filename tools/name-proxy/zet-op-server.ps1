# Zet het namenservertje (server.mjs met worker.js) op de eigen server, naast zoo.smj.games.
#
# Draaien vanuit de hoofdmap van de repo:
#   powershell -ExecutionPolicy Bypass -File tools/name-proxy/zet-op-server.ps1
#
# Het programma komt in /var/www/smj-zoo-namen en draait in pm2 als 'smj-zoo-namen' op 127.0.0.1:4190. De sleutel
# staat al op de server (/var/www/smj-zoo-namen/.env, anders /var/www/.env) en gaat dus niet mee. Wat al is ingesproken, staat in /var/lib/smj-zoo-namen
# en blijft bewaard. nginx stuurt https://zoo.smj.games/namen door naar het programma (zie README.md).
param(
  [string]$Server = 'root@164.92.144.35',
  [string]$Map = '/var/www/smj-zoo-namen'
)
$ErrorActionPreference = 'Stop'
$bron = Join-Path (Get-Location) 'tools\name-proxy'
$bestanden = 'server.mjs', 'worker.js', 'lines.js', 'package.json'
foreach ($b in $bestanden) { if (-not (Test-Path (Join-Path $bron $b))) { throw "Geen tools\name-proxy\${b}: draai dit vanuit de hoofdmap van de repo." } }
$pak = Join-Path ([System.IO.Path]::GetTempPath()) 'smj-zoo-namen.tgz'
tar -czf $pak -C $bron @bestanden
if ($LASTEXITCODE -ne 0) { throw 'Inpakken mislukt.' }
scp -o BatchMode=yes $pak "${Server}:/tmp/smj-zoo-namen.tgz"
if ($LASTEXITCODE -ne 0) { throw 'Uploaden mislukt.' }
$stappen = "set -e; mkdir -p $Map /var/lib/smj-zoo-namen; tar -xzf /tmp/smj-zoo-namen.tgz -C $Map; rm /tmp/smj-zoo-namen.tgz; cd $Map; chmod 755 $Map; chmod 644 server.mjs worker.js lines.js package.json; if pm2 describe smj-zoo-namen > /dev/null 2>&1; then pm2 restart smj-zoo-namen --update-env > /dev/null; else NAME_PORT=4190 NAME_CACHE=/var/lib/smj-zoo-namen pm2 start server.mjs --name smj-zoo-namen > /dev/null; fi; pm2 save > /dev/null; sleep 1; curl -s -o /dev/null -w '%{http_code}' -X OPTIONS -H 'Origin: https://zoo.smj.games' http://127.0.0.1:4190/namen"
$code = ssh -o BatchMode=yes $Server $stappen
if ($LASTEXITCODE -ne 0) { throw 'Starten op de server mislukt.' }
Remove-Item $pak
if ($code -ne '200') { throw "Het servertje antwoordt niet goed (code $code)." }
Write-Output 'Klaar: het namenservertje draait op de server.'
