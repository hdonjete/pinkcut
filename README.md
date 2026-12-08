# PinkCut AI

A web app for removing image backgrounds. Upload a photo, the background is removed automatically, then change the background color, apply effects and adjustments, and download a PNG.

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

1. **Server (production).** The photo is sent to the background removal service in [`server/`](server/), which runs the [BEN3](https://github.com/PramaLLC/BEN3) model with [rembg](https://github.com/danielgatis/rembg) on the VPS CPU (about 20 seconds per photo). Photos are processed in memory and never written to disk or logged. The site finds the service through `VITE_BG_API_URL` (set to `/api/remove-bg` in [`.env.production`](.env.production)); Nginx forwards it to `127.0.0.1:7010`.
2. **Browser (fallback, and local development).** If the service is not configured, busy (more than 3 photos waiting), too slow, or the photo is over 24 megapixels, the background is removed in the browser with [`@imgly/background-removal`](https://github.com/imgly/background-removal-js). The model is downloaded from IMG.LY's CDN on first use and cached.

BEN3 is MIT-licensed; its weights include Meta's DINOv3 encoder, so the [DINOv3 License](https://github.com/facebookresearch/dinov3/blob/main/LICENSE.md) also applies.

### The service on the VPS

Install or update it as root (needs about 3 GB of free RAM; it is limited to 3.5 GB and 1.5 CPU cores so other sites on the server stay fast):

```bash
bash /var/www/pinkcut/server/install.sh
```

`deploy/update.sh` reinstalls it automatically when files in `server/` change. Logs: `journalctl -u pinkcut-ai`. Without the service, the site still works, in-browser only.

## Editor tools

- **Cutout:** an Erase / Restore brush to fix the AI cutout by hand.
- **Background:** preset or custom colors.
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
