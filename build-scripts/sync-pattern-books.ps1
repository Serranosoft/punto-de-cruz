param(
    [ValidateRange(1, 100)]
    [int]$Limit = 2,
    [ValidateSet('auto', 'halloween', 'christmas', 'all')]
    [string]$Theme = 'auto',
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$credentialFile = Join-Path $projectRoot '.wordpress-import.credentials.local.xml'
if (-not (Test-Path -LiteralPath $credentialFile)) {
    throw 'No se encuentra la credencial cifrada local de WordPress.'
}

# Windows DPAPI binds the encrypted password to the Windows user and machine.
$wpCredential = Import-Clixml -LiteralPath $credentialFile
if ($wpCredential -isnot [System.Management.Automation.PSCredential]) {
    throw 'El archivo local no contiene una credencial valida de WordPress.'
}

$previousEnvironment = @{}
foreach ($envName in @('WP_URL', 'WP_USERNAME', 'WP_APP_PASSWORD')) {
    $previousEnvironment[$envName] = [Environment]::GetEnvironmentVariable($envName, 'Process')
}

try {
    [Environment]::SetEnvironmentVariable('WP_URL', 'https://mollydigital.manu-scholz.com', 'Process')
    [Environment]::SetEnvironmentVariable('WP_USERNAME', $wpCredential.UserName, 'Process')
    [Environment]::SetEnvironmentVariable('WP_APP_PASSWORD', $wpCredential.GetNetworkCredential().Password, 'Process')
    $nodeCommand = Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1
    $scriptArguments = @((Join-Path $PSScriptRoot 'sync-pattern-books.js'), '--limit', [string]$Limit, '--theme', $Theme)
    if ($DryRun) { $scriptArguments += '--dry-run' }
    & $nodeCommand.Source @scriptArguments
    if ($LASTEXITCODE -ne 0) { throw "La sincronizacion de libros fallo (codigo $LASTEXITCODE)." }
}
finally {
    foreach ($envName in $previousEnvironment.Keys) {
        [Environment]::SetEnvironmentVariable($envName, $previousEnvironment[$envName], 'Process')
    }
    $wpCredential = $null
}
