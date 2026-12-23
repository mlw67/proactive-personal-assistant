param([switch]$Remove)

$ErrorActionPreference = "Stop"
$startup = [Environment]::GetFolderPath("Startup")
$shortcutPath = Join-Path $startup "PersonalAgent-Mascot.lnk"

if ($Remove) {
    if (Test-Path -LiteralPath $shortcutPath) {
        Remove-Item -LiteralPath $shortcutPath
        Write-Host "Removed the Little Sprout startup shortcut."
    } else {
        Write-Host "The Little Sprout startup shortcut was not present."
    }
    exit 0
}

$start = Join-Path $PSScriptRoot "start.cmd"
if (-not (Test-Path -LiteralPath $start)) {
    throw "start.cmd was not found beside this script."
}
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $start
$shortcut.WorkingDirectory = $PSScriptRoot
$shortcut.WindowStyle = 7
$shortcut.Description = "Little Sprout - Personal Agent desktop mascot"
$shortcut.Save()
Write-Host "Installed. Little Sprout will start when you sign in."
Write-Host "To undo: powershell -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Remove"
