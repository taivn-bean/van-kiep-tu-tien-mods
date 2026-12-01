<#
.SYNOPSIS
  Đóng gói một mod Vạn Kiếp Tu Tiên thành dist/<id>.zip (mod.yaml + main.js ở gốc ZIP).

.DESCRIPTION
  - Không truyền -Version: giữ nguyên phiên bản, chỉ đóng gói lại.
  - Truyền -Version x.y.z: ghi phiên bản mới vào mod.yaml (version:) và main.js (var PHIEN_BAN = '...')
    rồi mới đóng gói. Nhớ thêm mục release note cho phiên bản đó trong main.js (RELEASE_NOTES).
  Sau khi đóng gói: commit và đẩy lên GitHub, người chơi bấm "Kiểm bản mới" trong màn Mods.

.EXAMPLE
  ./scripts/dong-goi.ps1                       # đóng gói lại van_tuong_dung_lo
  ./scripts/dong-goi.ps1 -Version 1.9.2        # nâng phiên bản rồi đóng gói
  ./scripts/dong-goi.ps1 -Mod ten_mod_khac     # mod khác trong thư mục mods/
#>
param(
  [string]$Mod = 'van_tuong_dung_lo',
  [string]$Version = ''
)

$ErrorActionPreference = 'Stop'
$goc = Split-Path -Parent $PSScriptRoot
$thuMuc = Join-Path $goc "mods\$Mod"
$yaml = Join-Path $thuMuc 'mod.yaml'
$js = Join-Path $thuMuc 'main.js'
$dist = Join-Path $goc 'dist'
$zip = Join-Path $dist "$Mod.zip"
$utf8 = New-Object System.Text.UTF8Encoding($false)   # UTF-8 không BOM

if (-not (Test-Path $yaml)) { throw "Không thấy $yaml" }

if ($Version) {
  if ($Version -notmatch '^\d+\.\d+\.\d+$') { throw "Phiên bản phải dạng x.y.z, nhận '$Version'" }
  $nd = [IO.File]::ReadAllText($yaml, $utf8)
  $nd = [regex]::Replace($nd, '(?m)^version:\s*.*$', "version: $Version")
  [IO.File]::WriteAllText($yaml, $nd, $utf8)
  if (Test-Path $js) {
    $ndJs = [IO.File]::ReadAllText($js, $utf8)
    if ($ndJs -match "var PHIEN_BAN = '") {
      $ndJs = [regex]::Replace($ndJs, "var PHIEN_BAN = '[^']*';", "var PHIEN_BAN = '$Version';")
      [IO.File]::WriteAllText($js, $ndJs, $utf8)
    }
    if ($ndJs -notmatch "ban: '$([regex]::Escape($Version))'") {
      Write-Warning "main.js chưa có mục release note cho $Version (RELEASE_NOTES)."
    }
  }
  Write-Host "Đã đặt phiên bản $Version"
}

# Kiểm tra cú pháp main.js nếu máy có Node.
if ((Test-Path $js) -and (Get-Command node -ErrorAction SilentlyContinue)) {
  & node --check $js
  if ($LASTEXITCODE -ne 0) { throw "main.js lỗi cú pháp, dừng đóng gói." }
}

# Phiên bản trong mod.yaml và main.js phải khớp.
$verYaml = ([regex]::Match([IO.File]::ReadAllText($yaml, $utf8), '(?m)^version:\s*"?([^"\r\n]+)"?')).Groups[1].Value.Trim()
if (Test-Path $js) {
  $mJs = [regex]::Match([IO.File]::ReadAllText($js, $utf8), "var PHIEN_BAN = '([^']*)';")
  if ($mJs.Success -and $mJs.Groups[1].Value -ne $verYaml) {
    throw "Phiên bản lệch: mod.yaml=$verYaml, main.js=$($mJs.Groups[1].Value). Chạy lại với -Version."
  }
}

New-Item -ItemType Directory -Force $dist | Out-Null
if (Test-Path $zip) { Remove-Item $zip -Confirm:$false }
$tep = @($yaml)
if (Test-Path $js) { $tep += $js }
Compress-Archive -Path $tep -DestinationPath $zip

Add-Type -AssemblyName System.IO.Compression.FileSystem
$z = [System.IO.Compression.ZipFile]::OpenRead($zip)
try {
  Write-Host "Đã đóng gói $Mod v$verYaml -> dist\$Mod.zip"
  $z.Entries | ForEach-Object { Write-Host ("  {0}  {1} byte" -f $_.FullName, $_.Length) }
} finally { $z.Dispose() }
