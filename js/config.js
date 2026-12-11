/* ==========================================================================
   SITE CONFIG: the only two values you need to edit.
   ========================================================================== */

/* 1) Your Fiverr profile (or gig) URL.
      Every "Hire me / Order on Fiverr" button on the site uses this. */
const FIVERR_URL = 'https://www.fiverr.com/YOUR-USERNAME';

/* 2) Contact form endpoint (Formspree).
      - Sign up at https://formspree.io, create a form, and copy its ID
        (it looks like "xyzabcd").
      - Replace YOUR_FORM_ID below so it reads e.g. 'https://formspree.io/f/xyzabcd'.

      ── Switching to Web3Forms instead ────────────────────────────────────
      1. Get a free access key at https://web3forms.com
      2. Set:  const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
      3. In index.html, inside the contact <form>, add:
           <input type="hidden" name="access_key" value="YOUR-ACCESS-KEY">
      4. In index.html, rename the honeypot field from name="_gotcha"
         to name="botcheck" (Web3Forms' spam field).
      That's it. js/main.js already reads both Formspree's and Web3Forms'
      JSON responses, so no other code changes are needed.
   ────────────────────────────────────────────────────────────────────── */
const FORM_ENDPOINT = 'https://formspree.io/f/xoewevnp';
