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
| `/terms`, `/privacy` | Legal |
| anything else | 404 page |

## Deploying to a VPS (Ubuntu / Debian)

The site is static: Nginx serves the built `dist/` folder. The scripts in [`deploy/`](deploy/) do everything.

**First time.** On the server, as root:

```bash
curl -fsSL https://raw.githubusercontent.com/hdonjete/pinkcut/main/deploy/setup-server.sh -o setup-server.sh
bash setup-server.sh yourdomain.com   # or with no domain: bash setup-server.sh
```

This installs Nginx, Git and Node.js, clones this repo to `/var/www/pinkcut`, builds it and configures Nginx. If a domain is given, it also sets up free HTTPS with Let's Encrypt. The domain's DNS **A record** must already point to the server.

**Updates.** After pushing to GitHub, run on the server:

```bash
bash /var/www/pinkcut/deploy/update.sh
```
