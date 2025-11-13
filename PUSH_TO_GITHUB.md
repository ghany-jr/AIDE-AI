# Quick Guide: Push to Your GitHub Repository

Your repository is already created at: **https://github.com/ghany-jr/AIDE-AI.git**

## Steps to Push Your Code

### 1. Install Git (if not installed)
Download from: https://git-scm.com/download/win
Install with defaults, then **restart PowerShell**.

### 2. Open PowerShell in your project folder
```powershell
cd C:\Users\beryl\Downloads\aide
```

### 3. Run these commands:

```powershell
# Initialize git
git init

# Add all files (except .env and node_modules - they're in .gitignore)
git add .

# Check what will be committed (verify .env is NOT listed!)
git status

# Make your first commit
git commit -m "Initial commit: AI-powered financial assistant for students"

# Add your GitHub repository
git remote add origin https://github.com/ghany-jr/AIDE-AI.git

# Set main branch
git branch -M main

# Push to GitHub
git push -u origin main
```

### 4. Authentication

When you run `git push`, GitHub will ask for:
- **Username**: `ghany-jr`
- **Password**: Use a **Personal Access Token** (not your GitHub password)

**To create a token:**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Name: "aide-project"
4. Select scope: ✅ **repo** (full control)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again!)
7. Use this token as your password when pushing

### 5. Verify

After pushing, visit: https://github.com/ghany-jr/AIDE-AI
You should see all your files!

---

## Troubleshooting

### "fatal: remote origin already exists"
```powershell
git remote remove origin
git remote add origin https://github.com/ghany-jr/AIDE-AI.git
```

### "error: failed to push some refs"
The repository might have a README. Pull first:
```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### Authentication errors
Make sure you're using a Personal Access Token, not your GitHub password.

---

**Your repository URL for Devpost**: https://github.com/ghany-jr/AIDE-AI.git

