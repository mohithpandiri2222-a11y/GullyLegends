# GullyLegends — 2D Indian Street Cricket

A vibrant, zero-dependency 2D side-view HTML5 Canvas street cricket game hosted on **Cloudflare Pages** (connected to **GitHub**).

## Features

- **Core Gameplay**: Auto bowler, side-view camera following the ball, 4 Indian street maps (`Classic Indian Gully`, `Apartment Street`, `Village Cricket`, `Market Street`), Quick Match / Practice / Challenge menu items, standard cricket scoring (runs, wickets, overs, strike rate), and gully-specific rules.
- **Two Fielders Only**: Exactly two active outfielders (original IDs `1` and `2`, keeping the pitch clear) with existing movement and catching logic preserved.
- **Two Batting Actions**:
  - **Ground Shot**: Low, fast drive (`GROUND` button, `←` / `A` / `G`, or tap left side of canvas).
  - **Lofted Shot**: High aerial slog (`LOFT` button, `→` / `D` / `L` / `SPACE`, or tap right side of canvas).
- **Street Cricket Events**:
  - **Six over buildings**: Clearing a boundary-zone building's roofline on the full awards a `SIX!` banner, 6 runs, and big crowd cheer.
  - **Aunty's window**: Aunty stays inside her building/hut window (not on the road). A direct aerial hit (without touching the ground first) adds **+3 runs only** (no separate +10/+8), cracks/breaks the glass, and pauses for 5 seconds. Ground bounces don't count or break the window. On the **3rd direct hit**, she refuses to return the ball and the match ends.
  - **Market open shops**: Shops on `Market Street` are open. Hit balls have a **20% chance** of entering a shop (**5%** on `PERFECT` timing), scoring **0 runs** with **2 warnings** total (2nd warning ends the match).
  - **Crowd reactions**: Balcony spectators celebrate big hits (`triggerCrowdMood('big')`), react to window events, and lament wickets (`triggerCrowdMood('sad')`).
  - **Street dog chase**: Cosmetic indie street dog runs to the ball when it stops rolling or times out (`DEAD BALL`), barks `WOOF!`, and fades out.
  - **Parked vehicle bounces**: Realistic horizontal/top bounce off existing parked scooters, bicycles, autos, cars, and tractors.
- **Dynamic Weather & Time of Day** (purely cosmetic — no physics or rule changes):
  - **Sunny**, **Cloudy**, **Rain** (diagonal rain streaks + subtle thunder flashes), **Night** (deep navy sky, moon & stars, bright tennis ball halo, and realistic map-specific light sources: hut lamps in Village, lit building windows in Classic Gully, dim windows + streetlamps in Apartment Street, open shops + streetlamps in Market Street), or **Random** each match.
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

## Deployment (GitHub + Cloudflare Pages)

This repository is deployed as a static site via **Cloudflare Pages** (unlimited static bandwidth and requests, free HTTPS, automatic deploys on every push to `main`):

1. Connect `mohithpandiri2222-a11y/GullyLegends` in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Use these build settings:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `gully-cricket`
3. Click **Save and Deploy**.

## Project Structure

```text
├── README.md                # Local run & Cloudflare Pages deployment guide
└── gully-cricket/           # Publishable static site (build output directory)
    ├── index.html
    ├── style.css
    ├── game.js
    └── assets/
        └── favicon.svg
```

## Notes

- All asset paths are relative (`assets/favicon.svg`, `style.css`, `game.js`).
- No hardcoded `localhost` URLs, API keys, credentials, `alert()` popups, or debug `console.log()` calls.
- **Audio muted on mobile**: Browsers require a user tap before playing Web Audio — sound unlocks automatically on the first button press.
