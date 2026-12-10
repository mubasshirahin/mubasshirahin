# Resize downloaded photos into web-ready versions.
# Usage: powershell -ExecutionPolicy Bypass -File tools/build-images.ps1
#        powershell -ExecutionPolicy Bypass -File tools/build-images.ps1 -PhotoSource "E:\PHOTOGRAPHY"
# -PhotoSource: folder of numbered originals (1.jpg, 2.png, ...). Each becomes
# photoNN.jpg. Without it, assets/raw/photo*.jpg is used.

param([string]$PhotoSource)

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
if (-not $PSScriptRoot) { $root = (Get-Location).Path } elseif ((Split-Path -Leaf $PSScriptRoot) -ne "tools") { $root = $PSScriptRoot }

$raw = Join-Path $root "assets\raw"
$img = Join-Path $root "assets\img"
$thumbs = Join-Path $img "thumbs"

New-Item -ItemType Directory -Force -Path $img, $thumbs | Out-Null

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }

function Save-Resized {
  param([string]$Source, [string]$Destination, [int]$MaxSize, [int]$Quality = 82)

  try {
    $sourceImage = [System.Drawing.Image]::FromFile($Source)
  } catch {
    Write-Warning "Skipping unreadable image: $Source"
    return $false
  }

  try {
    # Respect camera EXIF orientation (tag 0x0112) so portraits stay upright.
    if ($sourceImage.PropertyIdList -contains 0x0112) {
      $flip = switch ([int]$sourceImage.GetPropertyItem(0x0112).Value[0]) {
        2 { "RotateNoneFlipX" } 3 { "Rotate180FlipNone" } 4 { "Rotate180FlipX" }
        5 { "Rotate90FlipX" } 6 { "Rotate90FlipNone" } 7 { "Rotate270FlipX" } 8 { "Rotate270FlipNone" }
        default { $null }
      }
      if ($flip) { $sourceImage.RotateFlip($flip) }
    }

    $biggest = [Math]::Max($sourceImage.Width, $sourceImage.Height)
    $scale = [Math]::Min([double]1, [double]$MaxSize / [double]$biggest)
    $width = [Math]::Max(1, [int]($sourceImage.Width * $scale))
    $height = [Math]::Max(1, [int]($sourceImage.Height * $scale))

    $bitmap = New-Object System.Drawing.Bitmap($width, $height)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.CompositingQuality = "HighQuality"
    $graphics.InterpolationMode = "HighQualityBicubic"
    $graphics.SmoothingMode = "HighQuality"
    $graphics.PixelOffsetMode = "HighQuality"
    $graphics.Clear([System.Drawing.Color]::Black)
    $graphics.DrawImage($sourceImage, 0, 0, $width, $height)
    $graphics.Dispose()

    $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)
    $bitmap.Save($Destination, $jpegCodec, $encoderParams)
    $bitmap.Dispose()
    return $true
  } finally {
    $sourceImage.Dispose()
  }
}

# Portrait
if (Test-Path (Join-Path $raw "avatar.jpg")) {
  Save-Resized (Join-Path $raw "avatar.jpg") (Join-Path $img "avatar.jpg") 1000 86 | Out-Null
  Write-Host "avatar.jpg done"
}

# Gallery photos
if ($PhotoSource) {
  $photos = Get-ChildItem $PhotoSource -File | Where-Object { $_.Extension -match '^\.(jpe?g|png)$' -and $_.BaseName -match '^\d+$' }
} else {
  $photos = Get-ChildItem $raw -Filter "photo*.jpg" | Where-Object { $_.Length -gt 20000 }
}
foreach ($photo in $photos) {
  if ($PhotoSource) { $name = "photo{0:D2}.jpg" -f [int]$photo.BaseName } else { $name = $photo.Name }
  $fullOut = Join-Path $img $name
  $thumbOut = Join-Path $thumbs $name

  if (-not (Test-Path $fullOut) -or $photo.LastWriteTime -gt (Get-Item $fullOut).LastWriteTime) {
    Save-Resized $photo.FullName $fullOut 1500 80 | Out-Null
  }
  if (-not (Test-Path $thumbOut) -or $photo.LastWriteTime -gt (Get-Item $thumbOut).LastWriteTime) {
    Save-Resized $photo.FullName $thumbOut 640 76 | Out-Null
  }
  Write-Host "$name done"
}

# Certificates
$certs = if (Test-Path $raw) { Get-ChildItem $raw -Filter "cert_*.jpg" | Where-Object { $_.Length -gt 10000 } } else { @() }
foreach ($cert in $certs) {
  Save-Resized $cert.FullName (Join-Path $img $cert.Name) 1400 84 | Out-Null
  Write-Host "$($cert.Name) done"
}

Write-Host "All images processed."

# Write the gallery manifest from the processed photos so the site always
# matches what is actually on disk (number, width, height).
$files = Get-ChildItem $img -Filter "photo*.jpg" | Sort-Object Name
$entries = foreach ($file in $files) {
  $number = [int]($file.BaseName -replace "photo", "")
  $image = [System.Drawing.Image]::FromFile($file.FullName)
  try {
    "[{0},{1},{2}]" -f $number, $image.Width, $image.Height
  } finally {
    $image.Dispose()
  }
}

$manifest = "window.GALLERY_PHOTOS = [" + ($entries -join ",") + "];"
Set-Content (Join-Path $root "assets\gallery-data.js") $manifest -Encoding ascii
Write-Host ("Gallery manifest written: {0} photos." -f $entries.Count)
