<#
Prevent committing .env files on Windows / PowerShell environment.
Enable hooks: git config core.hooksPath .githooks
#>
$staged = git diff --cached --name-only --no-renames
foreach ($f in $staged -split "\r?\n") {
    if ($f -match '(^|/)\.env($|\.)') {
        Write-Host "`nERROR: Attempt to commit .env or .env.* file detected. Secrets must not be committed.`n" -ForegroundColor Red
        Write-Host "If you need a template, use .env.example (tracked). To enable hooks run: git config core.hooksPath .githooks"
        exit 1
    }
}
exit 0
