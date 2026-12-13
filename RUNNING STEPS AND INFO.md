# Immediatly run after creating repo
git checkout dev

# NEEDED APPS 
Node.js , python , Circom Binary , MetaMask Extension , Pinata Free Account , Polygon Faucet

# Download the CredenSync repository from GitHub
git clone https://github.com/Vishnu66R/CredenSync.git

# Configure your name and GitHub email so your commits are credited to you
git config user.name "Your Full Name"
git config user.email "your-github-email@example.com"

Switch to the dev Branch
We use two main branches:
main: Clean, stable, demo-ready version (never push half-finished code here).
dev: Active team development branch where all of us push and test daily work.
# Fetch all branch information from GitHub
git fetch origin
# Switch from 'main' to the 'dev' branch
git checkout dev
# Verify your active branch (look for '* dev' in green, or check bottom-left of VS Code)
git branch

Set Up Your Local .env File
.env stores secret API keys and is ignored by Git (.gitignore).
# Copy the template file to create your local .env file
cp .env.example .env

Install Frontend Packages (Run Once, or Whenever package.json Changes)
Bash
# 1. Move from the root CredenSync folder into the frontend folder
cd frontend
# 2. Install React, Vite, lucide-react, and all dependencies listed in package.json
npm install
# Make sure you are inside the 'frontend' folder, then start the Vite dev server
npm run dev

Pull the Latest Changes from dev
# Download and merge the newest code from GitHub's dev branch
git pull origin dev

Stage, Commit & Push Your Changes to dev
# Stage all changed files for saving
git add .
# Save a commit with a clear, descriptive message
git commit -m "feat(frontend): describe what you added or fixed"
# Upload your saved commits to the 'dev' branch on GitHub
git push origin dev

How to Merge dev into main
# Switch to 'dev' and make sure it has the latest tested code
git checkout dev
git pull origin dev
# Switch to the stable 'main' branch
git checkout main
# Make sure your local 'main' is up to date with GitHub
git pull origin main
# Merge all tested changes from 'dev' into 'main'
git merge dev
# Upload the updated 'main' branch to GitHub
git push origin main
# CRITICAL: Switch right back to 'dev' so you don't accidentally edit 'main' next time
git checkout dev

Problem : "I made a mistake locally and want to reset my code back to GitHub's dev version"
# (Warning: This permanently deletes your uncommitted local edits.)
git checkout dev
git fetch origin
git reset --hard origin/dev    
# Resets tracked files to match GitHub
git clean -fd                  
# Deletes any accidental new untracked files

Problem : "git pull origin dev fails because I have unsaved local changes"
# Save your edits temporarily, pull the latest code, and then reapply your edits:
git stash                      
# Temporarily hides your local changes
git pull origin dev            
# Pulls the latest code from GitHub
git stash pop                  
# Brings your local changes back on top

Problem : "I accidentally committed on main instead of dev (before pushing)"
# Move your commit over to dev cleanly:
git checkout -b temp-fix       
# Save current state to a temporary branch
git checkout main
git reset --hard origin/main   
# Reset main back to clean GitHub state
git checkout dev
git merge temp-fix             
# Bring your commit into dev
git branch -d temp-fix         
# Delete temporary branch
git push origin dev