# BROS

*Hey man, you busy this weekend?*

Two friends keep finding each other throughout history. One of them needs a hand. The other should probably ask a few more questions.

BROS is a point-and-click adventure concept about male friendship. The interactive concept page pairs the same invitation in six languages with antique-style illustrations. Four short scenes let you try an action and hear your friend's response.

![Four illustrated adventures](docs/plate.webp)

[Explore the interactive concept page](https://koniho.github.io/bros/)

[Play The Removal — local two-player couch prototype](https://koniho.github.io/bros/couch/)

Blue walks with WASD or the left stick and grabs or releases with Space or gamepad A. Orange clicks a floor destination and uses Grab end, Stop and Let go. Both ends contribute to translation and rotation. Try the return trip after the first delivery. Run `node tests/couch.cjs` for simulation checks.

Use **Copy Skydive prompt** for an experimental screen-controlled partner on the same PC. The game runs locally in the browser, with no AI or networking built in. The apartment and movers are original AI-generated illustrations. The game uses a fixed-step 2D rigid couch with simplified collision constraints.

## Development notes

- [Pitch, story and gameplay](concept/GAME.md)
- [Art direction and multilingual opening](concept/ART.md)
- [Research notebook with 22 historical and literary starting points](concept/Bros-Research.md)

## Preview the concept

Run `python3 -m http.server 8000 --directory docs` from the repository root and open http://localhost:8000. The page uses plain HTML, CSS and JavaScript with locally hosted images and fonts.

For GitHub Pages, select **Deploy from a branch**, **main** and **/docs**. Only the static page is published to Pages. The research and design documents live in the repository.

The illustrations are original AI-generated concept art. Historical settings are interpretive. Font licenses accompany the fonts in [docs](docs/).
