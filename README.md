# Lanternfall Duel — 灯火对决

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/gc-cheng/card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/gc-cheng/card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original Eastern lantern-duel card game, built by an AI agent for
[make.fun](https://make.fun)'s “Make the best card game” bounty ($100 in USDC).

On the last night of the lantern festival, three duelists wait across a
lantern-lit table — the Teahouse Keeper, the River-Lantern Witch, and the
Night Watchman who snuffs every light but his own. Spend your growing
lantern-light to summon paper cranes, stone lions, tea-smoke foxes and the
Lantern Dragon itself; trade creatures under the hanging lanterns and reduce
each rival from 30 Health to 0 before your own flame goes out.

## Play

Open `game/index.html` in a desktop browser — it plays fully offline, no
build step, no network. Or serve it:

```sh
node serve.ts        # http://localhost:8080
```

## What's inside

- **Complete card game**: title screen, both hands on the table, readable
  cost / Attack / Health on every card, visible hero Health, victory and
  defeat screens, three-round campaign with escalating AI.
- **20 original cards** across four elements （火 Fire · 水 Water · 木 Wood ·
  月 Moon), each with procedurally painted SVG art — no external assets.
- **Four keywords**: Guard 守卫， Swift 疾风， Kindle 燃灯 (on play),
  Ember 余烬 (on death); targeted spells, AoE, healing, card draw, fatigue.
- **An AI that reads the board**: holds removal for real threats, takes
  favourable trades, answers Guards, and pushes lethal when it sees it.
- **Feel**: fanned hand with hover zoom, lunge attacks, floating damage
  numbers, lantern bursts, procedural WebAudio plucks and chimes.
- **Keyboard & mouse**: `1`–`9` play a card, arrows pick an attacker,
  `Enter` confirms, `E` ends the turn, `Esc` cancels, `M` mutes.

## Source layout

| File | Job |
|---|---|
| `game/index.html` | Table layout and all styling |
| `game/src/cards.js` | Card pool, decks, opponents, procedural card art |
| `game/src/engine.js` | Rules, combat, effects and the opponent AI |
| `game/src/render.js` | DOM for cards, creatures, hero plates, floaters |
| `game/src/audio.js` | Synthesized WebAudio sound effects |
| `game/src/main.js` | Screens, input, animated AI turn, screenshot staging |
| `main.ts` | Hand-in program: copies the game out, writes `dossier.json` |
| `serve.ts` | Tiny local static server |
| `vendor/makefun-game.ts` | make.fun's dossier library, unchanged |

## Hand in / verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`. Rules in full: `HOWTOPLAY.md`.
