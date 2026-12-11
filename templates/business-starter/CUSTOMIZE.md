# Customizing your Northwind & Co. starter

This site is built so you can make it yours in a few minutes. No tools are needed, just a text editor.

## 1. Change your brand colour (one line)
Open `style.css`. At the very top, change:

```css
--brand: #4F6BED;
--brand-contrast: #FFFFFF;
```

`--brand` recolours every button, link, icon, highlight, focus ring and illustration on the page. Lighter shades are mixed automatically.
Set `--brand-contrast` to the text colour that reads best on top of your brand colour: `#FFFFFF` for darker colours, `#1D2433` for light ones (yellow, light green).

Also update `<meta name="theme-color">` and the favicon colour in `index.html` (both are marked `[EDIT]`).

## 2. Change fonts
1. Pick a font on [Google Fonts](https://fonts.google.com) and replace the `<link href="https://fonts.googleapis.com/...">` line in `index.html`.
2. In `style.css`, update `--font-body` (and `--font-heading` if you want a different heading font). `--heading-weight` controls how bold headings are.

## 3. Change the logo
Search `index.html` for `[EDIT] Logo`. There are two copies (header and footer). Replace the small `<svg>` with your own SVG or an `<img src="images/logo.svg" alt="Your Business">`, and change the wordmark text.

## 4. Change the words
Every block of text you should edit is marked with an HTML comment like `<!-- [EDIT] Hero: ... -->`. The sample copy shows the length and tone that work well. Main areas also carry a `data-edit="..."` label.

Don't forget the `<title>`, meta description and Open Graph tags at the top of `index.html` (these show in Google and when links are shared).

## 5. Change the images
Put your photos in `images/` and either keep the same file names or update the `src`, `width`, `height` and `alt` in `index.html`. Aim for about 1200px wide and under 250 KB. Update `images/CREDITS.md` if you use stock photos.

## 6. Connect the contact form
The form validates and shows a success message, but doesn't send anything yet. Open `script.js`, find `CONTACT FORM` and follow the 3-step Formspree note.

## 7. Before going live
- Delete every block marked **DEMO ONLY: delete before delivery** (in `index.html`, `style.css` and `script.js`). That removes the Brand kit panel.
- Remove `DM Serif Display` and `Space Grotesk` from the Google Fonts link (only the Brand kit uses them).
- Remove the `DEMO CREDIT` line in the footer.
- Make the `og:image` URL absolute (`https://your-domain.com/images/...`).
