Steps to create GitHub repo and push project

1. Create a GitHub Personal Access Token (PAT) with `repo` scope.
   - https://github.com/settings/tokens

2. In PowerShell set the token for the session (do not paste it in public places):

```powershell
$env:GITHUB_TOKEN = 'ghp_...'
```

3. Run the helper script (from project root):

```powershell
./scripts/create_github_repo.ps1 -RepoName 'bk-kb' -Private:$false -Description 'Bank KB project'
```

4. If you prefer manual steps instead of the script:

```powershell
# initialize git if needed
git init
git add -A
git commit -m "Initial commit"
# create repo via GitHub web UI or API, then set remote:
git remote add origin https://github.com/<your-username>/bk-kb.git
git branch -M main
git push -u origin main
```

Notes
- The script uses your PAT from `GITHUB_TOKEN` and requires `git` installed.
- If your organization requires SSH, adjust the script to use `ssh_url` instead of `clone_url`.
- I can run the script here if you provide the PAT and confirm you want me to run it (not recommended to paste tokens in chat). Alternatively run it locally and share the verification output if you want me to proceed with further steps (CI, GitHub Actions, Vercel linkup).