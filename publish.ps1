[CmdletBinding()]
param([switch]$CheckOnly, [switch]$NonInteractive)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$RepoPath = $PSScriptRoot
$RepositoryUrl = 'https://github.com/yinghua-zhou/yinghua-zhou.github.io.git'
$SiteUrl = 'https://yinghua-zhou.github.io/'
$VersionFile = Join-Path $RepoPath 'site-version.txt'
$PublishFiles = @(
    'index.html', 'styles.css', 'main.js', 'profile.js', 'assets',
    'README.md', '.gitignore', '.nojekyll', 'publish.ps1',
    '一键更新主页.cmd', 'site-version.txt'
)
$PublishLock = $null
$PreviousDirectory = Get-Location
$PreviousTerminalPrompt = $env:GIT_TERMINAL_PROMPT
$PreviousGcmInteractive = $env:GCM_INTERACTIVE

function Find-Git {
    $command = Get-Command git.exe -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    $candidates = @(
        "$env:ProgramFiles\Git\cmd\git.exe",
        "${env:ProgramFiles(x86)}\Git\cmd\git.exe",
        "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe"
    )
    if (Get-Command Get-AppxPackage -ErrorAction SilentlyContinue) {
        $packages = @(Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' -ErrorAction SilentlyContinue)
        foreach ($package in ($packages | Sort-Object Version -Descending)) {
            $candidates += Join-Path $package.InstallLocation 'dependencies\native\git\cmd\git.exe'
        }
    }
    foreach ($candidate in $candidates) {
        if (Test-Path -LiteralPath $candidate -PathType Leaf) { return $candidate }
    }
    throw '未找到 Git。请安装 Git for Windows：https://git-scm.com/download/win，然后重新运行。'
}

function Run-Git {
    param([string[]]$GitArguments, [switch]$Quiet)
    # Windows PowerShell wraps native stderr as ErrorRecord; retain Git's exit code.
    $savedPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $output = @(& $script:Git -C $RepoPath @GitArguments 2>&1 | ForEach-Object { $_.ToString() })
        $code = $LASTEXITCODE
    }
    finally { $ErrorActionPreference = $savedPreference }
    if ($code -ne 0) {
        throw (($output -join [Environment]::NewLine) + "`nGit 操作未完成（退出码 $code）。本地文件仍然保留。")
    }
    if ($Quiet) { return $output }
    foreach ($line in $output) { Write-Host $line }
}

function Test-PublishPath {
    param([string]$Path)
    return ($PublishFiles -contains $Path) -or $Path.StartsWith('assets/', [StringComparison]::Ordinal)
}

function Write-Version {
    [IO.File]::WriteAllText($VersionFile, [Guid]::NewGuid().ToString('N') + "`n", (New-Object Text.UTF8Encoding($false)))
    Run-Git -GitArguments @('add', '--', 'site-version.txt')
}

function Wait-ForWebsite {
    param([string]$ExpectedVersion)
    Write-Host "`n文件已上传，正在等待 GitHub Pages 更新（最多 3 分钟）……" -ForegroundColor Cyan
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $deadline = [DateTime]::UtcNow.AddMinutes(3)
    while ([DateTime]::UtcNow -lt $deadline) {
        try {
            $uri = $SiteUrl + 'site-version.txt?check=' + [Guid]::NewGuid().ToString('N')
            $response = Invoke-WebRequest -UseBasicParsing -Uri $uri -Headers @{ 'Cache-Control' = 'no-cache' } -TimeoutSec 15
            if ($response.StatusCode -eq 200 -and $response.Content.Trim() -eq $ExpectedVersion) {
                Write-Host "`n更新已上线：$SiteUrl" -ForegroundColor Green
                return
            }
        }
        catch { # The previous deployment may briefly return 404 or an old version.
        }
        Start-Sleep -Seconds 5
    }
    Write-Host "`n文件已上传成功，但暂时未确认部署完成。" -ForegroundColor Yellow
    Write-Host '请稍后访问主页，或查看 https://github.com/yinghua-zhou/yinghua-zhou.github.io/actions'
    Write-Host '如果浏览器仍显示旧内容，可按 Ctrl+F5 刷新。'
}

try {
    Set-Location -LiteralPath $RepoPath
    if ($NonInteractive) {
        $env:GIT_TERMINAL_PROMPT = '0'
        $env:GCM_INTERACTIVE = 'Never'
    }
    $script:Git = Find-Git
    if (-not (Test-Path -LiteralPath (Join-Path $RepoPath '.git') -PathType Container)) {
        throw '当前文件夹尚未连接仓库，请让 Codex 重新连接后再运行。'
    }
    try {
        $PublishLock = [IO.File]::Open((Join-Path $RepoPath '.git\one-click-publish.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    }
    catch { throw '已有更新程序在运行。请等待上一个窗口结束。' }
    Write-Host '周应华 Harry · 一键更新主页' -ForegroundColor Cyan
    Write-Host "网址：$SiteUrl`n"
    $branch = (Run-Git -GitArguments @('branch', '--show-current') -Quiet) -join ''
    if ($branch -ne 'main') { throw '当前不是 main 分支，请切回 main 后再运行。' }
    $remote = (Run-Git -GitArguments @('remote', 'get-url', '--push', 'origin') -Quiet) -join ''
    if ($remote -ne $RepositoryUrl) { throw '仓库地址与主页仓库不一致，本次未上传。请检查 origin 设置。' }
    foreach ($state in @('MERGE_HEAD', 'rebase-merge', 'rebase-apply', 'CHERRY_PICK_HEAD', 'REVERT_HEAD')) {
        if (Test-Path -LiteralPath (Join-Path $RepoPath ".git\$state")) {
            throw 'Git 中还有未完成的合并或变更操作，请先处理完毕再更新主页。'
        }
    }
    foreach ($required in @('index.html', 'styles.css', 'main.js', 'profile.js', 'assets/portrait.jpg', 'assets/favicon.svg', '.nojekyll')) {
        if (-not (Test-Path -LiteralPath (Join-Path $RepoPath $required) -PathType Leaf)) {
            throw "缺少主页文件：$required。请恢复文件后再运行。"
        }
    }
    $staged = @(Run-Git -GitArguments @('-c', 'core.quotepath=false', 'diff', '--cached', '--name-only') -Quiet)
    foreach ($path in $staged) {
        if (-not (Test-PublishPath $path)) { throw "暂存区含有主页范围之外的文件：$path。请先取消暂存该文件，再运行更新。" }
    }
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    if ($node) {
        foreach ($javascript in @('profile.js', 'main.js')) {
            & $node.Source --check (Join-Path $RepoPath $javascript)
            if ($LASTEXITCODE -ne 0) { throw "$javascript 有语法错误，请修改后再上传。" }
        }
    }
    if ($CheckOnly) {
        Write-Host '检查通过：仓库、分支、文件和 Git 均可用。此模式不会提交或上传。' -ForegroundColor Green
        Write-Host "Git：$script:Git"
        exit 0
    }
    Write-Host '[1/4] 检查 GitHub 仓库的最新状态……'
    Run-Git -GitArguments @('fetch', '--no-tags', 'origin', 'main')
    Write-Host '[2/4] 保存本地修改……'
    $tracked = @(Run-Git -GitArguments @('-c', 'core.quotepath=false', 'ls-files') -Quiet)
    $paths = @($PublishFiles | Where-Object { (Test-Path -LiteralPath (Join-Path $RepoPath $_)) -or ($tracked -contains $_) })
    Run-Git -GitArguments (@('add', '--all', '--') + $paths)
    $changes = @(Run-Git -GitArguments @('diff', '--cached', '--name-only') -Quiet)
    if ($changes.Count -gt 0) {
        Write-Version
        Run-Git -GitArguments @('commit', '-m', ('Update homepage ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')))
    }
    $behind = [int]((Run-Git -GitArguments @('rev-list', '--count', 'HEAD..origin/main') -Quiet) -join '')
    if ($behind -gt 0) {
        Write-Host '发现 GitHub 上的更新，正在合并……'
        try { Run-Git -GitArguments @('merge', '--no-edit', 'origin/main') }
        catch {
            if (Test-Path -LiteralPath (Join-Path $RepoPath '.git\MERGE_HEAD')) { Run-Git -GitArguments @('merge', '--abort') }
            throw '本地和 GitHub 的修改无法自动合并，本次未上传；本地修改已保存。请把此情况告诉 Codex 处理。'
        }
    }
    $ahead = [int]((Run-Git -GitArguments @('rev-list', '--count', 'origin/main..HEAD') -Quiet) -join '')
    if ($ahead -gt 0) {
        $head = (Run-Git -GitArguments @('rev-parse', 'HEAD') -Quiet) -join ''
        $versionCommit = (Run-Git -GitArguments @('log', '-1', '--format=%H', '--', 'site-version.txt') -Quiet) -join ''
        if ($versionCommit -ne $head -or -not (Test-Path -LiteralPath $VersionFile)) {
            Write-Version
            Run-Git -GitArguments @('commit', '-m', 'Record homepage deployment version')
        }
        Write-Host '[3/4] 上传至 GitHub；首次使用时请完成 GitHub 登录授权……'
        Run-Git -GitArguments @('push', 'origin', 'HEAD:main')
    }
    else { Write-Host '[3/4] 没有新的修改，本地与 GitHub 已同步。' }
    Write-Host '[4/4] 检查公开网页……'
    if (Test-Path -LiteralPath $VersionFile -PathType Leaf) {
        Wait-ForWebsite -ExpectedVersion ([IO.File]::ReadAllText($VersionFile).Trim())
    }
    else { Write-Host "主页地址：$SiteUrl" -ForegroundColor Green }
    exit 0
}
catch {
    Write-Host "`n更新未完成：" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host "`n解决上述问题后，再双击“一键更新主页.cmd”即可重试。"
    exit 1
}
finally {
    if ($PublishLock) { $PublishLock.Dispose() }
    $env:GIT_TERMINAL_PROMPT = $PreviousTerminalPrompt
    $env:GCM_INTERACTIVE = $PreviousGcmInteractive
    Set-Location -LiteralPath $PreviousDirectory
}
