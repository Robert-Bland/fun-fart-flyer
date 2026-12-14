# Fun Fart Flyer

[Play in your browser](https://robert-bland.github.io/fun-fart-flyer/)

Tap to start, then tap again to fly. Click or press Space on a computer. Escape pauses. Each red bean earns 2 points, each golden bean earns 5, and each pair of obstacles cleared earns 1. Choose My faces to take or select a picture, drag it into place, zoom and give it a nickname. Choose Player to return to the cartoon pilot.

## Run locally

Install Node.js LTS and run these commands from the project folder.

```sh
npm install
npm test
npm run dev
```

Open the printed address including /fun-fart-flyer/. Add ?debug=1 for collision shapes, speed, gap, FPS and invincibility. Debug games never save scores.

Run `npm run build` then `npm run preview` to test the Vite PWA. Run `npm run portable` for a separate self-contained dist/Fun-Fart-Flyer.html and a fallback site with a handwritten worker. Open the HTML file in a desktop browser to play without a server. For installation use the hosted HTTPS version.

## Tuning

Edit src/game/config.ts. Lower gravity or increase thrust for longer climbs. Increase gap and minGap for easier openings. Keep minGap below gap, maxSpeed above speed and capScore positive. Increasing spacing gives more time between gates. Keep maxJump small enough that consecutive openings are reachable. goldChance is a fraction, so 0.1 means 10%. Check changes at both early and late difficulty. Gameplay uses logical pixels, seconds and a fixed 120 Hz tick.

## Deployment

Use a public GitHub repository named fun-fart-flyer. Select Settings → Pages → Source → GitHub Actions. Push to main. The Publish game workflow installs dependencies on Node LTS, runs tests, checks TypeScript, generates icons and publishes dist to GitHub Pages. Watch Actions for the deployment link. If renaming the repository, update base in vite.config.mjs.

## Install on your phone

On iPhone, open the site in Safari → Share → Add to Home Screen → Add. Enable Open as Web App if offered. On Android use Chrome → menu → Add to Home screen → Install. Launch online once, then close and reopen in airplane mode to check the cache. Tap the refresh banner between games to accept updates.

## Privacy

Only circular crops and nicknames are saved in IndexedDB. Scores, selected face ID and preferences stay in browser storage. Photos never upload. Removing a face leaves its nickname in old scores until you clear the leaderboard. Clearing site data removes local game data. Browser profiles and installed apps may have separate storage.

## First upload from Windows

Extract the entire ZIP, then double-click Publish.cmd with Git for Windows installed. It clones the new repository in a temporary folder and pushes the game only if the current commit is the initial Pages setup. Sign in to GitHub if prompted. For later edits, use a normal git clone and push.
