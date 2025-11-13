# How to Push Your Project to GitHub

## Step 1: Install Git (if not already installed)

If you don't have Git installed:
1. Download from: https://git-scm.com/download/win
2. Install with default settings
3. Restart your terminal/PowerShell

## Step 2: Create a GitHub Repository

1. Go to https://github.com and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository name: `aide` (or any name you prefer)
4. Description: "AI-Powered Financial Assistant for Students"
5. Choose **Public** or **Private**
6. **DO NOT** check "Initialize with README" (you already have one)
7. Click **"Create repository"**

## Step 3: Initialize Git and Push (in your project folder)

Open PowerShell/Terminal in your project folder (`C:\Users\beryl\Downloads\aide`) and run:

```bash
# 1. Initialize git (if not already done)
git init

# 2. Add all files (except those in .gitignore)
git add .

# 3. Check what will be committed (verify .env is NOT listed)
git status

# 4. Make your first commit
git commit -m "Initial commit: AI-powered financial assistant"

# 5. Add your GitHub repository as remote
git remote add origin https://github.com/ghany-jr/AIDE-AI.git

# 6. Rename default branch to main (if needed)
git branch -M main

# 7. Push to GitHub
git push -u origin main
```

## Step 4: Verify Your Push

1. Go to your GitHub repository page
2. You should see all your files
3. **VERIFY**: `.env` file should NOT be visible (it's in .gitignore)

## ⚠️ Security Checklist Before Pushing

- [ ] `.env` file is NOT in the repository (check with `git status`)
- [ ] Firebase keys are visible (this is OK - they're public keys)
- [ ] Gemini API key is in `.env` (safe - won't be committed)
- [ ] No passwords or secrets in code files

## Troubleshooting

### If you get "fatal: not a git repository"
```bash
git init
```

### If you get authentication errors
GitHub requires authentication. Options:
1. **Personal Access Token** (recommended):
   - GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Generate new token with `repo` permissions
   - Use token as password when pushing

2. **GitHub CLI**:
   ```bash
   # Install GitHub CLI, then:
   gh auth login
   ```

### If you need to update the remote URL
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/aide.git
```

### If you want to check what will be committed
```bash
git status
git diff --cached  # See changes staged for commit
```

## After Pushing

Your repository will be live at:
`https://github.com/YOUR_USERNAME/aide`

You can share this link, and others can clone it with:
```bash
git clone https://github.com/YOUR_USERNAME/aide.git
```

---

**Note**: Remember to set up your `.env` file locally (it won't be in the repo)!
