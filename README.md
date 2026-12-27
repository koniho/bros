# BROS

*Hey man, you busy this weekend?*

Two friends keep finding each other throughout history. One of them needs a hand. The other should probably ask a few more questions.

BROS is a point-and-click adventure concept about male friendship. The interactive concept page pairs the same invitation in six languages with antique-style illustrations. Four short scenes let you try an action and hear your friend's response.

![Four illustrated adventures](docs/plate.webp)

[Explore the interactive concept page](https://koniho.github.io/bros/)

[Play The Removal — local two-player couch prototype](https://koniho.github.io/bros/couch/)

On PC, P1 toggles grip with Space or gamepad A and steers with WASD or the left stick. P2 uses the mouse. Grab both ends, turn once, follow P1 through the door, then release both ends inside the outline. Use **Copy Skydive prompt** to try a screen-controlled partner. No AI service is built in.

## Development notes

- [Pitch, story and gameplay](concept/GAME.md)
- [Art direction and multilingual opening](concept/ART.md)
- [Research notebook with 22 historical and literary starting points](concept/Bros-Research.md)

## Preview the concept

Run `python3 -m http.server 8000 --directory docs` from the repository root and open http://localhost:8000. The page uses plain HTML, CSS and JavaScript with locally hosted images and fonts.

For GitHub Pages, select **Deploy from a branch**, **main** and **/docs**. Only the static page is published to Pages. The research and design documents live in the repository.

The illustrations are original AI-generated concept art. Historical settings are interpretive. Font licenses accompany the fonts in [docs](docs/).
