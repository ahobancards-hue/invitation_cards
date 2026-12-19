# Wedding invitation: envelope, scratch hearts, day/night

Reference studied: https://tanay-dhanashri.vercel.app/ (made by Vivaah Invites).
We build the same kind of experience with our own code, artwork, wording and branding.
Do not copy their images, video, music, text, code or credit.

## Flow
1. **Cover**: closed envelope, wax seal, invite line appearing word by word, "Tap to Open" (blinking).
   Tap: music starts, envelope opens (~6 s video), text breaks into sparkles at ~4 s, white glow, hero.
2. **Hero** (full screen): "WE ARE GETTING MARRIED", two script names with "&", "Scroll to explore".
   Day/night switch top right (starts day, turns night by itself after ~2 s unless tapped).
   On scroll: background moves slower and zooms a little, text lifts and fades.
3. **Invitation**: emblem, shloka, request line, groom + parents + grandparent, "With", bride + same. Drifting petals.
4. **Save the date** (dark): 3 gold heart scratch cards (day, month, year). A heart counts at ~18% scratched.
   All three: gold melts, confetti from both sides, date + live countdown.
5. **Moments**: 5 photos, auto crossfade every 3 s, swipe, dots.
6. **Venue**: photo, hall name, ceremony, time, address, "View on maps".
7. **Thank you** (dark): emblem, message, names, dotted date, "Back to the invitation", family regards, our credit.
Round music button bottom right on every screen.

## Look
- Colours: rust #7a2314, deep maroon #4a120a, cream #f3e6d3, gold #d9b27a, pale blush for light sections.
- Fonts (Google Fonts): Satisfy / Pinyon Script (names, headings), Cormorant Garamond (body), Montserrat spaced caps (labels).
- Motion: word-by-word text, breathing seal, bobbing scroll cue, falling petals, gold shine, heartbeat divider.

## Ours should be better at
- Laptop: the reference stretches its tall hero picture, so it is badly cropped and the names are hard to read.
  We use separate wide pictures and a soft shade behind the names.
- Weight: reference is one ~6 MB file. We use separate, compressed files so the cover shows quickly.

## Needed from client
Names, date and time, venue + map link, parents and grandparents, shloka/religion, 5 couple photos,
venue photo, song, what they liked most in the reference.
