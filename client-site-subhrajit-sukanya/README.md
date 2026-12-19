# Wedding invitation (envelope, day/night, scratch hearts)

- `images/`: raw images from the user. `python tools/prep.py` rebuilds `site/assets/`.
- `python tools/check.py`: checks files and date.
- Preview: "wedding5" (port 5525) in D:/wedding_resvp/.claude/launch.json.
- Music: `new_aduio.mp3` (client's song, 32 s, loops) copied as `site/assets/audio/music.mp3`.
- Client: Subhrajit Sarkar & Sukanya Sen (copied from site5). Details filled by tools/client.py (run once only). Change names/venue/families in `site/index.html`; date is in `data-when` on `#date`
  and in the visible text (also update the line in tools/check.py).
- Not deployed.
