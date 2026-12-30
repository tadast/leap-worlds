# Leap Worlds

A browser game for active children. The camera sees steps to the left and right, jumps, and ducks. No data about the child leaves the computer.

Play: https://www.codeme.lt/leap-worlds/

## Run it on your computer

You need Node 22 or later. There is nothing to install.

```bash
node server.mjs
```

Then open http://localhost:8124. The game also works on each static host with HTTPS.

## Run the tests

```bash
node --test test/*.mjs
```

## Structure

- `index.html`, `privacy.html`: the landing page and the privacy statement
- `play.html`: the game
- `manifest.webmanifest`, `images/icons/`: the name and the icons for the home screen of a phone or a tablet
- `motion-test.html`: a test of the motion detection
- `src/`: the game logic
- `src/characters.js`: the list of the characters. Their shapes are in `src/view3d/characters/`, one file for each character
- `src/soundtracks.js`: the music of each world, as data. `src/instruments.js` makes the sounds
- `src/view3d/`: the 3D picture, with one file for each world in `worlds/`
- `audio/voice/`: the recorded words
- `video/explainer.mp4`: the video on the landing page. It shows the game at the time of the recording, so record it again after a large change

If you change the import map in `play.html`, change its hash in the security policy too. `test/pages.test.mjs` checks it.

## Other software

- [Three.js](https://threejs.org) (MIT)
- [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe) (Apache 2.0)
- The voice comes from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0)

## License

[MIT](LICENSE)
