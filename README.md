# Rainy & Shinto — Betrothal Invitation

Static site (HTML + CSS + JS), ready for Vercel: import the folder, no build step.

## Files
| File | Purpose |
|---|---|
| assets/opening.mp4 | Opening video (unmodified, 720x1280, 8 s, played once, muted) |
| assets/opening-poster.jpg | First frame of the video (shown before/while it starts) |
| assets/hero-poster.jpg | Exact last frame (frame 192/192) of the video, used as the hero background |
| assets/og-image.jpg | 1200x630 WhatsApp / social preview |
| assets/song.mp3 | Background music (carried over from the original site) |
| assets/bg-tuscan.jpg, couple-footer-bg.jpg | Original page backgrounds (scenery only, no people) |

## Edit in script.js (`CONFIG`)
- `ceremonyMapUrl`, `receptionMapUrl` — paste Google Maps links; buttons stay hidden while empty.
- `eventDate` — `2027-01-04T11:30:00+05:30` (countdown + calendar).
- `calendar.durationMinutes` — no end time was supplied, so 60 minutes is used for the calendar file.
- `gallery` — add photo objects to reveal the "Our Moments" section (hidden until then).

## Before publishing
The site URL in index.html meta tags (canonical, og:url, og:image, twitter:image) is **https://rainy-shinto.vercel.app/** — an assumption. Replace it if your domain differs; WhatsApp needs the absolute og:image URL.

If you replace the opening video, re-extract both frames (first -> opening-poster.jpg, last -> hero-poster.jpg) and adjust `--bg-pos-y` / the hero text offset in index.html if the cross moves.
# rainy-shinto-betrothal
