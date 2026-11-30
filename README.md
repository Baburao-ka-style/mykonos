# Mykonos Nashik: website concept

A concept website for [Mykonos](https://www.instagram.com/mykonos.nashik/), a Greek-themed vegetarian restaurant on College Road, Nashik. This is not the restaurant's official site.

The page follows one evening. It opens at sunset, walks through the blue door into a photo of the real dining room, and a clock runs to 4:00 AM, closing time, as you scroll.

## What's on the page

| Section | What it does |
| --- | --- |
| Arrival | 3D courtyard. Drag the slider from 11 AM to 4 AM to change the light. Tap the tree to shake petals loose. Scroll to open the door. |
| Menu | The restaurant's ceramics niche in 3D. Each of the nine pieces opens part of the menu. Includes search, plus Signature and Jain filters. |
| Plates | Plates cut out from real photos. They roll in as you scroll and spin when dragged. |
| Long table | Scroll to move across a photo of the full table. |
| Drinks | Pick a drink to see its ingredients pour in layers. |
| Parties | Choose a package and guest count for an estimate, then ask on WhatsApp. |
| Midnight | Late-night menu under string lights that swing with the cursor. |
| Visit | Details, directions, and a booking form that opens a prepared WhatsApp message. |

## Run it

Needs Node 20.19 or newer.

```sh
npm install
npm run dev
```

`npm run build` writes the production site to `dist/`. Vercel detects Vite automatically, so no settings are needed.

## Change it

- **Dishes, prices, drinks and packages:** `src/data/menu.js`
- **Address, hours, ratings and text:** `index.html`
- **WhatsApp number:** `PHONE` in `src/main.js`, and the `tel:` and `wa.me` links in `index.html`
- **Opening hours:** `openNow()` in `src/main.js`
- **Colours and type:** the top of `src/style.css`
- **Photos:** `public/img/`. Keep the same file names. New plate cutouts need transparent backgrounds. If you replace `room.webp` or `table.webp`, also update the matching points and image sizes in `src/main.js` (and the room's starting aspect ratio in `src/scenes/courtyard.js`).

## Before this becomes a real site

- Get the restaurant's approval for the photos, logo and text. The photos and logo come from its public Zomato and Instagram pages. They belong to their owners and are used here only to show the concept.
- Ask the restaurant to check the prices, dish names in the photo captions, and the "first Greek-themed restaurant" line.
- Remove the `noindex` tag in `index.html` so search engines can list the site, and update the note in the footer.

Built with Vite, Three.js, GSAP and Lenis. Fonts are Commissioner and Mynerve, both under the Open Font License.
