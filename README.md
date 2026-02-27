# 🐶 DogMeme.AI — Vercel Deployment Guide

## Project Structure
```
dogmeme-vercel/
├── api/
│   └── generate.js      ← Serverless function (hides your API key)
├── public/
│   └── index.html       ← Frontend (calls /api/generate, NOT Anthropic directly)
├── vercel.json          ← Vercel routing config
└── README.md
```

## How It Works (Security)
```
Browser → /api/generate (YOUR server) → Anthropic API
                ↑
         API key lives HERE only
         Never sent to browser
```

---

## ✅ STEP-BY-STEP DEPLOYMENT

### Step 1 — Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2 — Login to Vercel
```bash
vercel login
```
(Opens browser, sign in with GitHub/Google/email)

### Step 3 — Deploy
```bash
cd dogmeme-vercel
vercel
```
Answer the prompts:
- **Set up and deploy?** → Y
- **Which scope?** → your username
- **Link to existing project?** → N
- **Project name?** → dogmeme-ai (or anything you like)
- **In which directory is your code?** → ./ (just press Enter)
- **Want to override settings?** → N

Vercel will give you a **preview URL** like `https://dogmeme-ai-xyz.vercel.app`

### Step 4 — Add your API Key (IMPORTANT)
Your API key must be added as an **Environment Variable** in Vercel:

**Option A — Via CLI (fastest):**
```bash
vercel env add ANTHROPIC_API_KEY
```
Paste your key when prompted. Select: Production, Preview, Development.

**Option B — Via Dashboard:**
1. Go to https://vercel.com/dashboard
2. Click your project → **Settings** → **Environment Variables**
3. Add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...your key...`
   - Environments: ✅ Production ✅ Preview ✅ Development

### Step 5 — Redeploy (to pick up the env variable)
```bash
vercel --prod
```
This gives you your final **production URL** like `https://dogmeme-ai.vercel.app` 🎉

---

## 🔁 Future Updates
Every time you change files, just run:
```bash
vercel --prod
```

Or connect to GitHub for **automatic deploys on every push**.

---

## 🔑 Getting Your Anthropic API Key
1. Go to https://console.anthropic.com
2. Click **API Keys** → **Create Key**
3. Copy the key (starts with `sk-ant-`)
4. Add it to Vercel as shown in Step 4

---

## 🛡️ Why This Is Safe
- `ANTHROPIC_API_KEY` only exists on Vercel's servers
- The browser NEVER sees your key
- All AI calls go through `/api/generate` which runs server-side
- You can share the public URL with anyone safely
