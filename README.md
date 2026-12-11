# Abel Delgadillo: Portfolio & Template Showcase

A static portfolio site with 12 self-contained website templates. Plain HTML, CSS and JavaScript, with no build step.

## Run it locally
1. Open the `portfolio` folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` → **Open with Live Server**.

Locally, pages use their `.html` names (e.g. `/templates.html`). On Vercel they load without the extension (`/templates`).

## Before you go live
- `js/config.js`: paste your **Fiverr URL** and **Formspree form ID**. Instructions for switching to Web3Forms are in the comments.
- `index.html` and `templates.html`: replace `YOUR-DOMAIN.vercel.app` in the `<head>` with your real domain.
- Add the images listed in `IMAGES-NEEDED.md`.
- Replace the placeholder testimonials in `index.html` with real reviews.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, click **Add New → Project** and import the repo.
3. Set **Framework Preset** to **Other**. Leave the **Build Command** empty and keep the output directory as the project root.
4. Click **Deploy**. Every future push to `main` redeploys automatically.

`vercel.json` turns on `cleanUrls`. Each template is served at `/templates/<name>/`.

## Project structure
```
index.html          Home (hero, services, featured templates, about, testimonials, contact)
templates.html      Template gallery with filters
css/ js/ images/    Main-site assets only
js/config.js        ← Fiverr URL + form endpoint
js/templates-data.js← Template list (set status: 'live' when a template is ready)
templates/<name>/   Self-contained templates (zip any folder and hand it to a client)
```
