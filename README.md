# Ticket to Ride Scorer

Score calculator for the Ticket to Ride board games. Pick the version you play, tap in the routes, tickets and bonuses, and it ranks up to five players.

[![CI](https://github.com/Firestone82/ticket-to-ride-scorer/actions/workflows/ci.yml/badge.svg)](https://github.com/Firestone82/ticket-to-ride-scorer/actions/workflows/ci.yml) ![Angular](https://img.shields.io/badge/Angular-22-red) ![TypeScript](https://img.shields.io/badge/TypeScript-6-blue) ![Node.js](https://img.shields.io/badge/Node.js-22%2B-green) ![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-black) ![License](https://img.shields.io/badge/License-MIT-yellow)

**Live demo:** [firestone82.github.io/ticket-to-ride-scorer](https://firestone82.github.io/ticket-to-ride-scorer/)

## Features

- **Versions:** Europe, USA, USA 1910, USA 1910 Mega, Nordic Countries and Switzerland, each with its own trains, route lengths and bonuses; any other map can be set up as a custom one
- **Routes:** tap a length to claim a route. The trains are counted down, and a route that no longer fits cannot be added
- **Tickets:** completed tickets add their value, the others subtract it. The values of the version are one tap away, and any other value can be typed in
- **Bonuses:** points for stations left, the longest route, which several tied players can share, and the most completed tickets, worked out from the tickets entered
- **Results:** ranking with a breakdown for each player and the official tie-breaks
- Five player colours, undo and redo, and a game that survives closing the page
- English and Czech, light and dark mode, phone and desktop layout
- Runs entirely in the browser; no data leaves your device

## Showcase

<p>
  <img src="docs/screenshots/versions.png" alt="Picking the version" width="19%">
  <img src="docs/screenshots/routes.png" alt="Routes" width="19%">
  <img src="docs/screenshots/tickets.png" alt="Tickets" width="19%">
  <img src="docs/screenshots/bonuses.png" alt="Bonuses" width="19%">
  <img src="docs/screenshots/results.png" alt="Results" width="19%">
</p>

![Desktop layout](docs/screenshots/desktop.png)

## Scoring

A route scores the same on every map:

| Route length | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Points | 1 | 2 | 4 | 7 | 10 | 15 | 18 | 21 | 27 |

The rest depends on the version:

| Version | Trains | Route lengths | Longest route | Most tickets | Stations |
| --- | --- | --- | --- | --- | --- |
| Europe | 45 | 1-4, 6, 8 | 10 | - | 3, 4 points each left |
| USA | 45 | 1-6 | 10 | - | - |
| USA 1910 | 45 | 1-6 | - | 15 | - |
| USA 1910 Mega | 45 | 1-6 | 10 | 15 | - |
| Nordic Countries | 40 | 1-6, 9 | - | 10 | - |
| Switzerland | 40 | 1-6 | 10 | - | - |
| Custom | any | 1-9 | any | any | any, plus extra points |

- Completed ticket: plus its value. Ticket not completed: minus its value
- Both bonuses go to every player tied for them
- Ties: most completed tickets, then fewest stations used, then the longest route

Versions whose rules need more than this (such as United Kingdom, Heart of Africa, Japan or Rails & Sails) are not covered; a custom game with extra points added by hand gets close.

The versions live in [src/app/core/versions.ts](src/app/core/versions.ts), the scoring in [src/app/core/scoring.ts](src/app/core/scoring.ts), the texts in [src/app/core/i18n.ts](src/app/core/i18n.ts). Every component has its own folder in [src/app/components](src/app/components), with the components it is made of inside.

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
