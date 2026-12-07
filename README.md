# PinkCut AI

A web app for removing image backgrounds. Upload a photo, the background is removed automatically, then change the background colour, apply effects and adjustments, and download a PNG.

Built with React 19, Vite, Tailwind CSS and Framer Motion.

## Getting started

```bash
npm install
npm run dev      # development server at http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
npm run lint     # ESLint
```

## How background removal works

By default, background removal runs **in the browser** with [`@imgly/background-removal`](https://github.com/imgly/background-removal-js). No server is needed:

- The first image takes longer because the AI model (tens of MB) is downloaded from IMG.LY's CDN. After that the browser caches it.
- Images never leave the user's computer.

### Optional: use a backgroundremover server instead

If you run a [backgroundremover](https://github.com/nadermx/backgroundremover) HTTP server, point the app at it with an environment variable, for example in a `.env.local` file:

```
VITE_BG_API_URL=http://localhost:5050/remove-bg
```

The app then sends images to that URL (`POST`, multipart field `file`) instead of processing them in the browser. Restart `npm run dev` after changing it.

## Accounts (Supabase)

Login, signup, password reset and Google/GitHub sign-in use [Supabase](https://supabase.com) when it is configured:

1. Create a free Supabase project.
2. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings → API).
3. In Supabase → Authentication → URL Configuration, set the **Site URL** to where the app runs (e.g. `http://localhost:5173`). Add `<your site>/editor` and `<your site>/reset-password` to **Redirect URLs**.
4. Optional: enable the Google and GitHub providers under Authentication → Providers.
5. Restart `npm run dev`.

**Without these variables the app runs in demo mode.** Accounts are stored only in the browser, with passwords checked against a salted hash. No emails are sent, social login is disabled, and the login pages show a "Demo mode" notice.

## Editor tools

- **Cutout:** an Erase / Restore brush to fix the AI cutout by hand.
- **Background:** preset or custom colours.
- **Effects / Adjust:** grayscale, sepia and blur, plus brightness, contrast and saturation.
- **Design:** canvas size (Original, 1:1, 4:5, 9:16, 16:9), padding and drop shadow.
- **Undo / Redo** for every change. **Download HD** exports a full-resolution PNG.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home: hero upload box, features, how it works |
| `/editor` | Background removal editor |
| `/templates` | Template gallery ("Use Template" opens it in the editor) |
| `/blog`, `/blog/:id` | Blog |
| `/help` | Help Center: tutorial and FAQ |
| `/login`, `/signup`, `/reset-password` | Accounts |
| `/terms`, `/privacy` | Legal |
| anything else | 404 page |
