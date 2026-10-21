param([ValidateSet('install', 'enable', 'run', 'status', 'verify')][string]$Mode = 'status')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$wpCredential = Import-Clixml -LiteralPath (Join-Path $projectRoot '.wordpress-import.credentials.local.xml')
$savedEnvironment = @{}
foreach ($envName in @('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD')) {
    $savedEnvironment[$envName] = [Environment]::GetEnvironmentVariable($envName, 'Process')
}
try {
    [Environment]::SetEnvironmentVariable('WP_URL', 'https://mollydigital.manu-scholz.com', 'Process')
    [Environment]::SetEnvironmentVariable('WP_USERNAME', $wpCredential.UserName, 'Process')
    [Environment]::SetEnvironmentVariable('WP_APP_PASSWORD', $wpCredential.GetNetworkCredential().Password, 'Process')
    $nodeCommand = Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1
    & $nodeCommand.Source (Join-Path $PSScriptRoot 'wordpress-importer-admin.js') $Mode
    if ($LASTEXITCODE -ne 0) { throw "La operacion del importador fallo (codigo $LASTEXITCODE)." }
} finally {
    foreach ($envName in $savedEnvironment.Keys) { [Environment]::SetEnvironmentVariable($envName, $savedEnvironment[$envName], 'Process') }
    $wpCredential = $null
}
