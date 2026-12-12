# Render the CV and resume to PDF with headless Edge or Chrome.
#   tools/cv/cv.html     -> assets/Mubasshir_Ahin_CV.pdf      (full CV, two pages)
#   tools/cv/resume.html -> assets/Mubasshir_Ahin_Resume.pdf  (one page)
# Usage: powershell -ExecutionPolicy Bypass -File tools/build-cv.ps1

$root = Split-Path -Parent $PSScriptRoot

$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browser) { throw "Edge or Chrome is needed to build the CV." }

$docs = @(
  @{ Source = "tools\cv\cv.html";     Output = "assets\Mubasshir_Ahin_CV.pdf" },
  @{ Source = "tools\cv\resume.html"; Output = "assets\Mubasshir_Ahin_Resume.pdf" }
)

# A throwaway profile keeps this separate from any browser window that is already open.
$profileDir = Join-Path ([System.IO.Path]::GetTempPath()) "cv-build-profile"

foreach ($doc in $docs) {
  $source = Join-Path $root $doc.Source
  $output = Join-Path $root $doc.Output
  $url = "file:///" + ($source -replace "\\", "/")
  & $browser --headless=new --disable-gpu --no-pdf-header-footer "--user-data-dir=$profileDir" "--print-to-pdf=$output" $url 2>$null | Out-Null
  Write-Host "Written: $output"
}

Remove-Item -Recurse -Force $profileDir -ErrorAction SilentlyContinue
