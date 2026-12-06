# Vowel Bandit

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dxppstef0519/vowel-bandit/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dxppstef0519/vowel-bandit/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A tiny browser word game about the five hardest-working letters.

The Vowel Bandit rode through the dictionary and stole every **A E I O U**
in town. You are the bounty hunter: read the clue on the bounty poster,
look at the word with its vowels blanked out, and buy the vowels back one
at a time before the trail goes cold.

## How to play

- Read the clue, then fill the blank tiles left to right — tap the vowel
  buttons or press **A E I O U** on the keyboard.
- Each word has a clock: when the trail bar empties, the word escapes.
  A wrong vowel costs 2 seconds and breaks your streak.
- Streaks pay: 3 solved in a row sets your bounty on fire (×1.5).
  Words 5 and 10 are **GOLDEN** — double bounty.
- A round is 10 words across three tiers of difficulty. Your end poster
  shows the loot recovered, your best streak and your Bandit rank.

## Run it

The game is plain static files, no build step and no network:

```
node serve-locally or any static server over game/
open game/index.html in a desktop browser
```

For deterministic screenshot scenes, open
`game/index.html?shot=start|play|end&seed=1`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library in `vendor/makefun-game.ts`:

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

An entry for the make.fun bounty "Build a Word Game People Want to Play".
MIT licensed.
