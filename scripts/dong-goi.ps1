<#
.SYNOPSIS
  Đóng gói một mod Vạn Kiếp Tu Tiên vào dist/:
    - <id>.zip       : mod.yaml + main.js ở gốc ZIP (cài "Từ link" / "Từ tệp" trong game)
    - <id>.user.js   : bản userscript (Tampermonkey / Violentmonkey tự cập nhật)
    - <id>.meta.js   : chỉ phần header userscript (để tiện ích kiểm tra bản mới cho nhẹ)

.DESCRIPTION
  - Không tham số: giữ phiên bản, chỉ đóng gói lại.
  - -Version x.y.z: ghi phiên bản vào mod.yaml (version:) và main.js (var PHIEN_BAN = '...').
  - -TangBanVa: tự tăng số cuối (x.y.z -> x.y.z+1). Dùng trong GitHub Actions.
  - -TuGhiChu: nếu RELEASE_NOTES chưa có mục cho phiên bản hiện tại thì thêm mục "Cập nhật nhỏ".
  Chạy được trên Windows PowerShell 5.1 và PowerShell 7 (Linux trong GitHub Actions).

.EXAMPLE
  ./scripts/dong-goi.ps1                    # đóng gói lại van_tuong_dung_lo
  ./scripts/dong-goi.ps1 -Version 1.10.0    # nâng phiên bản rồi đóng gói
  ./scripts/dong-goi.ps1 -TangBanVa -TuGhiChu
#>
param(
  [string]$Mod = 'van_tuong_dung_lo',
  [string]$Version = '',
  [switch]$TangBanVa,
  [switch]$TuGhiChu,
  [switch]$Ky   # ký bản phát hành cho bộ tự cập nhật (cần khóa bí mật trên máy, xem scripts/ky.js)
)

$ErrorActionPreference = 'Stop'
$REPO = 'taivn-bean/van-kiep-tu-tien-mods'
$NHANH = 'main'
$TRANG_GAME = 'https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/*'

$goc = Split-Path -Parent $PSScriptRoot
$thuMuc = [IO.Path]::Combine($goc, 'mods', $Mod)
$yaml = [IO.Path]::Combine($thuMuc, 'mod.yaml')
$js = [IO.Path]::Combine($thuMuc, 'main.js')
$dist = [IO.Path]::Combine($goc, 'dist')
$zip = [IO.Path]::Combine($dist, "$Mod.zip")
$userJs = [IO.Path]::Combine($dist, "$Mod.user.js")
$metaJs = [IO.Path]::Combine($dist, "$Mod.meta.js")
$utf8 = New-Object System.Text.UTF8Encoding($false)   # UTF-8 không BOM

function Doc([string]$p) { [IO.File]::ReadAllText($p, $utf8) }
function Ghi([string]$p, [string]$t) { [IO.File]::WriteAllText($p, $t, $utf8) }
function TruongYaml([string]$nd, [string]$khoa) {
  $m = [regex]::Match($nd, "(?m)^${khoa}:\s*""?([^""\r\n]*)""?\s*$")
  if ($m.Success) { $m.Groups[1].Value.Trim() } else { '' }
}

if (-not (Test-Path $yaml)) { throw "Không thấy $yaml" }

# ---- Phiên bản ----
$verCu = TruongYaml (Doc $yaml) 'version'
if ($TangBanVa -and -not $Version) {
  if ($verCu -notmatch '^(\d+)\.(\d+)\.(\d+)$') { throw "Không tăng được phiên bản '$verCu' (cần dạng x.y.z)" }
  $Version = '{0}.{1}.{2}' -f $Matches[1], $Matches[2], ([int]$Matches[3] + 1)
}
if ($Version) {
  if ($Version -notmatch '^\d+\.\d+\.\d+$') { throw "Phiên bản phải dạng x.y.z, nhận '$Version'" }
  Ghi $yaml ([regex]::Replace((Doc $yaml), '(?m)^version:\s*.*$', "version: $Version"))
  if (Test-Path $js) {
    $nd = Doc $js
    # Chỉ thay DÒNG khai báo (đầu dòng), không đụng chuỗi có chữ "var PHIEN_BAN" ở chỗ khác trong mã.
    $mauKhai = '(?m)^([ \t]*)var PHIEN_BAN = ''[0-9.]*'';'
    if ($nd -match $mauKhai) { Ghi $js ([regex]::Replace($nd, $mauKhai, ('${1}var PHIEN_BAN = ''' + $Version + ''';'))) }
  }
  Write-Host "Phiên bản: $verCu -> $Version"
}
$ver = TruongYaml (Doc $yaml) 'version'

# ---- Release note ----
if (Test-Path $js) {
  $nd = Doc $js
  if (($nd -match 'var RELEASE_NOTES = \[') -and ($nd -notmatch "ban: '$([regex]::Escape($ver))'")) {
    if ($TuGhiChu) {
      $muc = "var RELEASE_NOTES = [`n    { ban: '$ver', muc: [`n      'Cập nhật nhỏ, sửa lỗi.'`n    ] },"
      Ghi $js ([regex]::Replace($nd, 'var RELEASE_NOTES = \[', $muc, 1))
      Write-Host "Đã thêm release note tự động cho $ver"
    } else {
      Write-Warning "main.js chưa có mục release note cho $ver (RELEASE_NOTES)."
    }
  }
}

# ---- Kiểm tra ----
if ((Test-Path $js) -and (Get-Command node -ErrorAction SilentlyContinue)) {
  & node --check $js
  if ($LASTEXITCODE -ne 0) { throw "main.js lỗi cú pháp, dừng đóng gói." }
}
if (Test-Path $js) {
  $mJs = [regex]::Match((Doc $js), '(?m)^[ \t]*var PHIEN_BAN = ''([0-9.]*)'';')
  if ($mJs.Success -and $mJs.Groups[1].Value -ne $ver) {
    throw "Phiên bản lệch: mod.yaml=$ver, main.js=$($mJs.Groups[1].Value). Chạy lại với -Version."
  }
}

New-Item -ItemType Directory -Force $dist | Out-Null

# ---- Thu gọn (mod.yaml có dòng "# dong-goi: thu-gon") ----
# Mã nguồn trong mods/<id>/ giữ nguyên dạng đọc được; chỉ bản trong dist/ (ZIP, userscript) là bản thu gọn.
$jsGoi = $js
$thuMucTam = [IO.Path]::Combine($dist, "$Mod.thu-gon")
if ((Test-Path $js) -and ((Doc $yaml) -match '(?m)^#\s*dong-goi:\s*thu-gon\s*$')) {
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Cần Node.js để thu gọn main.js." }
  if (-not (Test-Path ([IO.Path]::Combine($goc, 'node_modules', 'terser')))) { throw "Chưa cài terser: chạy 'npm ci' ở gốc repo." }
  New-Item -ItemType Directory -Force $thuMucTam | Out-Null
  $jsGoi = [IO.Path]::Combine($thuMucTam, 'main.js')
  & node ([IO.Path]::Combine($goc, 'scripts', 'thu-gon.js')) $js $jsGoi "$Mod v$ver - source: https://github.com/$REPO/tree/$NHANH/mods/$Mod"
  if ($LASTEXITCODE -ne 0) { throw "Thu gọn thất bại." }
  & node --check $jsGoi
  if ($LASTEXITCODE -ne 0) { throw "Bản thu gọn lỗi cú pháp." }
}

# ---- ZIP ----
# Windows và Linux nén ra byte khác nhau dù nội dung y hệt. Nén ra file tạm, nếu nội dung bên trong
# trùng ZIP cũ thì giữ ZIP cũ, để không sinh commit thừa (nhất là commit của GitHub Actions).
Add-Type -AssemblyName System.IO.Compression.FileSystem
function DauVanZip([string]$p) {
  $z = [System.IO.Compression.ZipFile]::OpenRead($p)
  try {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    ($z.Entries | Sort-Object FullName | ForEach-Object {
      $s = $_.Open(); $ms = New-Object IO.MemoryStream
      try { $s.CopyTo($ms) } finally { $s.Dispose() }
      $_.FullName + ':' + [BitConverter]::ToString($sha.ComputeHash($ms.ToArray()))
    }) -join '|'
  } finally { $z.Dispose() }
}
$tep = @($yaml)
if (Test-Path $js) { $tep += $jsGoi }
$zipTam = [IO.Path]::Combine($dist, "$Mod.tmp.zip")
if (Test-Path $zipTam) { Remove-Item $zipTam -Confirm:$false }
Compress-Archive -Path $tep -DestinationPath $zipTam
if ((Test-Path $zip) -and ((DauVanZip $zip) -eq (DauVanZip $zipTam))) {
  Remove-Item $zipTam -Confirm:$false
  Write-Host "ZIP không đổi nội dung, giữ file cũ."
} else {
  if (Test-Path $zip) { Remove-Item $zip -Confirm:$false }
  Move-Item $zipTam $zip
}

# ---- Userscript ----
if (Test-Path $js) {
  $ndYaml = Doc $yaml
  $ten = TruongYaml $ndYaml 'name'
  $tacGia = TruongYaml $ndYaml 'author'
  $raw = "https://raw.githubusercontent.com/$REPO/$NHANH/dist"
  $header = @(
    '// ==UserScript==',
    "// @name         $ten (mod Vạn Kiếp Tu Tiên)",
    "// @namespace    https://github.com/$REPO",
    "// @version      $ver",
    "// @description  Mod $ten cho game Vạn Kiếp Tu Tiên. Tự cập nhật qua Tampermonkey / Violentmonkey.",
    "// @author       $tacGia",
    "// @homepageURL  https://github.com/$REPO",
    "// @match        $TRANG_GAME",
    '// @run-at       document-start',
    '// @grant        none',
    "// @updateURL    $raw/$Mod.meta.js",
    "// @downloadURL  $raw/$Mod.user.js",
    '// ==/UserScript=='
  ) -join "`n"
  Ghi $metaJs ($header + "`n")
  Ghi $userJs ($header + "`n`n" + (Doc $jsGoi))
}

# ---- Báo cáo ----
Add-Type -AssemblyName System.IO.Compression.FileSystem
$z = [System.IO.Compression.ZipFile]::OpenRead($zip)
try {
  Write-Host "Đã đóng gói $Mod v$ver"
  $z.Entries | ForEach-Object { Write-Host ("  zip: {0}  {1} byte" -f $_.FullName, $_.Length) }
} finally { $z.Dispose() }
if (Test-Path $userJs) { Write-Host ("  userscript: dist/$Mod.user.js  {0} byte" -f (Get-Item $userJs).Length) }
if (Test-Path $thuMucTam) { Remove-Item $thuMucTam -Recurse -Force -Confirm:$false }

# ---- Ký cho bộ tự cập nhật ----
if ($Ky) {
  & node ([IO.Path]::Combine($goc, 'scripts', 'ky.js')) $Mod
  if ($LASTEXITCODE -ne 0) { throw "Ký thất bại." }
}
