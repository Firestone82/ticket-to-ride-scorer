# Ticket to Ride Scorer

Score calculator for the board game Ticket to Ride: Europe. Tap in the routes, tickets, stations and the longest route, and it ranks up to five players.

[![CI](https://github.com/Firestone82/ticket-to-ride-scorer/actions/workflows/ci.yml/badge.svg)](https://github.com/Firestone82/ticket-to-ride-scorer/actions/workflows/ci.yml) ![Angular](https://img.shields.io/badge/Angular-22-red) ![TypeScript](https://img.shields.io/badge/TypeScript-6-blue) ![Node.js](https://img.shields.io/badge/Node.js-22%2B-green) ![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-black) ![License](https://img.shields.io/badge/License-MIT-yellow)

**Live demo:** [firestone82.github.io/ticket-to-ride-scorer](https://firestone82.github.io/ticket-to-ride-scorer/)

## Features

- **Routes:** tap a length to claim a route. The 45 trains are counted down, and a route that no longer fits cannot be added
- **Tickets:** completed tickets add their value, the others subtract it. Base game values are one tap away, and any other value can be typed in
- **Stations and the longest route:** points for stations left, and a bonus that several tied players can share
- **Results:** ranking with a breakdown for each player and the official tie-breaks
- Five player colours, undo, and a game that survives closing the page
- English and Czech, light and dark mode, phone and desktop layout
- Runs entirely in the browser; no data leaves your device

## Showcase

<p>
  <img src="docs/screenshots/routes.png" alt="Routes" width="23%">
  <img src="docs/screenshots/tickets.png" alt="Tickets" width="23%">
  <img src="docs/screenshots/bonuses.png" alt="Bonuses" width="23%">
  <img src="docs/screenshots/results.png" alt="Results" width="23%">
</p>

![Desktop layout](docs/screenshots/desktop.png)

## Scoring

| Route length | 1 | 2 | 3 | 4 | 6 | 8 |
| --- | --- | --- | --- | --- | --- | --- |
| Points | 1 | 2 | 4 | 7 | 15 | 21 |

- Completed ticket: plus its value. Ticket not completed: minus its value
- Every station left: 4 points
- Longest route: 10 points, for every player tied for it
- Ties: most completed tickets, then fewest stations used, then the longest route

The rules live in [src/app/core/scoring.ts](src/app/core/scoring.ts), the texts in [src/app/core/i18n.ts](src/app/core/i18n.ts). Every component has its own folder in [src/app/components](src/app/components), with the components it is made of inside.

## Requirements

- Node.js 22.22.3+ or 24.15+
- npm 10+

## Setup

```bash
git clone https://github.com/Firestone82/ticket-to-ride-scorer.git
cd ticket-to-ride-scorer
npm install
npm start
```

The app runs at `http://localhost:4200`. `npm run build` puts a static site in `dist/ticket-to-ride-scorer/browser`.

Other scripts: `npm test` (Vitest), `npm run lint` (ESLint), `npm run format` (Prettier).

Every push to `master` is linted, tested, built and published to GitHub Pages by [the CI workflow](.github/workflows/ci.yml).

## License

[MIT](LICENSE)

This is an unofficial fan project, not affiliated with Days of Wonder. Ticket to Ride is a trademark of its owner.
