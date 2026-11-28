# Level Up Arena: Coming Soon Website

A "Coming Soon" landing page for a gaming cafe and esports lounge in Dhangadhi, Kailali, Nepal.

- Fast static site: plain HTML, CSS and JavaScript, with no framework and nothing to build
- Working signup form saved to a free Supabase database through a Vercel serverless function
- Countdown, WhatsApp, Facebook, Instagram and map are all set from one file
- Responsive, SEO-ready (meta tags, Open Graph image, sitemap, structured data), respects "reduce motion"

**Step-by-step upload and deploy instructions are in [DEPLOY-GUIDE.md](DEPLOY-GUIDE.md).**

---

## Project structure

```
dhangadhi-gaming-cafe/
├── public/                 ← the website itself (what visitors see)
│   ├── index.html          ← all page text and SEO tags
│   ├── css/styles.css      ← design: colours, fonts, layout, animations
│   ├── js/config.js        ← YOUR SETTINGS: launch date, WhatsApp, socials, map
│   ├── js/main.js          ← countdown, form, animations
│   ├── assets/img/         ← logo, favicon, illustrations, social share image
│   ├── 404.html, robots.txt, sitemap.xml, site.webmanifest
├── api/subscribe.js        ← backend that saves signups (runs on Vercel)
├── supabase/schema.sql     ← creates the signups table in Supabase
├── server.js               ← local preview server (npm start)
├── vercel.json             ← Vercel settings (serves /public, security headers)
├── package.json
├── .env.example            ← names of the two secret settings (no real values)
└── .gitignore
```

## Run it on your computer

You need [Node.js](https://nodejs.org) version 20 or newer. There are no packages to install.

```bash
cd dhangadhi-gaming-cafe
npm start
```

Open http://localhost:3000. If Supabase isn't set up locally, form signups go to `.data/subscribers.json` so you can test the form. That folder is never uploaded.

To test with your real Supabase database locally, copy `.env.example` to `.env` and fill in the two values.

## Editing content

| What to change | Where |
|---|---|
| Launch date (turns on the countdown) | `public/js/config.js` → `launchDate` |
| WhatsApp number | `public/js/config.js` → `whatsappNumber` |
| Facebook / Instagram links | `public/js/config.js` → `facebookUrl`, `instagramUrl` |
| Real map once the address is confirmed | `public/js/config.js` → `mapEmbedUrl` |
| Headlines, card text, footer text | `public/index.html` |
| Brand name ("Level Up Arena" is a placeholder) | Find & replace in `public/index.html`, `public/404.html`, `public/site.webmanifest` |
| Your live web address | Replace `your-domain.com` in `public/index.html`, `public/robots.txt`, `public/sitemap.xml` |
| Colours | Top of `public/css/styles.css` (`:root`) |

Until a WhatsApp/Facebook/Instagram link is set, that button appears dimmed and doesn't open anything, so nobody lands on a wrong page.

Once Instagram (or Facebook) is set, the "Follow Our Journey" button opens it. Until then it scrolls to the signup section.

## Signup backend

`POST /api/subscribe` with `{ "name": "...", "contact": "email or phone" }`

- Checks the name and checks the contact is a valid email or phone number (7 to 15 digits, `+` allowed)
- Saves emails in lower case and phones as digits only, so duplicates are caught
- Signing up twice returns a friendly "already on the list" message
- Includes a hidden spam-trap field and a basic rate limit (5 tries per minute per visitor)
- Stores only name, contact, contact type, source and time. No IP addresses.

Environment variables (set in Vercel, never in GitHub):

| Name | Value |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL, e.g. `https://abcd1234.supabase.co` |
| `SUPABASE_SERVICE_KEY` | The Supabase **service_role** key (or new **secret** key, `sb_secret_...`) |

If these are missing on Vercel, the form shows a polite "message us on WhatsApp" note instead of failing silently.

## Fonts and images

- Fonts: Orbitron (headlines), Rajdhani (labels/buttons) and Inter (body text), loaded from Google Fonts.
- Illustrations are original lightweight SVGs (3 KB each). To use real photos of your cafe later, replace the files in `public/assets/img/` and update the `src` in `index.html`. Use `.webp` or `.jpg` at about 800px wide.
