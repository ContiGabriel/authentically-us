[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidatePattern('^[a-zA-Z0-9][a-zA-Z0-9.-]*$')]
    [string]$Server,

    [Parameter(Mandatory)]
    [ValidatePattern('^[a-z_][a-z0-9_-]*$')]
    [string]$User
)

$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $nodeVersion = & node --version 2>$null
    if ($LASTEXITCODE -ne 0 -and $env:NVM_HOME) {
        $installed = Get-ChildItem (Join-Path $env:NVM_HOME 'installs') -Directory -Filter 'v26.*' |
            Where-Object { Test-Path (Join-Path $_.FullName 'node.exe') } |
            Sort-Object { [version]$_.Name.TrimStart('v') } -Descending | Select-Object -First 1
        if ($installed) {
            $env:Path = "$($installed.FullName);$env:Path"
            $nodeVersion = & node --version
        }
    }
    if ($LASTEXITCODE -ne 0 -or !$nodeVersion) { throw 'Install or activate Node.js 26 LTS before publishing.' }

    $sshOptions = @('-o', 'StrictHostKeyChecking=yes')
    if ($Server -eq '77.68.5.243' -and (Test-Path 'releases/fasthosts_known_hosts')) {
        $sshOptions += @('-o', 'UserKnownHostsFile=releases/fasthosts_known_hosts')
    }
    pnpm lint:check
    if ($LASTEXITCODE -ne 0) { throw 'Lint failed. Deployment stopped.' }
    pnpm audit --prod --audit-level=high
    if ($LASTEXITCODE -ne 0) { throw 'Production dependency security audit failed. Deployment stopped.' }

    pnpm test:coverage
    if ($LASTEXITCODE -ne 0) { throw 'Tests failed. Deployment stopped.' }

    $previous = @(Get-ChildItem -Path releases -Filter '*.tar.gz' -File -ErrorAction SilentlyContinue | ForEach-Object FullName)
    node scripts/package-release.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Release packaging failed.' }

    $created = @(Get-ChildItem -Path releases -Filter '*.tar.gz' -File | Where-Object { $_.FullName -notin $previous })
    if ($created.Count -ne 1) { throw 'Could not identify the newly created release.' }
    $archive = $created[0]
    $checksum = $archive.FullName + '.sha256'
    $remote = "${User}@${Server}"

    scp @sshOptions $archive.FullName $checksum deploy/deploy.sh "${remote}:~/"
    if ($LASTEXITCODE -ne 0) { throw 'Release upload failed.' }

    $deploy = "bash ~/deploy.sh ~/$($archive.Name)"
    if ($User -ne 'root') { $deploy = "sudo $deploy" }
    ssh @sshOptions -t $remote $deploy
    if ($LASTEXITCODE -ne 0) { throw 'Server deployment failed. Check the output above.' }
} finally {
    Pop-Location
}
