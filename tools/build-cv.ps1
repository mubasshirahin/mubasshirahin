# Render tools/cv/cv.html to assets/Mubasshir_Ahin_CV.pdf with headless Edge or Chrome.
# Usage: powershell -ExecutionPolicy Bypass -File tools/build-cv.ps1

$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root "tools\cv\cv.html"
$output = Join-Path $root "assets\Mubasshir_Ahin_CV.pdf"

$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browser) { throw "Edge or Chrome is needed to build the CV." }

$url = "file:///" + ($source -replace "\\", "/")
# A throwaway profile keeps this separate from any browser window that is already open.
$profileDir = Join-Path ([System.IO.Path]::GetTempPath()) "cv-build-profile"
& $browser --headless=new --disable-gpu --no-pdf-header-footer "--user-data-dir=$profileDir" "--print-to-pdf=$output" $url 2>$null | Out-Null
Remove-Item -Recurse -Force $profileDir -ErrorAction SilentlyContinue
Write-Host "CV written: $output"
