$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (Test-Path .git) { throw 'Already initialized. Do not push to an existing repo without checking it.' }
$repo = Read-Host 'Paste the HTTPS link of your NEW EMPTY PRIVATE GitHub repo'
if ($repo -notmatch '^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(\.git)?$') { throw 'Invalid GitHub repository address' }
git init -b main
if ($LASTEXITCODE -ne 0) { throw 'git init failed' }
git config user.name "Liqa DZ"
git config user.email "dev@liqa.invalid"
git add .
git commit -m "Liqa CF2 Render gateway"
if ($LASTEXITCODE -ne 0) { throw 'git commit failed' }
git remote add origin $repo
git push -u origin main
if ($LASTEXITCODE -ne 0) { throw 'git push failed' }
Write-Host 'Uploaded successfully. Open Render > New > Web Service.'
