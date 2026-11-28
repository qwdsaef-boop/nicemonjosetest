# nicemonjose.com redesign

A single-page site in plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Folder structure

```
index.html                 All page content, meta tags and JSON-LD schema
css/style.css              Styles, including responsive and reduced-motion rules
js/main.js                 Interactions (vanilla JS, no libraries)
fonts/                     Manrope and DM Sans, self-hosted WOFF2 (Latin subset)
images/
  nicemon-jose-portrait.webp   About section portrait
  og-image.jpg                 Social share image, 1200 x 630
  favicon.svg, apple-touch-icon.png
  projects/*.webp              Homepage screenshots of client sites (960 x 600)
llms.txt                   Summary of the site for AI crawlers
```

## Deploying

1. Back up the current site.
2. Upload everything in this folder to the site root.
3. Keep your existing `images/nicemon-jose.jpg` on the server. The Person schema points to it as the profile image. This package does not include it, so nothing gets overwritten.
4. If you already have `robots.txt` or `sitemap.xml`, leave them as they are. The page URL hasn't changed (`https://nicemonjose.com/`), so they still apply. You can update the sitemap's `lastmod` date.
5. After uploading, check the page in Google's Rich Results Test (for the FAQPage and Person schema) and run PageSpeed Insights.

## Contact form

The form still posts to your existing Formspree endpoint (`https://formspree.io/f/mbdnwdoo`). The same field names are kept, and there's a new `service` field. JavaScript sends the form in the background and shows a confirmation. Without JavaScript it falls back to a normal form post.

## Things to review before going live

- Client details: The project write-ups use public information and a general description of the work. Check that each client is fine being named and that the contributions are described the way you want.
- Rent It Online: I couldn't open rentitonline.ae (the site blocked the request), so this card has no screenshot or website link, and its description is kept general. Add details if you want them.
- Case studies: These stay anonymous, as on your current site. Every metric comes from your existing case studies. Nothing new was added.
- Hero cards: The traffic and keyword cards use real figures from case studies 1 and 3. The Core Web Vitals card is labelled as a sample, and the AI answer card is labelled as an example.
- Availability label: The nav says "Available for projects". Change it in `index.html` if that's not right.
- Portrait: The portrait WebP was made from your current photo at 633 x 843. For a sharper image on high-density screens, export a 900 x 1200 WebP from the original and replace `images/nicemon-jose-portrait.webp`.

## Updating screenshots

Use a 16:10 image, 960 x 600 WebP, and save it in `images/projects/` with the same file name. To add the Rent It Online screenshot, replace the `proj-shot proj-shot-type` block in that card with an `<img>`, following the other cards.

## Interactions at a glance

- The hero cards can be dragged with a mouse, or by their top bar on touch screens. To move them with a keyboard, focus a card and use the arrow keys (hold Shift for bigger steps). Cards stay inside their area and never cover the text. "Reset cards" puts them back.
- The project gallery can be dragged with a mouse, swiped on touch screens, or moved with the arrow buttons and arrow keys. Each card opens a details dialog.
- Expertise works as a list with a detail panel on desktop and as an accordion on mobile.
- Experience is a timeline. Select a role to expand it.
- Counters, reveal animations, the custom cursor, magnetic buttons and the floating cards all turn off when a visitor has reduced motion enabled.
