# Log Pose — One Piece Watch Tracker

A dark-mode, **spoiler-free** watch tracker for One Piece episodes, arcs, movies, and TV specials in verified chronological watch order.

- **49 arcs & 1,180 episodes** grouped cleanly with canon, mixed-canon, and filler labels
- **15 theatrical movies & 9 TV specials** placed in watch order
- **Spoiler-locked by default** — only your current arc and earlier entries are unlocked unless you reveal spoilers
- **Offline & zero rate limits** — no cloud account or email verification required

---

## Read Me First — How Your Account & Progress Are Saved

**Everything is stored strictly on your own device and browser (`localStorage`).** Nothing is uploaded to any server or cloud.

1. When you create an account with an email & password, Log Pose generates a **unique local user ID** and stores only a **PBKDF2-HMAC-SHA-256** (`310,000` iterations) salted password hash under `one_piece_log_pose_accounts_v2`.
2. Each account gets its **own separate encrypted save box** (`one_piece_log_pose_vault_<userId>`), encrypted with **AES-256-GCM** using a key derived from your password and a fresh random 96-bit IV on every save.
3. Two different people using the same computer & browser keep completely separate progress — and cannot open each other's save without the password.
4. Your decryption key stays **only in memory** while the tab is open. After refreshing or signing out, just sign back in with your email and password to unlock your progress.
5. Entering the wrong password **3 times** temporarily locks that email for **5 minutes** for safety.

> **Security note:** Client-side encryption protects stored watch data at rest in browser storage, though no browser-only app can protect against malware, malicious extensions, or someone who already controls your unlocked device.

---

## What NOT To Do (So You Don't Lose Data)

- **Do NOT clear browser cookies / site data / storage** for this site — that permanently deletes your local account and encrypted watch progress.
- **Do NOT use Incognito / Private mode** for your main save — closing the window wipes all local data immediately.
- **Do NOT forget your password** — there is no cloud server and no "Forgot Password" reset. Without your password, your encrypted save cannot be decrypted.
- **Do NOT expect automatic sync across devices** — logging in on a phone, a second PC, or a different browser (e.g. Edge vs Chrome) starts empty until you import a backup.
- **Do NOT run storage-wiping tools/extensions** (e.g. aggressive browser cleaners) on this site without exporting a backup first.

---

## How To Back Up or Move to Another Device

1. Sign in and open **Jump & Backup**.
2. Click **Export JSON Backup** and save the `.json` file somewhere safe (Google Drive, phone storage, personal archive).
   - You can also click **Export CSV List** to open your full checklist in Excel/Sheets (formula-injection protected).
3. To restore on a new device or browser: create an account there, open **Jump & Backup → Import JSON**, and select your `.json` backup file.

> **Backup tip:** Exported `.json` backups are plain readable files (not password-locked) so you can still restore your watch history even if you forget your local password. Store those files privately.

---

## Running Locally

```powershell
npm.cmd install
npm.cmd run dev
```

Build for production (GitHub Pages compatible via `base: './'` and strict `connect-src 'self'` CSP):

```powershell
npm.cmd run build
```

---

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. In your repository, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and publishes the app automatically on push.
4. Remember: even when hosted on GitHub Pages, each visitor's accounts and progress stay privately in **their own browser** — you do not see anyone else's data, and they should use **Export JSON Backup** to keep a copy safe.
