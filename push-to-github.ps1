# AIDE - Push to GitHub Script
# Run this script AFTER installing Git

Write-Host "🚀 Pushing AIDE to GitHub..." -ForegroundColor Cyan
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git first:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "2. Install with default settings" -ForegroundColor Yellow
    Write-Host "3. Restart PowerShell" -ForegroundColor Yellow
    Write-Host "4. Run this script again" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "📁 Current directory: $(Get-Location)" -ForegroundColor Cyan
Write-Host ""

# Step 1: Initialize git (if not already)
if (-not (Test-Path .git)) {
    Write-Host "📦 Initializing git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Git initialized" -ForegroundColor Green
} else {
    Write-Host "✅ Git already initialized" -ForegroundColor Green
}

Write-Host ""

# Step 2: Add all files
Write-Host "📝 Adding files to git..." -ForegroundColor Yellow
git add .
Write-Host "✅ Files added" -ForegroundColor Green

Write-Host ""

# Step 3: Check status
Write-Host "📋 Checking what will be committed..." -ForegroundColor Yellow
$status = git status --short
if ($status) {
    Write-Host "Files to be committed:" -ForegroundColor Cyan
    git status --short | ForEach-Object { Write-Host "  $_" }
    
    # Check if .env is in the list (it shouldn't be)
    $envFiles = git status --short | Select-String "\.env"
    if ($envFiles) {
        Write-Host ""
        Write-Host "⚠️  WARNING: .env file detected! This should NOT be committed!" -ForegroundColor Red
        Write-Host "Press Ctrl+C to cancel, or Enter to continue anyway..."
        Read-Host
    } else {
        Write-Host ""
        Write-Host "✅ .env file is properly excluded (good!)" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  No changes to commit. Files may already be committed." -ForegroundColor Yellow
}

Write-Host ""

# Step 4: Commit
Write-Host "💾 Creating commit..." -ForegroundColor Yellow
try {
    git commit -m "Initial commit: AI-powered financial assistant for students"
    Write-Host "✅ Commit created" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Commit may have failed or nothing to commit" -ForegroundColor Yellow
}

Write-Host ""

# Step 5: Add remote (remove if exists first)
Write-Host "🔗 Setting up GitHub remote..." -ForegroundColor Yellow
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "Remote already exists: $existingRemote" -ForegroundColor Cyan
    $update = Read-Host "Update to https://github.com/ghany-jr/AIDE-AI.git? (y/n)"
    if ($update -eq 'y') {
        git remote set-url origin https://github.com/ghany-jr/AIDE-AI.git
        Write-Host "✅ Remote updated" -ForegroundColor Green
    }
} else {
    git remote add origin https://github.com/ghany-jr/AIDE-AI.git
    Write-Host "✅ Remote added" -ForegroundColor Green
}

Write-Host ""

# Step 6: Set main branch
Write-Host "🌿 Setting main branch..." -ForegroundColor Yellow
git branch -M main
Write-Host "✅ Branch set to main" -ForegroundColor Green

Write-Host ""
Write-Host "🚀 Ready to push!" -ForegroundColor Cyan
Write-Host ""
Write-Host "When you run 'git push', GitHub will ask for:" -ForegroundColor Yellow
Write-Host "  Username: ghany-jr" -ForegroundColor White
Write-Host "  Password: Use a Personal Access Token (not your GitHub password)" -ForegroundColor White
Write-Host ""
Write-Host "Create token at: https://github.com/settings/tokens" -ForegroundColor Cyan
Write-Host "  - Select 'repo' scope" -ForegroundColor White
Write-Host ""
$push = Read-Host "Push to GitHub now? (y/n)"

if ($push -eq 'y') {
    Write-Host ""
    Write-Host "📤 Pushing to GitHub..." -ForegroundColor Yellow
    Write-Host "(You'll be prompted for credentials)" -ForegroundColor Cyan
    Write-Host ""
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "🎉 SUCCESS! Your code is now on GitHub!" -ForegroundColor Green
        Write-Host "View it at: https://github.com/ghany-jr/AIDE-AI" -ForegroundColor Cyan
    } else {
        Write-Host ""
        Write-Host "❌ Push failed. Check the error above." -ForegroundColor Red
        Write-Host "Common issues:" -ForegroundColor Yellow
        Write-Host "  - Authentication failed: Use Personal Access Token" -ForegroundColor White
        Write-Host "  - Repository not found: Check the URL" -ForegroundColor White
        Write-Host "  - Network error: Check your internet connection" -ForegroundColor White
    }
} else {
    Write-Host ""
    Write-Host "⏸️  Skipped push. Run 'git push -u origin main' when ready." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Done! 🎉" -ForegroundColor Green

