# SBJ Insurance OTP Mail Portal - Netlify Version

A Netlify-ready OTP mail portal with:

- React/Vite frontend
- Netlify Functions backend
- Login session using HTTP-only cookie
- Gmail IMAP fetch using Gmail App Password
- OTP/code extraction from latest inbox emails
- Search and provider/domain filter

## 1. Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open:

```text
http://localhost:8888
```

## 2. Required Environment Variables

Set these in Netlify dashboard under:

Site configuration → Environment variables

```env
PORTAL_USER=sbjotp@gmail.com
PORTAL_PASSWORD=change_this_portal_password
EMAIL_USER=sbjotp@gmail.com
EMAIL_APP_PASSWORD=your_gmail_app_password
JWT_SECRET=use_a_long_random_secret
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
```

Important: Do not put Gmail password or Gmail App Password in frontend code.

## 3. Netlify Build Settings

Build command:

```bash
npm run build
```

Publish directory:

```text
dist
```

Functions directory:

```text
netlify/functions
```

These are already configured in `netlify.toml`.

## 4. Deploy Option A - Manual ZIP Upload

1. Install dependencies locally.
2. Run `npm run build`.
3. Drag and drop the project/site to Netlify.
4. Add environment variables.
5. Redeploy.

Recommended: GitHub deployment is better because Netlify will install dependencies and build automatically.

## 5. Deploy Option B - GitHub

1. Push this folder to GitHub.
2. In Netlify, click Add new site → Import from Git.
3. Select repository.
4. Keep build command: `npm run build`.
5. Keep publish directory: `dist`.
6. Add environment variables.
7. Deploy.

## 6. Gmail Requirement

The Gmail account must have IMAP enabled:

Gmail → Settings → See all settings → Forwarding and POP/IMAP → Enable IMAP.

Use a Gmail App Password, not your normal Gmail login password.

## 7. Security Notes

- Change the portal login password before production.
- Rotate Gmail App Password after testing.
- Do not expose OTP pages publicly.
- Keep `noindex,nofollow` enabled in `index.html`.
- Avoid sharing credentials in WhatsApp/chat/screenshots.
# otpsbj
