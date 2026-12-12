# Anjwan Landscaping

This static website introduces a garden landscaping studio in Al Noud, Al Ain. Visitors can explore layouts, planting and ground cover, plan a garden and contact the studio.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| Services | `services.html` |
| Garden layouts | `services/garden-layouts.html` |
| Planting & greenery | `services/planting-greenery.html` |
| Lawns & ground cover | `services/lawns-ground-cover.html` |
| Garden journey | `garden-journey.html` |
| Planning your garden | `planning-your-garden.html` |
| Garden notes | `garden-notes.html` |
| About | `about.html` |
| FAQ & booking | `faq.html` |
| Contact | `contact.html` |

## Deploy on Vercel

Use the repository root and the **Other** framework preset. Leave the install and build commands blank. The output directory is `.` and the site needs no build step. Keep the settings in `vercel.json` so Home resolves at `/` and the other pages retain `.html`. The custom `404.html` uses root-relative links at any URL depth. It has `noindex` and is excluded from the sitemap.

The current origin is `https://anjwan-landscaping.vercel.app`. To move the site, substitute the new HTTP or HTTPS origin in this command and redeploy.

```sh
node scripts/set-site-url.mjs https://real-domain
```

The script takes the current origin from the Home canonical link. It updates canonical and social URLs in the HTML files, including the service pages and `404.html`, plus `sitemap.xml`, `robots.txt` and this README. Repeating the command with the same origin makes no changes.

## Mobile loading

Keep responsive WebP variants in `images/`. Each photograph has `srcset`, `sizes`, intrinsic `width` and `height`, and alternative text. Hero images load eagerly. Their responsive preloads match the picture sources and sizes, with `fetchpriority="high"` on both the preloads and the hero image. Photographs below the hero use `loading="lazy"` and `decoding="async"`.

The only stylesheet is `site.css`. Its self-hosted WOFF2 fonts use `font-display: swap`. Each page preloads the display and body fonts for the first screen. Home also preloads the Arabic name subset, as does Contact on tall phones where the name enters the first screen. The browser defers `site.js` until parsing finishes.

## Contact and photography

The owner still needs to confirm **050 623 6910** for WhatsApp. The Google rating was not read live. No star rating appears. The closing section links to “Read our reviews on Google”.

The photographs are **Style inspiration**. They illustrate garden ideas and do not show the client’s work.

## Local checks

Run these commands from the repository root with Node.js, Chrome, Hallmark, the shared dependencies in `qa/node_modules`, and Python with Pillow and NumPy.

```sh
node qa/sloplint.mjs
node qa/check.mjs
node qa/hero-contrast.mjs
node qa/hero-brightness.mjs
python3 qa/contrast.py
node qa/lh.mjs
```

The mobile audit writes one JSON file per content page to `lighthouse/` and a table to `lighthouse-summary.md`. QA tools and local reports are excluded from deployment. Repeat the mobile audit on the live host before launch.
