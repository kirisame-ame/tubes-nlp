<#
  Render every slide of a .pptx to PNG using the locally installed Microsoft PowerPoint (COM).
  Usage:  powershell -File render_preview.ps1 -Pptx deck.pptx -OutDir preview [-Width 1280]
  Output: preview\slide-01.png, slide-02.png, ...
  Needs desktop PowerPoint. (No PowerPoint? use LibreOffice: soffice --headless --convert-to pdf deck.pptx)
#>
param(
  [Parameter(Mandatory = $true)][string]$Pptx,
  [Parameter(Mandatory = $true)][string]$OutDir,
  [int]$Width = 1280
)
$ErrorActionPreference = "Stop"
$Pptx = (Resolve-Path $Pptx).Path
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$OutDir = (Resolve-Path $OutDir).Path
Get-ChildItem $OutDir -Filter "slide-*.png" -ErrorAction SilentlyContinue | Remove-Item -Force

$app = New-Object -ComObject PowerPoint.Application
try {
  $pres = $app.Presentations.Open($Pptx, -1, 0, 0)   # ReadOnly, no title, no window
  $h = [int]($Width * $pres.PageSetup.SlideHeight / $pres.PageSetup.SlideWidth)
  $n = $pres.Slides.Count
  for ($i = 1; $i -le $n; $i++) {
    $f = Join-Path $OutDir ("slide-{0:D2}.png" -f $i)
    $pres.Slides.Item($i).Export($f, "PNG", $Width, $h)
  }
  $pres.Close()
  Write-Output "rendered $n slides to $OutDir"
} finally {
  $app.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
