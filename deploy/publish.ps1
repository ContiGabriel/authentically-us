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

    scp $archive.FullName $checksum "${remote}:~/"
    if ($LASTEXITCODE -ne 0) { throw 'Release upload failed.' }

    ssh -t $remote "sudo authentically-us-deploy ~/$($archive.Name)"
    if ($LASTEXITCODE -ne 0) { throw 'Server deployment failed. Check the output above.' }
} finally {
    Pop-Location
}
