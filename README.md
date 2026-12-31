# MEMORA — Every Memory Deserves a Website.

A premium, responsive, multi-page showcase website for **MEMORA**, built cleanly as a zero-dependency modern static web application (HTML5 + CSS3 + modular ES6+ JavaScript + inline SVG icons & illustrations + Web Audio API sample music synthesizer).

## Pages & Routes

- **`#/` — Home**: Hero with interactive browser mockup, 7 occasion cards with bespoke illustrations, *No Two Stories Are The Same* (3 distinct design theme previews), *Why Choose MEMORA?*, *Your Memories. Your Privacy.* interactive UI vault demo, and emotional CTA banner.
- **`#/sample` — Explore Sample Website**: Full interactive customer demo with `DEMO EXPERIENCE` badge, animated welcome screen + `Open Surprise` button, chapter navigation bar, working Web Audio background melody toggle, **10 illustrated gradient photo placeholders** (`YOUR PHOTO HERE`) with filters and lightbox preview, memorable timeline, wax-seal envelope letter reveal, wishes wall with demo composer, and grand finale surprise reveal.
- **`#/packages` — Packages & Order**: Featured **₹699 MEMORA Popular Package**, extra photo add-on calculator (`+₹49` / `+₹79` / `+₹199` / `+₹299`), 5-step ordering guide, and validated Order Enquiry Form opening a pre-filled WhatsApp message to `+91 83009 55332` (`https://wa.me/918300955332`).
- **`#/details` — All Details**: Studio guide covering services, pricing, delivery, revisions, music/animations, shareable links, optional privacy protection, contact info, and interactive FAQ accordions.
- **`#/contact` — Contact**: Direct WhatsApp chat card, number copy button, and order form launcher.

## Important Security & Photo Notes

- **Zero personal photos**: This showcase is intentionally isolated in `memora/` and does not reference any files from the parent folder's `assets/`. All sample frames display illustrated gradient placeholders labeled `"YOUR PHOTO HERE"`.
- **Password protection**: The interactive lock screen on the Home page is strictly a visual UI demonstration. For real customer websites needing privacy, configure server-side authentication or hosting-level access protection (e.g., Netlify Password Protection / Cloudflare Access) rather than exposing secrets in frontend code.

## Local Preview

```powershell
powershell -ExecutionPolicy Bypass -File .\preview-server.ps1
```

Then visit `http://localhost:5174/`.

## Deployment

Deploy the `memora/` folder directly to **Netlify**, **Vercel**, **Cloudflare Pages**, or **GitHub Pages** — no build command required (`netlify.toml`, `_redirects`, and `_headers` are included).
