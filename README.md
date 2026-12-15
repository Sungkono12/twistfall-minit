# Twistfall — PlayCanvas + Minit Jam

Theme: **Twist and Change**. One mechanic (tap to drop a sliding block onto
a 3D tower built with the PlayCanvas engine via npm); rules twist every
4 blocks (mirrored slide → faster → shrinking). Stack 16 to win, 3 misses
ends the run. Portrait-friendly, tap/Space, short session.

Build: `npm i && npx esbuild src-main.js --bundle --minify --outfile=bundle.js`
Play: open `index.html` (bundle.js included) or the GitHub Pages link.
Original AI-assisted code/assets, MIT.
