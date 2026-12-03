# Lit-a-mole

[![CI](https://github.com/danilopezsebastian-sngular/topos/actions/workflows/ci.yml/badge.svg)](https://github.com/danilopezsebastian-sngular/topos/actions/workflows/ci.yml)

Hi! I'm Daniel and this is Lit-a-mole, an exercise project of a Whack-a-mole PWA game developed with Lit. The goal of this project is to practice Lit concepts, build a little game and have some fun!

**Play it**: https://danilopezsebastian-sngular.github.io/topos/

|                                             Home                                             |                                  Settings                                   |                                           Playing                                           |
| :------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------: |
| ![Home screen with the mole, the title and the player name form](docs/screenshots/home.webp) | ![Game mode and difficulty menu over the board](docs/screenshots/menu.webp) | ![A game in progress with lives, score and a POW on a hit mole](docs/screenshots/game.webp) |

The project is divided into phases, of which you can read a [development log](DEVLOG.md).

**Status**: Completed ([wrap-up](DEVLOG.md#wrap-up))

**Tech Stack**: Lit, TypeScript, Vite, Vitest (browser mode + Playwright), oxlint, Prettier, GitHub Actions and GitHub Pages.

**Requires**: Node 26 (see `.nvmrc`), pnpm 12

## The game

Lit-a-mole is basically a Whack-a-mole game: you need to hit as many moles as possible within the time or lives limit.

When you start the game, you'll need to enter your name. The name must be between 3 and 10 characters, not counting leading or trailing spaces.

After entering your name, you'll be greeted with the options screen where you'll pick a mode and a difficulty.

### Game modes

You can play Lit-a-mole with either a **time limit** or a **lives limit**.

In **Time mode**, you'll need to hit as many moles as you can within the selected time limit: 30, 60 or 90 seconds. In **Lives mode**, you'll start with 3, 5 or 10 lives and you will lose one life each time a mole gets to escape alive.

In both modes, you will earn a certain number of points for each mole hit (see Difficulty levels below).

Also in both modes, every hit has a short cooldown, and a miss has a longer one: if you try to hit an empty hole, you will **miss** the hit and will be unable to hit again until the animation finishes, so be careful!

### Difficulty levels

There are three difficulty levels, each affecting the speed of the moles and the score granted with each successful hit:

- Easy mode: 10 points per hit, moles show for 1000 ms
- Medium mode: 20 points per hit, moles show for 750 ms
- Hard mode: 30 points per hit, moles show for 500 ms

## Accessibility and controls

The game can be played with a mouse, with touch controls, or with keyboard.

Press `spacebar` to **start** a game. If you start it from the keyboard, the board gets the focus when the countdown ends; otherwise you can reach it with Tab. On the board, use the **arrow keys** to move between holes and `Enter` to **hit**.

The game can be **paused** by clicking the "Pause" button or by pressing `spacebar`. Click the "Resume" button or press `spacebar` again to **resume**.

You can **quit** a game by clicking the "Quit" button or by pressing `escape`.

Every animation respects your system's reduced motion setting (`prefers-reduced-motion`): movement turns into fades or goes away.

## Install it and play offline

Lit-a-mole is a PWA, so you can install it from your browser like a native app: "Install" in Chrome's address bar or menu, or "Add to Home Screen" from Safari's share menu on iOS. After opening it once online, it works without a connection, even in airplane mode.

## Beyond the brief

Vibration on every hit, two game modes, full keyboard play and the installable PWA go beyond what the challenge asked for. The [wrap-up in the development log](DEVLOG.md#wrap-up) lists them, along with the ideas that were left out.

## Getting started

```sh
git clone https://github.com/danilopezsebastian-sngular/topos.git
cd topos
nvm use        # or install Node 26 any other way
pnpm install
pnpm exec playwright install chromium   # browser for the tests, once
pnpm dev       # dev server at http://localhost:5173/topos/
```

| Script              | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `pnpm dev`          | Starts the Vite dev server with hot reload                    |
| `pnpm build`        | Type-checks with `tsc` and builds for production into `dist/` |
| `pnpm preview`      | Serves the production build locally                           |
| `pnpm test`         | Runs the tests once in headless Chromium                      |
| `pnpm test:watch`   | Runs the tests in watch mode                                  |
| `pnpm lint`         | Lints with oxlint, including type-aware and Lit rules         |
| `pnpm format`       | Formats every file with Prettier                              |
| `pnpm format:check` | Checks formatting without writing (what CI runs)              |

Every push and pull request runs lint, format check, tests and build on GitHub Actions. Merges to `main` are deployed to GitHub Pages automatically.

## About the use of AI in this project

This project was built with the help of AI assistants, but I would like to leave a little disclaimer:

This is first and foremost a learning project, so having an agent write the app for me would defeat the purpose. **All of the application logic and code is my own work.** I used AI as a tutor and assistant: to plan the learning path in phases, point me to documentation, discuss design decisions, review my pull requests, and help with setup and chore files (tooling config, CI) and part of the tests.

Artwork, animations and some styles are also AI-generated under my supervision.

## License

[MIT](LICENSE)
