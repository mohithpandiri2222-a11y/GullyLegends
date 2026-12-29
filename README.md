# Gully Cricket — 2D Indian Street Cricket

A vibrant, zero-dependency 2D side-view HTML5 Canvas street cricket game ready for static production hosting on **AWS Amplify Hosting**.

## Features

- **Preserved Core Gameplay**: Auto bowler, side-view camera following the ball, 4 Indian street maps (`Classic Indian Gully`, `Apartment Street`, `Village Cricket`, `Market Street`), Quick Match / Practice / Challenge mode menu items, standard cricket scoring (runs, wickets, overs, strike rate), and gully-specific bonus rules.
- **Two Fielders Only**: Exactly two active outfielders (original IDs `1` and `2`, keeping the pitch clear) with existing movement and catching logic preserved.
- **Two Batting Actions**:
  - **Ground Shot**: Low, fast drive (`GROUND` button, `←` / `A` / `G`, or tap left side of canvas).
  - **Lofted Shot**: High aerial slog (`LOFT` button, `→` / `D` / `L` / `SPACE`, or tap right side of canvas).
- **Street Cricket Events**:
  - **Six over buildings**: Clearing a boundary-zone building's roofline on the full awards a `SIX!` banner, 6 runs, and big crowd cheer.
  - **Aunty's window**: Aunty stays inside her building/hut window (not on the road). A direct aerial hit (without touching the ground first) adds **+3 runs only** (no separate +10/+8), cracks/breaks the glass, and pauses for 5 seconds. Ground bounces don't count or break the window. On the **3rd direct hit**, she refuses to return the ball and the match ends.
  - **Market open shops**: Shops on `Market Street` are open. Hit balls have a **20% chance** of entering a shop (**5%** on `PERFECT` timing), scoring **0 runs** with **2 warnings** total (2nd warning ends the match).
  - **Crowd reactions**: Balcony spectators celebrate big hits (`triggerCrowdMood('big')`), react to Aunty/window events, and lament wickets (`triggerCrowdMood('sad')`).
  - **Street dog chase**: Cosmetic indie street dog runs to the ball when it stops rolling or times out (`DEAD BALL`), barks `WOOF!`, and fades out.
  - **Parked vehicle bounces**: Realistic horizontal/top bounce off existing parked scooters, bicycles, autos, cars, and tractors.
- **Dynamic Weather & Time of Day** (purely cosmetic — no physics or rule changes):
  - **Sunny**, **Cloudy**, **Rain** (diagonal rain streaks + subtle thunder flashes), **Night** (deep navy sky, moon & stars, bright tennis ball halo, and realistic map-specific light sources: hut lamps in Village, lit building windows in Classic Gully, dim windows + streetlamps in Apartment Street, lit shops + streetlamps in Market Street), or **Random** each match.
  - Configurable inside **Settings** and displayed as a live chip on the HUD.
- **Desktop & Mobile Ready**: Responsive canvas scaling, safe-area insets, large touch-friendly shot buttons, keyboard controls, and Web Audio SFX.

## Local Run Instructions

No build step or npm packages are required. You can either:

1. Open `gully-cricket/index.html` directly in a browser, **or**
2. Serve the folder locally with Node.js:

   ```bash
   npx http-server gully-cricket -p 8080
   ```

   Then visit `http://localhost:8080`.

## Environment & Dependencies

- **Runtime**: Any modern desktop or mobile browser (HTML5 Canvas, ES6+, Web Audio API, LocalStorage).
- **Tooling**: **Node.js v24+** is recommended for AWS Amplify CLI and local static server tooling. No application dependencies need to be installed.

## AWS Amplify Deployment

### Option 1: Amplify Console (Gen 2)

1. Push this repository to GitHub, GitLab, Bitbucket, or AWS CodeCommit.
2. Open the **AWS Amplify Console** and create a new app connected to the repository.
3. Amplify automatically detects `amplify.yml` at the repository root:

   ```yaml
   version: 1
   frontend:
     phases:
       build:
         commands:
           - echo "No build needed"
     artifacts:
       baseDirectory: gully-cricket
       files:
         - '**/*'
     cache:
       paths: []
   ```

4. Deploy and open the generated Amplify HTTPS preview/production URL on both desktop and mobile.

### Option 2: Amplify CLI (Gen 3)

Ensure Node.js v24+ and the AWS CLI are configured, then deploy the static directory using `aws amplifygen3`:

```bash
aws amplifygen3 create --name gully-cricket
aws amplifygen3 deploy
```

After deployment completes, Amplify returns a preview URL (e.g. `https://preview-xxxx--gully-cricket.amplify.app`) to verify the live app.

> Note: Because this game is a single-page app without client-side URL routing, an `spa_fallback` rule is not required (though `"spa_fallback": "/index.html"` can be added if deep links are introduced later).

## Project Structure

```text
├── amplify.yml              # AWS Amplify Hosting build & artifact config
├── README.md                # Local run & deployment guide
└── gully-cricket/           # Publishable static site (baseDirectory)
    ├── index.html
    ├── style.css
    ├── game.js
    └── assets/
        └── favicon.svg
```

## Security & Pre-Deploy Checklist

- All asset paths are relative (`assets/favicon.svg`, `style.css`, `game.js`).
- No hardcoded `localhost` URLs, API keys, credentials, or secrets.
- No `alert()` popups or debug `console.log()` calls.
- Served over HTTPS automatically by AWS Amplify Hosting.

## Troubleshooting

- **Blank page or 404 assets**: Confirm `baseDirectory` in `amplify.yml` is set to `gully-cricket` and verify file casing (`index.html`, `style.css`, `game.js`, `assets/favicon.svg`).
- **Build failures**: Inspect the Amplify Console build logs; ensure Node.js v24+ is selected if running CLI tooling.
- **Audio muted on mobile**: Browsers require a user tap before playing Web Audio — sound unlocks automatically on the first button press.
