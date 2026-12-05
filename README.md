# Rainy & Shinto — Betrothal Invitation (bride-side)

Static site (plain HTML/CSS/JS, no build step). Deploy the folder as-is on Vercel.

## Files
| File | Purpose |
|---|---|
| assets/opening.mp4 | Opening video (supplied clip, unmodified), plays once when "Open Invitation" is tapped |
| assets/opening-poster.jpg | First frame of opening.mp4 (shown before play) |
| assets/hero-poster.jpg | Exact last frame of opening.mp4 — the hero background |
| assets/gallery/shinto-rainy-0N.jpg (+ `-800` versions) | **TEMPORARY PLACEHOLDERS** — replace with the couple's photos (1280x855 and 800x534, same names) |
| assets/og-image.jpg | WhatsApp/social preview (1200x675) |
| assets/song.mp3 | Background music (unchanged from the original) |
| assets/bg-tuscan.jpg, couple-frames.jpg, couple-footer-bg.jpg, venue-bg.jpg | Section backgrounds (unchanged) |

## Edit in script.js (top, `CONFIG`)
- `ceremonyMapUrl` — Google Maps link for St. John Nepumcian Forane Church, Parappur (betrothal ceremony). While empty, its "View Location" button is hidden.
- `receptionMapUrl` — Google Maps link for Mar Joseph Kundukulam Parish Hall, Parappur (reception). While empty, its button is hidden.
- `weddingDate` — countdown target (the betrothal ceremony): `2027-01-04T11:30:00+05:30` (IST). Never shows negative values.

## How the opening works
1. Visitor taps the seal → overlay text fades, video plays (muted), music starts, scrolling is locked.
2. When the video fires `ended`, the overlay fades out over the identical static hero-poster.jpg, then **Rainy & Shinto** fades in and scrolling unlocks.
3. If the video errors, is blocked, or never starts, the page goes straight to the final-frame hero with the names.

## Before publishing
Site URL in the meta tags (canonical, og:url, og:image, twitter:image) is `https://rainy-shinto-betrothal.vercel.app/` (proposed — confirm it matches the real Vercel URL) — change it in index.html if the final domain is different (the OG image must be an absolute URL).
