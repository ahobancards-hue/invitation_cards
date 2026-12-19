# Wedding invitation (envelope, day/night, scratch hearts)

- `images/`: raw images from the user. `python tools/prep.py` rebuilds `site/assets/`.
- `python tools/check.py`: checks files and date.
- Preview: "wedding5" (port 5525) in D:/wedding_resvp/.claude/launch.json.
- Music: `audio.mp3` (user's song), lowered 6 dB into `site/assets/audio/music.mp3`.
- Details are DEMO. Change names/venue/families in `site/index.html`; date is in `data-when` on `#date`
  and in the visible text (also update the line in tools/check.py).
- Not deployed.
