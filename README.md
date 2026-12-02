# 🌿 Petak Pagi — Terrace Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/jackflank4-lang/best-gardening-game-20261201-2200-r1/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/jackflank4-lang/best-gardening-game-20261201-2200-r1/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game in plain HTML5 canvas — no libraries, no network requests, every sound synthesised live. Tend a 24-bed terrace through a 28-day year of four seasons (Sprout, Sun, Harvest, Frost), each seven days long, with the season calendar always on screen.

Entered in the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

## How to play

You start mid-season with beds already growing at every stage — seeds, sprouts, young plants, grown crops and golden ★ READY beds — the watering can in hand, a seed satchel and harvest crate on the right, and the season calendar across the top.

1. **Plant** — pick a seed card (or press `1`–`6`) and click an empty bed. Drag to plant several.
2. **Water** — press `W` (or tap the watering can) and click or drag across beds. Soil colour and 💧 drops show moisture; it carries overnight, rain refills it, dry wind and thirsty crops drain it. A crop only grows on nights its bed is moist enough.
3. **End the day** — the 🌙 End Day button or `Space`. Weather moves moisture, watered crops grow, seasons turn every seven days.
4. **Harvest** — press `H` and click a ★ READY bed. Harvesting tires the soil (fertility dots); hoe (`T`) a bed to compost it back.
5. **Sell and deliver** — sell from the Harvest Crate, buy more seed with the `+ buy` buttons, and deliver the Village Kitchen Order for a bonus payout.

## The strategic choice

Six crops pay off on different schedules: lettuce in 3 days, carrots in 4, tomatoes in 6, corn in 7, blueberries in 8, pumpkins in 10 — with seed costs and sale prices to match. Each crop loves one season: in its ★ season it grows faster, yields double and sells for +50%. The kitchen order always asks for what the current season rewards, so the real decision is what to plant now versus what the coming season will pay for. Weather is printed on the calendar in advance, so a rainy week is a chance to plant thirsty crops and save your watering arm.

## Controls

| Input | Action |
|---|---|
| Mouse click / drag | Use the tool in hand on beds; buttons for buy, sell, deliver, End Day |
| `1`–`6` | Select seed (lettuce, carrot, tomato, corn, blueberry, pumpkin) |
| `W` | Watering can |
| `H` | Harvest basket |
| `T` | Hoe (clear bed, restore fertility) |
| `Space` / `Enter` | End day |
| `M` | Mute |

## Run it

Serve the `game/` folder with any static server, or from the repository root:

```
node serve.ts
```

then open the printed address. `?shot=1` … `?shot=4` stage the four screenshot scenes (terrace, rain watering, harvest day, Harvest season) using the game's own state.

## Layout

- `game/index.html` + `game/style.css` — page shell
- `game/src/crops.js` — crop catalogue, seasons, weather
- `game/src/garden.js` — beds, moisture, fertility, days, orders (rules)
- `game/src/render.js` — canvas drawing: beds, crops, watering can, inventory, calendar
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/main.js` — input, frame loop, screenshot scenes
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `screenshots/` — four renders of the game itself

## License

MIT — see `LICENSE`.
