# Kokoro voice clips

Every game speaks with pre-made Kokoro TTS clips (`<game>/audio/*.mp3` + `audio/index.js`).
Lines without a clip (player names, typed text) use the browser voice as before.

- `kvoice.js` – the player (master copy). `node install.js` copies it into every game as `js/kvoice.js`.
- `harvest.js` – collects the spoken English lines of each game → `jobs/<slug>.json`.
  What is spoken is set in `rules/<slug>.json` (data paths) and `extra/<slug>.txt` (runtime lines).
  Some extra files are made by `extra/<slug>.gen.js` – re-run those first when the game's text changes.
- `gen.py` – makes the missing mp3s (af_heart = female, am_michael = male), removes unused ones, writes `audio/index.js`.

After changing a game's spoken text:

```
node extra/<slug>.gen.js        # if that game has one
node harvest.js <slug>
python gen.py <slug>            # needs kokoro-onnx, ffmpeg, ~/.cache/kokoro model files
```

Then commit the game's `audio/` folder and run `node tools/sync-games.js` for the hub.
