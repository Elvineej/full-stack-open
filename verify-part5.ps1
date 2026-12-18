param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9._-]*$')]
    [string]$RunId,

    [switch]$FormOnly
)

$ErrorActionPreference = 'Stop'

$Root = $PSScriptRoot
$Frontend = Join-Path $Root 'part5/bloglist-frontend'
$E2E = Join-Path $Root 'part5/bloglist-e2e'
$Backend = Join-Path $Root 'part4/bloglist'

$LogRoot = Join-Path $Root ".verification/$RunId"
New-Item -ItemType Directory -Path $LogRoot | Out-Null

$StatusFile = Join-Path $LogRoot 'status.json'
$Results = New-Object System.Collections.Generic.List[object]

function Write-Status {
    param([string]$State, [string]$CurrentTask)

    $Status = [ordered]@{
        runId = $RunId
        pid = $PID
        state = $State
        currentTask = $CurrentTask
        updatedAt = (Get-Date).ToString('o')
        results = @($Results.ToArray())
    }

    $TemporaryFile = "$StatusFile.tmp"

    $Status |
        ConvertTo-Json -Depth 8 |
        Set-Content -LiteralPath $TemporaryFile -Encoding UTF8

    Move-Item -LiteralPath $TemporaryFile `
        -Destination $StatusFile -Force
}

function Invoke-Verification {
    param(
        [string]$Name,
        [string]$Directory,
        [string]$Command
    )

    Write-Status 'running' $Name

    $StartedAt = Get-Date
    $Stdout = Join-Path $LogRoot "$Name.stdout.log"
    $Stderr = Join-Path $LogRoot "$Name.stderr.log"
    $ExitCode = 1
    $Failure = $null

    try {
        $Process = Start-Process `
            -FilePath $env:ComSpec `
            -ArgumentList @('/d', '/c', $Command) `
            -WorkingDirectory $Directory `
            -RedirectStandardOutput $Stdout `
            -RedirectStandardError $Stderr `
            -NoNewWindow `
            -PassThru `
            -Wait

        $ExitCode = $Process.ExitCode
    }
    catch {
        $Failure = $_.Exception.Message
    }

    $Result = [ordered]@{
        name = $Name
        command = $Command
        exitCode = $ExitCode
        passed = ($ExitCode -eq 0)
        durationSeconds = [Math]::Round(
            ((Get-Date) - $StartedAt).TotalSeconds, 2
        )
        stdout = $Stdout
        stderr = $Stderr
        error = $Failure
    }

    $Results.Add($Result)

    Set-Content `
        -LiteralPath (Join-Path $LogRoot "$Name.exitcode") `
        -Value $ExitCode

    Write-Status 'running' $null
}

$PreviousCI = $env:CI
$PreviousTestUri = $env:TEST_MONGODB_URI
$PreviousSecret = $env:SECRET
try {
    Write-Status 'running' 'initialising'

    $env:CI = 'true'
    # Keep backend tests local and independent of any development credentials.
    $env:TEST_MONGODB_URI = 'mongodb://127.0.0.1:27018/fso_bloglist_test'
    $env:SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
    if ($LASTEXITCODE -ne 0 -or -not $env:SECRET) {
        throw 'Could not generate a temporary signing key'
    }

    Invoke-Verification `
        'vitest-form' `
        $Frontend `
        'npm test -- src/components/BlogForm.test.jsx --maxWorkers=1 --no-file-parallelism --reporter=verbose'

    if (-not $FormOnly) {
        Invoke-Verification `
            'vitest-full' `
            $Frontend `
            'npm test -- --maxWorkers=1 --no-file-parallelism --reporter=verbose'

        Invoke-Verification `
            'frontend-lint' `
            $Frontend `
            'npm run lint'

        Invoke-Verification `
            'frontend-build' `
            $Frontend `
            'npm run build'

        Invoke-Verification `
            'backend-regression' `
            $Backend `
            'npm test'

        Invoke-Verification `
            'playwright-discovery' `
            $E2E `
            'npm test -- --list'

        Invoke-Verification `
            'playwright-full' `
            $E2E `
            'npm test -- --workers=1 --reporter=list'
    }

    $Failed = @(
        $Results.ToArray() |
        Where-Object { -not $_.passed }
    )

    if ($Failed.Count -gt 0) {
        Write-Status 'failed' $null
        exit 1
    }

    Write-Status 'passed' $null
    exit 0
}
catch {
    Write-Status 'error' $_.Exception.Message
    exit 1
}
finally {
    $env:CI = $PreviousCI
    $env:TEST_MONGODB_URI = $PreviousTestUri
    $env:SECRET = $PreviousSecret
}
