# How to upload Umbracullam Academy to GitHub

## Read this first

On a free GitHub account, GitHub Pages needs a **public** repository. Anyone can then read every file in it, including member-only and admin-only lessons. The published demo also shows the admin controls to every visitor (their edits stay in their own browser). If that matters, use a private repository on a paid plan and a member login through the backend, or wait before publishing.

The contact details and instructor names are still placeholders.

## Step 1: create the repository

1. Sign in at https://github.com.
2. Click **+** (top right) > **New repository**.
3. Name it `umbracullam-academy`, choose **Public**, leave "Add a README" unticked, and click **Create repository**.

## Step 2: upload the files (GitHub Desktop, no commands)

1. Install GitHub Desktop from https://desktop.github.com and sign in.
2. Unzip `umbracullam-academy-fullstack.zip`. You get a folder called `umbracullam-academy`.
3. In GitHub Desktop choose **File > Clone repository**, pick `umbracullam-academy`, choose where to save it, and click **Clone**.
4. Copy everything **inside** the unzipped folder into the cloned folder. Include the hidden items: `.github`, `.gitignore` and `.dockerignore`.
   - Windows: in File Explorer choose **View > Show > Hidden items**.
   - Mac: in Finder press **Command + Shift + .**
5. In GitHub Desktop type a summary such as `First upload`, click **Commit to main**, then **Push origin**.

Avoid the website's drag-and-drop upload. It takes at most 100 files at a time and it is easy to miss the hidden `.github` folder.

### Or with the command line

Run these inside the unzipped `umbracullam-academy` folder, replacing `USERNAME`:

```bash
git init -b main
git add .
git commit -m "First upload"
git remote add origin https://github.com/USERNAME/umbracullam-academy.git
git push -u origin main
```

## Step 3: put the website online

Choose **one** option.

**Option A: quickest.** This publishes the ready-built copy in `docs/`, which was tested in a browser.

1. In the repository open **Settings > Pages**.
2. Under **Source** choose **Deploy from a branch**.
3. Choose branch `main`, folder `/docs`, then **Save**.

Pushes will also start the "Deploy frontend" workflow, which fails under this option. You can disable it in the **Actions** tab.

**Option B: build from the source code.** Use this once you start changing the code.

1. Open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Open **Actions > Deploy frontend to GitHub Pages > Run workflow**.

This build has not yet been run with the official packages. If it shows a red cross, open the failed step, copy the error and send it to me.

The address appears under **Settings > Pages** after a few minutes: `https://USERNAME.github.io/umbracullam-academy/`

## Step 4: later, add the backend

GitHub Pages cannot run the server. Until the backend is deployed, enquiries are saved only in the visitor's browser and **you will not receive them**. See "Deploy the backend" in `README.md`.
