param(
    [ValidateSet('chrome', 'edge')]
    [string]$Device = 'chrome'
)

$ErrorActionPreference = 'Stop'
$flutterDir = $PSScriptRoot
$root = Split-Path -Parent $flutterDir
$localFlutter = Join-Path $root 'tmp\flutter-sdk\bin\flutter.bat'

$globalFlutter = Get-Command flutter -ErrorAction SilentlyContinue
if ($globalFlutter) {
    $flutterCmd = $globalFlutter.Source
} elseif (Test-Path -LiteralPath $localFlutter) {
    $flutterCmd = $localFlutter

    # Ensure working mirrors are used when Google/pub.dev endpoints stall or fail.
    if (-not $env:FLUTTER_STORAGE_BASE_URL) {
        & curl.exe -fsI --connect-timeout 4 -m 5 "https://storage.googleapis.com/flutter_infra_release/releases/releases_windows.json" *> $null
        if ($LASTEXITCODE -ne 0) {
            $env:FLUTTER_STORAGE_BASE_URL = 'https://storage.flutter-io.cn'
        }
    }
    if (-not $env:PUB_HOSTED_URL) {
        foreach ($pubMirror in @(
            'https://mirrors.cloud.tencent.com/dart-pub',
            'https://mirror.sjtu.edu.cn/dart-pub',
            'https://mirrors.tuna.tsinghua.edu.cn/dart-pub'
        )) {
            & curl.exe -fsL -o NUL --connect-timeout 5 -m 12 "$pubMirror/api/packages/shared_preferences" *> $null
            if ($LASTEXITCODE -eq 0) {
                $env:PUB_HOSTED_URL = $pubMirror
                Write-Host "Using Pub mirror: $pubMirror"
                break
            }
        }
    }

    $cache = Join-Path $root 'tmp\flutter-sdk\bin\cache'
    $dartExe = Join-Path $cache 'dart-sdk\bin\dart.exe'
    if (-not (Test-Path -LiteralPath $dartExe)) {
        $eng = (Get-Content -LiteralPath (Join-Path $cache 'engine.stamp') -Raw).Trim()
        $zip = Join-Path $cache 'dart-sdk-windows-x64.zip'
        $base = if ($env:FLUTTER_STORAGE_BASE_URL) { $env:FLUTTER_STORAGE_BASE_URL } else { 'https://storage.googleapis.com' }
        $url = "$base/flutter_infra_release/flutter/$eng/dart-sdk-windows-x64.zip"

        Remove-Item (Join-Path $cache 'BIT*.tmp'), (Join-Path $cache 'flutter.bat.lock'), (Join-Path $cache 'dart-sdk.tmp') -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host "Downloading Dart SDK from $url ..."
        & curl.exe -fL -C - --retry 5 -o $zip $url
        if ($LASTEXITCODE -ne 0) { throw 'Failed to download Dart SDK.' }

        Write-Host 'Extracting Dart SDK...'
        & "$env:SystemRoot\System32\tar.exe" -xf $zip -C $cache
        if ($LASTEXITCODE -ne 0) { throw 'Failed to extract Dart SDK.' }
        Remove-Item -LiteralPath $zip -Force
        $eng | Out-File -LiteralPath (Join-Path $cache 'engine-dart-sdk.stamp') -Encoding ASCII
    }
} else {
    throw 'Flutter SDK not found in PATH or tmp\flutter-sdk.'
}

Push-Location $flutterDir
try {
    & $flutterCmd pub get
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    & $flutterCmd analyze
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    & $flutterCmd test
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    & $flutterCmd run -d $Device
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
