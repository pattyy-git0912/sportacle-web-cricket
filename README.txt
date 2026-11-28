# Motion Cricket 3D – browser prototype

## Files
- `index.html`: laptop game screen
- `controller.html`: iPhone controller with motion + touch controls
- `game.js`: Three.js scene and simple prototype gameplay
- `controller.js`: phone input and PeerJS connection
- `style.css`: styling

## Run without installing software
This project uses browser-loaded libraries from CDNs, so an internet connection is required. No Node.js or Python package install is needed.

For a quick local preview, open `index.html` in a modern browser. Some browsers restrict ES modules on `file://`; if that happens, upload the folder to a static HTTPS host (for example GitHub Pages or Netlify) using their website upload flow.

## Connect phone
1. Open the hosted `index.html` on your laptop.
2. Wait for the room code to appear.
3. Open the same hosted site plus `/controller.html` on your iPhone.
4. Enter the room code and tap Connect.
5. Tap Enable Motion Sensor and grant permission.
6. Use touch buttons or swing/bowling movements.

Both devices must have internet. iPhone motion permission generally requires HTTPS and a user tap.

## Keyboard fallback
- `B`: bowl
- `Space`: bat shot
- `R`: reset

## Important prototype limitations
This is a starter prototype, not a finished commercial cricket simulator. It has a basic 3D stadium, ball movement, controller pairing and rudimentary scoring. Realistic player rigs, detailed animations, calibrated gesture recognition, bowling speed/line/length, multiplayer security, audio, and polished physics are future development steps. Public PeerJS signaling is used for the prototype; production hosting should use a reliable signaling/backend setup.
