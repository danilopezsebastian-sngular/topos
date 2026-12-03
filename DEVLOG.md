# Development Log

A chronological record of how this project was built: what was done in each phase, the decisions behind it and what was learned along the way. Each phase links to the pull request (or commit) with the actual changes.

## Phases

- [Phase 0: Project setup](#phase-0-project-setup)
- [Phase 1: Lit basics](#phase-1-lit-basics)
- [Phase 2: Tooling and deploy](#phase-2-tooling-and-deploy)
- [Phase 3: Routing and player state](#phase-3-routing-and-player-state)
- [Phase 4: The game](#phase-4-the-game)
- [Phase 5: Visuals and feel](#phase-5-visuals-and-feel)
- [Phase 6: PWA](#phase-6-pwa)
- [Wrap-up](#wrap-up)

## Key decisions

| Decision                                                | Why (in one line)                                                                         | Phase |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----- |
| Lit + TypeScript                                        | Standards-based web components with a small runtime; aligned with the target team's stack | 0     |
| Vite                                                    | Native ESM dev server, official `lit-ts` template and it enables Vitest                   | 0     |
| Node 26 LTS, pinned in `.nvmrc`                         | Same runtime locally and in CI on the current LTS line                                    | 0     |
| pnpm 12, pinned via `packageManager`                    | Fast, disk-efficient and strict about undeclared dependencies; no Corepack needed         | 0     |
| Vitest Browser Mode + Playwright                        | Components are tested in a real browser, sharing Vite's config                            | 0     |
| GitHub Pages, History API routing + `404.html` fallback | Free static hosting next to the code, with real URLs                                      | 0     |
| English for code, commits and docs                      | Standard language for code and open source                                                | 0     |
| `.editorconfig` with tabs                               | Accessible indentation width; spaces where the format requires it (YAML)                  | 0     |
| MIT license                                             | Permissive and widely understood                                                          | 0     |
| Product name Lit-a-mole, element prefix `lam-`          | A bit of fun; the prefix keeps custom element names unique                                | 1     |
| Legacy decorators (`experimentalDecorators`)            | What the Lit template and most of its docs use; no `accessor` keyword needed              | 1     |
| `strict` declared explicitly                            | TypeScript 7 enables it by default, but the config should say so                          | 1     |
| `#src/*` subpath imports                                | No `../../` imports; a Node standard defined once in `package.json`                       | 1     |
| App shell + reusable components                         | `lam-app` only hosts things; components know nothing about the app                        | 1     |
| Prettier with zero config                               | Nothing to argue about; indentation comes from `.editorconfig`                            | 2     |
| oxlint instead of ESLint                                | typescript-eslint can't run on TypeScript 7; oxlint can, with type-aware and Lit rules    | 2     |
| `vitest-browser-lit` for rendering in tests             | Testing Library-style queries that see through Shadow DOM                                 | 2     |
| Tests next to their component (`*.test.ts`)             | Easy to find, and they move together with the component                                   | 2     |
| One CI workflow; deploy job only on `main`              | Nothing goes live unless lint, tests and build pass                                       | 2     |
| `404.html` copied in CI, `base: '/topos/'` everywhere   | The fallback is a GitHub Pages concern; dev and prod share the same URLs                  | 2     |
| `@lit-labs/router`, wrapped in an `AppRouter` class     | Lit's own router; the wrapper keeps its labs API in a single file                         | 3     |
| Routes as a typed `as const` map                        | `navigate("gmae")` doesn't compile, and the base path lives in one place                  | 3     |
| One `@lit/context` with data and actions                | Like a React context with `value={{ state, actions }}`, provided by `lam-app`             | 3     |
| Player saved in `localStorage`                          | Survives reloads and closing the tab                                                      | 3     |
| `Type` suffix on type aliases                           | Types and values are easy to tell apart at a glance                                       | 3     |
| Views tested with a fake context provider               | No router or `lam-app` needed to test a view                                              | 3     |
| `#src/` imports enforced by lint                        | Consistency without relying on memory; VS Code auto-imports use the alias too             | 3     |
| Game logic in a Reactive Controller                     | Plain class with no DOM, testable with a fake host and fake timers                        | 4     |
| One fixed 50 ms tick loop, deadlines counted in ticks   | One timer to start, pause and clear; 1000/750/500 ms map exactly to 20/15/10 ticks        | 4     |
| Configs as `as const` maps next to their domain         | Difficulty, modes and status follow the same pattern as the routes                        | 4     |
| `#private` fields in plain classes and controllers      | Real runtime privacy; `erasableSyntaxOnly` stays on, so no parameter properties or enums  | 4     |
| Score lives in the controller                           | It changes often; the global context would re-render every consumer                       | 4     |
| Time mode (30/60/90 s) and lives mode (3/5/10)          | The statement doesn't say when a game ends; both are easy to compare                      | 4     |
| 3 second countdown before playing                       | Gives the player time to get ready; it doesn't use game time                              | 4     |
| Selectors locked while playing                          | A game's score belongs to one difficulty and mode                                         | 4     |
| Cooldown after every hit, longer after a miss           | No spamming; the hammer animation shows how long it lasts                                 | 4     |
| A mole never appears where the previous one was         | It always looks like it moved; picked among the free cells                                | 4     |
| Random function and vibration injected                  | Deterministic tests without patching globals                                              | 4     |
| Cells are `<button>`s that hit on `pointerdown`         | Hits count on touch, even if the mole leaves before release; keyboard still works         | 4     |
| Vibration only where `navigator.vibrate` exists         | Android buzzes on a hit, iOS keeps working                                                | 4     |
| Sprites imported from `src/assets`, sources kept out    | Vite hashes what is used; generators and heavy originals don't bloat the repo             | 4     |
| Imports sorted by a Prettier plugin                     | Consistent order without relying on memory                                                | 4     |
| Design tokens as `--lam-*` custom properties            | Custom properties cross Shadow DOM, so one palette styles every component                 | 5     |
| Shared Lit styles composed in `static styles`           | Buttons and forms look the same everywhere, like a shared CSS module                      | 5     |
| Board sized with container query units                  | The largest square that fits, with no JavaScript measuring                                | 5     |
| Background and board as AVIF                            | 1.5 MB and 1.1 MB PNGs down to 130 KB and 100 KB, keeping transparency                    | 5     |
| Holes drawn in layers, the mole clipped between them    | The mole rises out of the ground with a plain CSS transform                               | 5     |
| Settings in a menu over the board, whole screen dimmed  | The board never moves, and the settings stay usable before and after a game               | 5     |
| Status as a HUD on the board, hearts for lives          | Reads as part of the game; lives left are visible at a glance                             | 5     |
| Countdown 3-2-1 at 600 ms per number                    | Still reads as a countdown, but the wait is shorter                                       | 5     |
| Space starts and pauses, Escape quits, Enter hits       | Playable without a mouse; the hints only show on pointer devices                          | 5     |
| Roving tabindex on the board, `inert` while stopped     | One tab stop instead of nine and no focus trap; nothing hidden is reachable               | 5     |
| Two-tone focus ring                                     | No single colour reaches 3:1 on grass, board and cream panels                             | 5     |
| Animations respect `prefers-reduced-motion`             | Movement turns into fades or goes away                                                    | 5     |
| `vite-plugin-pwa`, not a hand-written worker            | Workbox with the precache list built from the hashed output; it supports Vite 8           | 6     |
| Precache the whole build, no runtime caching            | Everything is static and hashed; there is no API to cache                                 | 6     |
| `navigateFallback` to `index.html`                      | Deep links like `/topos/game` load offline; the router does the rest                      | 6     |
| `autoUpdate` without reloading the page                 | A game in progress is never lost; the new version shows on the next open                  | 6     |
| Manifest `id`, `start_url`, `scope` in `/topos/`        | The installed app never leaves the GitHub Pages subpath                                   | 6     |
| Icons from the mole sprite, one maskable                | Same art as the game; Android can crop the maskable one safely                            | 6     |
| No custom install button                                | Browser install is enough, and iOS has no `beforeinstallprompt`                           | 6     |
| Home sends a saved player straight to the game          | The installed app always opens at `start_url`, which is home                              | 6     |

## Phase 0: Project setup

_2026-11-26 · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-0)_

No code yet: this phase was about setting up the repo and making the big calls before writing a single component.

I went with **Lit** because it's built on web standards (components are just custom elements with Shadow DOM) and it's the stack of the team this project is for, so learning it coming from React is half the point. **Vite** because it's fast, has an official Lit + TypeScript template and brings Vitest along, so the app and the tests share the same config.

Node 26 LTS is pinned in `.nvmrc` and pnpm 12 in `packageManager`. pnpm manages its own version now, so there's no need for Corepack, which Node stopped bundling anyway.

For tests I picked **Vitest Browser Mode with Playwright**, so components run in a real Chromium instead of jsdom. jsdom lacks `adoptedStyleSheets` (how Lit applies styles), real layout and APIs like vibration or service workers. Web Test Runner is the more classic choice for Lit, but Vitest feels like home after Jest. The price is slower tests and a browser download.

Hosting is **GitHub Pages** with real URLs (History API). Pages can't rewrite unknown paths to `index.html`, so the trick is to ship a copy of it as `404.html`. The catch: a first visit to a deep link answers with an HTTP 404 even though the page works fine. Hash routing would avoid that, but it gives uglier URLs and fits worse with Lit routers.

The rest is housekeeping: everything versioned is in English, `.editorconfig` uses tabs (spaces in YAML, which requires them), and the license is MIT.

**What I learned:** jsdom's problem with web components isn't Shadow DOM, it's that there's no real browser behind it. And static hosting needs a plan for SPA routes: hash routing and a `404.html` fallback solve the same problem at different costs.

## Phase 1: Lit basics

_2026-11-27 · [PR #1](https://github.com/danilopezsebastian-sngular/topos/pull/1) · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-1)_

Time to write some actual Lit. I scaffolded the project with Vite's `lit-ts` template, cleaned out the demo and renamed the game to **Lit-a-mole** (with `lam-` as the prefix for every custom element). Imports go through a `#src/*` alias, so there's no `../../` mess, and `main.ts` is the single entry point where global setup like the theme CSS lives.

The first real component is `lam-player-form`: a name input with validation and a start button. `lam-app` is just a shell that renders it and reacts when a player is submitted. This is the same "props down, events up" idea as in React, done the web components way.

Lit concepts used in this phase:

- **Custom elements**: `@customElement` registers a class as an HTML tag. The tag has to be imported somewhere, or the browser just renders an empty unknown element without any error.
- **Reactive properties**: `@property` for public inputs, which can come in as attributes (`min-length="3"` becomes `minLength`), and `@state` for internal state. Changing either one triggers a re-render.
- **Templates**: `` html`...` `` tagged templates with bindings: `@input` for events, `?disabled` for boolean attributes, and a ternary with `nothing` for conditional rendering.
- **Styles**: `static styles` is scoped to the component's Shadow DOM, and CSS custom properties let the theme be changed from outside.
- **Custom events**: the form dispatches `lam-player-form-submit` with `bubbles` and `composed`, so it can cross the shadow boundary, and the event is typed in `HTMLElementEventMap`.

**What surprised me coming from React:** a missing import doesn't fail loudly, because a tag in a template is just a string. In Lit, `false` inside a template renders as the text "false", so ``cond && html`...` `` is a trap. And there's no virtual DOM: Lit only updates the dynamic parts of the template.

## Phase 2: Tooling and deploy

_2026-11-27 · [PR #2](https://github.com/danilopezsebastian-sngular/topos/pull/2) · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-2)_

Not the most exciting phase, but from now on every change gets checked and deployed on its own.

**Formatting** is Prettier with zero config, picking up tabs from `.editorconfig`. One detail: Prettier respects `.gitignore` but not `.git/info/exclude`, so the scripts pass both as ignore paths to keep it away from local-only files.

**Linting** was the plot twist. The plan was ESLint + typescript-eslint + `eslint-plugin-lit`, but typescript-eslint needs TypeScript's compiler JS API, and TypeScript 7 (the Go rewrite) doesn't ship it anymore, so it crashes on load. Downgrading TypeScript just for the linter felt wrong, so I switched to **oxlint**. It's written in Rust, its type-aware rules run on tsgolint (built on TypeScript 7 itself), and it can load ESLint plugins, so `eslint-plugin-lit` and `eslint-plugin-wc` still work. I turned off `unbound-method`: it's a false positive in Lit, because `@click=${this.handleX}` is already bound to the component.

**Testing** uses Vitest Browser Mode as planned, in headless Chromium through Playwright, with `vitest-browser-lit` to render templates. It feels a lot like React Testing Library: ``render(html`...`)``, `getByRole`, `userEvent.type`, and the locators go through Shadow DOM, so tests never have to dig into `shadowRoot`. Tests live next to their component. The first ones cover the player form (the button stays disabled until the name is valid, the hint, trimming and the submit event) and check that `lam-app` renders it. Small gotcha: Lit splits text into several nodes around each `${...}`, so matching a whole sentence with interpolated values didn't work.

**CI/CD** is a single GitHub Actions workflow. Every push and PR runs lint, format check, tests and build, and on `main` a second job deploys `dist/` to GitHub Pages, so nothing goes live unless everything passes. The `404.html` copy happens in the workflow because it's a GitHub Pages thing, not part of the build. Vite's `base` is `/topos/` everywhere, so the dev server runs at `localhost:5173/topos/` with the same URLs as production.

**What I learned:** a new major version of a core tool can quietly break the tools around it, and checking peer dependencies before installing would have saved me some time. Also, testing web components in a real browser is less painful than I expected.

## Phase 3: Routing and player state

_2026-11-30 · [PR #3](https://github.com/danilopezsebastian-sngular/topos/pull/3) · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-3)_

The app has two real pages now: home at `/topos/` and the game at `/topos/game`. Anything else bounces back to home.

Routing uses `@lit-labs/router`. Its `Router` is a Reactive Controller (Lit's take on custom hooks) that handles link clicks and the back button, but `goto()` doesn't touch the URL. That one surprised me. So I wrapped it in a small `AppRouter` class with a `navigate()` that adds the base path, calls `pushState` or `replaceState` and then `goto()`. Routes live in a typed `as const` map, so a typo in a route name is a compile error. Redirects use `replaceState`, otherwise the back button sends you right back into the redirect. There's also a guard: no player, no game.

The player is shared through `@lit/context`. `lam-app` provides one object with the data (`playerName`) and the actions (`setPlayerName`, `navigate`, `logout`), and the views consume it. Pretty much a React context, except it travels through DOM events, so the consumer has to sit inside the provider in the tree. The name is saved in `localStorage`, so reloading `/topos/game` keeps you in the game.

Two `this` bugs on the way. Passing a method around loses its `this`, so `navigate` is an arrow function field. And "switch player" first set the name to `""`, which sneaked past a guard checking for `undefined`. Now there's a proper `logout` that clears the name, and a test that would have caught it. The `unbound-method` lint rule I turned off in phase 2 would have flagged the first bug, so it's not useless after all, just noisy with Lit.

On the testing side, `lam-app` is tested end to end: redirects, the guard, the back button and persistence. The views get a fake context provider with mocked actions, so they're tested without the router. Since tests run in a real page, URL and `localStorage` get reset between them.

**What I learned:** Lit gives you the building blocks (controllers, context) more than ready-made solutions, so some glue is on you. And the `this` binding issues from React class components are back.

## Phase 4: The game

_2026-12-03 · [PR #4](https://github.com/danilopezsebastian-sngular/topos/pull/4) · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-4)_

Lit-a-mole is finally a game. You pick a mode and a difficulty, press start, get a 3 second countdown, and moles start popping out of a board while a panel shows the score and the time or lives left.

All the game logic lives in a **Reactive Controller**, `GameController`, which is the closest thing Lit has to a custom hook: a plain class that hooks into the host's lifecycle and calls `requestUpdate()` when something changes. It owns no DOM, so the view just reads its getters and the components below only get properties and send events. My first version used one `setTimeout` per mole and it fell apart quickly: timers deleting new moles, pause stacking intervals. I replaced it with a single 50 ms **tick loop**, where everything is a deadline in ticks (when the next mole comes out, when it escapes, when the cooldown ends, when the game ends). Pausing is just clearing the interval, and the tests advance fake timers tick by tick. The difficulty intervals (1000, 750 and 500 ms) are exact multiples of the tick, which is not a coincidence.

There are two ways to play. In **time mode** the game lasts 30, 60 or 90 seconds. In **lives mode** you start with 3, 5 or 10 lives and each escaped mole costs one. Every hit adds the difficulty's points and vibrates the phone where the API exists, so Android buzzes and iOS just ignores it. Hits have a cooldown, longer after a miss, so hammering every cell doesn't pay off. The board shows it with a hammer that slowly goes back up for as long as the cooldown lasts, with a POW or MISS sprite on top. Two bugs were caught by playing: a mole could come back in the cell where you had just hit it, and a click could get lost because the mole image disappeared between press and release. The first one is fixed by picking the next mole among the free cells, leaving out the previous one. The second one by making each cell a `<button>` that hits on `pointerdown`, with keyboard clicks still working.

Lit-wise, a lot of React habits needed adjusting. Child components compare properties by reference, so the moles `Map` is replaced instead of mutated. `.prop` bindings use the JavaScript name, so `.current-mode` silently sets a property nobody reads. `keyed()` is Lit's `key`, used here to restart the hammer animation on every hit. And registering a component is a side-effect import, separate from importing its types. Randomness and vibration are injected into the controller, so tests decide where each mole appears without patching `Math.random`. The test suite went from 15 to 89 tests: the controller, every component and the game view.

**What I learned:** a game loop is much easier to reason about with one clock and deadlines than with a bunch of independent timers. And web components push you to think about what each piece really needs to know: the board doesn't know about points, and the panel doesn't know about the controller.

## Phase 5: Visuals and feel

_2026-12-03 · [PR #5](https://github.com/danilopezsebastian-sngular/topos/pull/5) · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-5)_

The game worked, but it looked like a wireframe. This phase was not in the original plan: I added it before the PWA work because a game nobody wants to look at is hard to test, and a lot of small usability problems only showed up once it looked like a game.

The base is a set of **design tokens** in `global.css`: colours, spacing, radii and shadows as `--lam-*` custom properties. They are one of the few things that cross the Shadow DOM boundary, so every component can use them without importing anything. Buttons and form controls share their styles through `buttonStyles` and `formStyles`, plain `css` results composed into each component's `static styles`, which is the closest thing to a shared CSS module. The radio options got styled as toggle buttons with `label:has(input:checked)`, while the native radio stays inside the label, invisible but still there for the keyboard and screen readers.

The look comes from the sprites I had generated for phase 4. The grass fills the screen and the board fades into it, both converted to **AVIF** with macOS's own ImageIO, since there was no WebP encoder around. Each hole is drawn in two layers, the back of the hole and its front lip, with the mole in between, clipped at the hole's middle line and moved with `translateY`. That is enough to make it rise out of the ground. The board is the largest square that fits, using **container query units**: `min(100cqw, 100cqh)` inside a container with `container-type: size`, so no `ResizeObserver` is needed. The status turned into a HUD on top of the board, with big outlined numbers and hearts for lives that empty one by one.

Then came the overlays and the feedback: a dimmed screen with PAUSED or a beating 3-2-1 countdown, a GAME OVER panel, a floating "+10" and a small bump on the score after each hit. `keyed()` did most of the work again: giving an element a new key creates a new element, so its CSS animation starts over. Playing it brought a lot of changes. The settings moved into a menu drawn over the board, because showing and hiding them made the board jump. The countdown got faster. STOP became QUIT. I also learned that `container-type` creates a stacking context, which is why a panel inside the board area kept ending up under the holes, and why the dimmed layer could not cover the board without darkening its soft edges twice.

A big part of the phase was the **keyboard**. Space starts, pauses and resumes, Escape quits, and the hints show inside the buttons only on devices with a mouse. On the board, Space was hitting the focused cell, because a button clicks itself with Space, so now cells are hit with Enter and Space always pauses. The board uses a **roving tabindex**: only one cell is in the tab order and the arrow keys move between cells, so Tab passes through it once instead of nine times without trapping the focus. While no game is running the board is `inert`. A game started from the keyboard puts the focus on the board when the countdown ends, and playing with the mouse takes it away again. Finally, a contrast check showed the blue focus ring almost disappeared on the grass, so it became a two-tone ring, dark outside and white inside, which stands out on any background. Every animation respects `prefers-reduced-motion`. The test suite went from 89 to 102 tests.

**What I learned:** most of the styling problems were not about colours but about layout and stacking. Things like the board jumping, panels under other panels or a dark layer applied twice came from how the elements were placed, not from the CSS of each component. And making a game usable with the keyboard is mostly about focus: where it is, where it goes next and when to drop it.

## Phase 6: PWA

_2026-12-03 · [PR #6](https://github.com/danilopezsebastian-sngular/topos/pull/6) · [PR #7](https://github.com/danilopezsebastian-sngular/topos/pull/7) · [snapshot](https://github.com/danilopezsebastian-sngular/topos/tree/phase-6)_

The last required item of the challenge: after opening the app once, it has to work with the phone in airplane mode. Lit plays almost no part here. A PWA is about the browser and the build: a **web app manifest** that says how the app is installed, and a **service worker**, a script that runs in its own thread, with no DOM and no access to the components, and sits between the page and the network.

I used **vite-plugin-pwa**, which generates the service worker with Workbox. Writing it by hand teaches more, but the list of files to cache changes with every build, because every asset name carries its hash, and generating that list is exactly what the plugin does. After the typescript-eslint lesson in phase 2, the first thing I checked was that version 2 supports Vite 8. The strategy is simple because the app is simple: there is no API and no remote data, so the whole build is **precached** on the first visit, 20 files and about 1.9 MB, most of it sprites and icons. `index.html` has no hash, but it is precached with a revision, so a new build replaces it instead of serving the old one forever. For navigations, `navigateFallback` answers any URL with `index.html`, so a deep link to `/topos/game` loads offline and the router takes it from there. It is the same trick as the `404.html` from phase 0, which is still needed for the very first visit, before there is any service worker.

The choice that mattered most was **how to update**. A new service worker normally waits until every tab using the old one is closed. With `autoUpdate` it takes over at once, and the plugin can also reload the page, which would end a game halfway through. I kept `autoUpdate` but with the plain register script, which never reloads: the new version is cached in the background and shows up the next time the app is opened. A prompt with a "new version" button would give more control, but it did not seem worth it for a game that is opened, played for a minute and closed. The catch is that the new service worker removes the files that are no longer in the build, so a player in the middle of a game while a new version goes live could miss a sprite that had not been loaded yet. That only happens if the sprites change, and the next open fixes it.

The rest was making sure nothing leaves `/topos/`: the manifest `id`, `start_url` and `scope`, the service worker scope and the icon paths, which Vite rewrites with the `base`. The icons are the mole in its hole over the grass, generated with ImageIO like the AVIF backgrounds: 192 and 512 px, a **maskable** version with the mole smaller so Android can crop it into a circle, and a 180 px `apple-touch-icon` for iOS. The Vite favicon is finally gone. I did not add a custom install button: Chrome offers installation on its own and iOS has no `beforeinstallprompt`, so it would only work on half the phones.

To test it locally I ran `pnpm build && pnpm preview`, waited for the service worker to precache everything, then stopped the server and opened `/topos/game`: the app loaded and a whole game worked, sprites included. Then came the real test, the one in the statement, on an iPhone against the deployed app: open it, install it, open it once from its icon, turn on airplane mode and open it again. It worked both installed and in Safari. On iOS the installed app has its own storage, separate from Safari, so it has to be opened online once from its icon, and the saved player starts empty there too.

The phone test also found a bug that had been there since phase 3. After closing the app from the app switcher, it asked for the player's name again. The name was still in `localStorage`, but the installed app always opens at `start_url`, which is home, and home always showed an empty form. Only the game route used the saved player, and an installed app has no address bar to go there. The fix, in [PR #7](https://github.com/danilopezsebastian-sngular/topos/pull/7), is a guard on the home route, the mirror of the one on the game route: with a saved player it redirects to the game with `replace`, so the back button does not bounce between the two. Switch Player still leads home, because it forgets the name first.

**What I learned:** most of a PWA is configuration, and the hard part is not making it work offline but deciding how it updates. A service worker that caches everything is easy; one that serves new versions without breaking what the user is doing needs a decision about who is in control, the app or the player.

## Wrap-up

_2026-12-03_

Every requirement of the challenge is in: a home view with a validated name, a game view with name, score, difficulty and Play, nine cells with a random mole, points by level, offline after the first visit, a public deploy and unit tests for every view and component. The suite ends with 103 tests, and CI runs lint, format check, tests and build on every push.

Some things go beyond the statement. The phone **vibrates** on a hit where the API exists (phase 4). There are two **game modes**, time and lives, with a countdown before each game and a cooldown after each hit (phase 4). The game can be played entirely **with the keyboard**, with a roving tabindex on the board, a focus ring that works on any background and animations that respect `prefers-reduced-motion` (phase 5). And it is an **installable PWA** that opens straight into the game when the player is already known (phase 6).

Some ideas were left out for lack of time: several moles at once, which the statement suggests as a bonus, a saved best score per player and level, end-to-end tests with Playwright, which is already installed as Vitest's browser provider, and a Lighthouse check in CI. They would be the next steps.
