# Back to Zero

A meditation app for the Flowtime headband. Plain files, no build step.

- **Run it:** serve this folder over HTTPS (or `python3 -m http.server` on your own computer) and open it. Opening `index.html` straight from the disk works less well: no install, no offline use, no Bluetooth.
- **Install on iPhone:** open the address in Safari, tap Share, then Add to Home Screen.
- **Connect a headset:** Chrome or Edge on Android, Mac and Windows, or the Bluefy browser on iPhone. See `iphone-bluetooth.md`.
- **Move your record:** More, My data, Download. Then Import Results in the other copy.

`app.js` is the interface, `headset.js` the Bluetooth link, `lab/insight.js` the scores and learning, `lab/` the original experiment, and `zero.js` the journal, roadmap, sky and teachings. After changing any file, raise `V` in `sw.js` so installed copies update.
