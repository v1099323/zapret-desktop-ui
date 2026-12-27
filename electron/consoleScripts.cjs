function zapretConsoleNativeTypeScript() {
	return (
		`if (-not ('ZapretConsoleNative' -as [type])) { ` +
		`Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class ZapretConsoleNative { [DllImport("kernel32.dll")] public static extern bool FreeConsole(); [DllImport("kernel32.dll")] public static extern bool AttachConsole(uint processId); [DllImport("kernel32.dll")] public static extern IntPtr GetConsoleWindow(); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow); }' }`
	)
}

function hideZapretConsoleScript(root) {
	return (
		`${zapretConsoleNativeTypeScript()}; ` +
		`$consoleRoot = [IO.Path]::GetFullPath('${root}').TrimEnd('\\') + '\\'; ` +
		`$consoleDeadline = (Get-Date).AddSeconds(15); ` +
		`while ((Get-Date) -lt $consoleDeadline) { ` +
		`$consoleTarget = Get-CimInstance Win32_Process -Filter "Name='winws2.exe' OR Name='winws.exe'" | ` +
		`Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($consoleRoot, [StringComparison]::OrdinalIgnoreCase) } | ` +
		`Select-Object -First 1; ` +
		`if ($consoleTarget) { [void][ZapretConsoleNative]::FreeConsole(); ` +
		`if ([ZapretConsoleNative]::AttachConsole([uint32]$consoleTarget.ProcessId)) { ` +
		`$consoleHandle = [ZapretConsoleNative]::GetConsoleWindow(); ` +
		`if ($consoleHandle -ne [IntPtr]::Zero) { [void][ZapretConsoleNative]::ShowWindow($consoleHandle, 0) }; ` +
		`[void][ZapretConsoleNative]::FreeConsole() }; break }; ` +
		`Start-Sleep -Milliseconds 250 }`
	)
}

module.exports = { zapretConsoleNativeTypeScript, hideZapretConsoleScript }
