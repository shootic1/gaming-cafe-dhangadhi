# Deploy Guide: GitHub Upload, Database and Vercel

Follow these parts in order. It takes about 30 minutes the first time.

1. Before you upload (5 min)
2. Upload to GitHub (10 min)
3. Set up the signup database on Supabase (10 min)
4. Deploy on Vercel (5 min)
5. Check the live website (checklist)
6. Making changes later

---

## Part 1: Before you upload

1. Open `public/js/config.js` and fill in anything you already have: WhatsApp number, Facebook link, Instagram link. Leave anything you don't have yet as `""`.
2. Leave `launchDate: null` until the opening date is confirmed. The site shows "LAUNCHING SOON" until then.
3. If you have a final brand name, find and replace "Level Up Arena" (and "LEVEL UP" / "ARENA" in the logo text) in `public/index.html`.
4. **Show hidden files on your Mac.** Two important files start with a dot (`.gitignore` and `.env.example`), and Finder hides them. In Finder, press **Cmd + Shift + .** (full stop). Press it again later to hide them.
5. Make sure there is **no** `.env` file and **no** `.data` folder inside the project. Those hold secrets or test data and must never be uploaded.

---

## Part 2: Upload to GitHub

### 2.1 Create a new repository

1. Go to https://github.com and sign in.
2. Click the **+** at the top right, then **New repository**.
3. **Repository name:** `dhangadhi-gaming-cafe` (any name works).
4. Choose **Private** or **Public**. Both work with Vercel.
5. **Do not** tick "Add a README", ".gitignore" or "license". The project already has these.
6. Click **Create repository**.

### 2.2 Upload the files

1. On the new empty repository page, click the link **"uploading an existing file"**. (Or click **Add file → Upload files**.)
2. Open the `dhangadhi-gaming-cafe` folder in Finder.
3. Select **everything inside it**, not the folder itself: press **Cmd + A** inside the folder.
   You should see `api`, `public`, `supabase`, `.env.example`, `.gitignore`, `DEPLOY-GUIDE.md`, `package.json`, `README.md`, `server.js`, `vercel.json`.
4. Drag them all into the GitHub upload box. Folders keep their structure.
5. Wait until every file has finished uploading. The list at the bottom shows each file.

### 2.3 Commit to the main branch

1. Scroll down to **Commit changes**.
2. In the message box type: `First upload of coming soon website`
3. Make sure **"Commit directly to the main branch"** is selected.
4. Click **Commit changes**.

### 2.4 Check the upload

On the repository's main page you should see these at the top level (not inside another folder):

```
api/  public/  supabase/  .env.example  .gitignore  DEPLOY-GUIDE.md  README.md  package.json  server.js  vercel.json
```

If everything sits inside an extra `dhangadhi-gaming-cafe/` folder, that's fine too. You'll just set **Root Directory** in Vercel (step 4.3).

If `.gitignore` is missing, you uploaded with hidden files hidden. Click **Add file → Upload files**, upload just `.gitignore` and `.env.example`, and commit again.

---

## Part 3: Set up the signup database (Supabase, free)

This is where the "Notify Me" signups are stored.

1. Go to https://supabase.com and click **Start your project**. Sign in (using GitHub is easiest).
2. Click **New project**.
   - **Name:** `gaming-cafe`
   - **Database password:** click **Generate a password** and save it somewhere safe. You won't need it for this website.
   - **Region:** choose the one closest to Nepal, e.g. **South Asia (Mumbai)**.
   - Click **Create new project** and wait 1 to 2 minutes.
3. In the left menu, open **SQL Editor** and click **New query**.
4. Open `supabase/schema.sql` from the project, copy all of it, paste it into the editor and click **Run**. You should see "Success. No rows returned".
5. Get your two keys from **Project Settings** (gear icon) → **API** / **API Keys**:
   - **Project URL**, which looks like `https://abcd1234.supabase.co`
   - The **service_role** key (click Reveal), or under the newer screen a **secret** key starting with `sb_secret_`

   ⚠️ This key is a password for your database. Paste it only into Vercel (Part 4). Never put it in GitHub, in the website files, or in a chat.

**To see who signed up later:** Supabase → **Table Editor** → `subscribers`. You can export the list with **Export → CSV**.

> Note: on the free plan, Supabase may pause a project that has had no activity for about a week. If that happens you'll get an email, and you can restore it with one click from the dashboard.

---

## Part 4: Deploy on Vercel

### 4.1 Sign in and connect GitHub

1. Go to https://vercel.com and click **Sign Up** (or **Log In**).
2. Choose **Continue with GitHub** and approve the access request. This connects your GitHub account.

### 4.2 Import the repository

1. On the Vercel dashboard, click **Add New… → Project**.
2. Under **Import Git Repository**, find `dhangadhi-gaming-cafe` and click **Import**.
   - Don't see it? Click **Adjust GitHub App Permissions**, allow access to this repository, then come back.

### 4.3 Configure the project

On the "Configure Project" screen:

| Setting | Value |
|---|---|
| **Framework Preset** | **Other** |
| **Root Directory** | `./` (leave as is; only change it if your files are inside an extra folder on GitHub) |
| **Build Command** | leave empty / default |
| **Output Directory** | `public` (already set by `vercel.json`) |
| **Install Command** | leave empty / default |

Open **Environment Variables** and add two:

| Key | Value |
|---|---|
| `SUPABASE_URL` | your Project URL from step 3.5 |
| `SUPABASE_SERVICE_KEY` | your service_role / secret key from step 3.5 |

### 4.4 Deploy

1. Click **Deploy** and wait about 30 to 60 seconds.
2. When you see "Congratulations", click **Continue to Dashboard** and then **Visit**. Your site is live at an address like `https://dhangadhi-gaming-cafe.vercel.app`.

### 4.5 Add your live address to the site (SEO)

1. Copy your live address (e.g. `https://dhangadhi-gaming-cafe.vercel.app`, or your own domain).
2. In GitHub, edit these files and replace `https://your-domain.com` with it:
   - `public/index.html` (3 places: canonical link, `og:image`, `twitter:image`)
   - `public/robots.txt`
   - `public/sitemap.xml`
3. Commit. Vercel redeploys automatically.

**Optional: your own domain.** In Vercel, open the project → **Settings → Domains → Add**, type your domain, and follow the DNS instructions shown.

---

## Part 5: Live website checklist

Open your live site and tick each one:

**Page and design**
- [ ] The page loads with the dark design, neon animated grid and moving particles
- [ ] Headline reads "DHANGADHI, GET READY TO LEVEL UP!" in the gaming font (Orbitron)
- [ ] "OPENING SOON" big outlined text and "Opening Soon / Dhangadhi, Nepal" tag are visible
- [ ] The scrolling ticker strip moves under the hero
- [ ] All 4 experience cards show their illustration, and cards lift and glow when you hover
- [ ] Countdown section shows "LAUNCHING SOON" (or the live timer if you set a date)
- [ ] Map placeholder shows the pulsing pin; "View Dhangadhi on Google Maps" opens Google Maps
- [ ] Footer shows logo, "A New Gaming Experience Is Coming.", location and the current year

**Buttons and links**
- [ ] "Get Notified" (hero and top bar) scrolls to the signup form
- [ ] "Follow Our Journey" opens Instagram/Facebook (or scrolls to signup if not set yet)
- [ ] WhatsApp button opens a chat with your number and the pre-written message
- [ ] Facebook and Instagram buttons open the right pages (dimmed = not set yet in config.js)

**Signup form**
- [ ] Clicking "Notify Me" with empty fields shows "Please enter your name."
- [ ] Typing `abc` as contact shows the "valid email or phone" message
- [ ] A real signup shows "You're on the list, [name]!"
- [ ] The same signup again shows "You're already on the list"
- [ ] The signup appears in Supabase → Table Editor → `subscribers`
- [ ] Then delete your test rows in Supabase (select row → Delete)

**Mobile and devices**
- [ ] Open on your phone: no sideways scrolling, buttons are full-width and easy to tap
- [ ] Check on a tablet or a narrow browser window too

**SEO and sharing**
- [ ] Browser tab shows the logo icon and the title
- [ ] Paste your link in WhatsApp or Facebook Messenger: a preview image appears (after step 4.5)
- [ ] `your-site/robots.txt` and `your-site/sitemap.xml` open
- [ ] Optional: run https://pagespeed.web.dev on your link and aim for 90+ performance

**If the form says "Signups aren't open yet":** the Supabase keys aren't set in Vercel. Go to Vercel → project → **Settings → Environment Variables**, check both names are spelled exactly right, then go to **Deployments**, click **⋯** on the latest one → **Redeploy**.

**If the form says "Something went wrong":** check Vercel → project → **Logs** for the error. Usually the SQL from step 3.4 wasn't run, or the key was copied incompletely.

---

## Part 6: Making changes later

1. On GitHub, open the file (for example `public/js/config.js`).
2. Click the **pencil icon** (Edit), make the change, then click **Commit changes…** → **Commit changes**.
3. Vercel automatically puts the update live in about a minute.

**Setting the opening date:** in `public/js/config.js`, change

```js
launchDate: null,
```

to (Nepal time is +05:45):

```js
launchDate: "2027-01-15T10:00:00+05:45",
```

**Adding the real map:** Google Maps → search your business → **Share → Embed a map** → copy only the link inside `src="..."` → paste into `mapEmbedUrl` in `config.js`.
