// Screenshot scenes: ?shot=start|play|end&seed=1 freezes the game on one
// honest frame of each screen, dealt and played by the real rules — the
// play scene deals seed 1's hunt and buys back real vowels, so the tiles,
// score and streak on show are ones a player could truly reach.

import { createGame, openWord, guessVowel } from "./game.js";
import { renderPlay, renderEnd, showScreen, setFeedback } from "./render.js";

/** The start scene is simply the title screen, how-to panel and all. */
function shotStart() {
  showScreen("title");
}

/** A hunt mid-flight: word 4, a streak on fire, one blank just bought. */
function shotPlay() {
  const state = createGame(1);
  state.screen = "play";
  // Bank the first three words honestly, then play the fourth by hand.
  for (let w = 0; w < 3; w++) {
    openWord(state);
    for (const v of state.current.word) {
      if ("AEIOU".includes(v)) guessVowel(state, v);
    }
    state.index += 1;
  }
  openWord(state);
  const cur = state.current;
  cur.timeLeft = cur.timeTotal * 0.62;
  const first = cur.word[cur.blanks[0]];
  guessVowel(state, first);
  showScreen("play");
  renderPlay(state);
  setFeedback("NICE SHOT! That vowel is back.");
}

/** The end scene: seed 1's hunt played out by an honest, hurried hand. */
function shotEnd() {
  const state = createGame(1);
  state.screen = "play";
  let solvedCount = 0;
  for (let w = 0; w < state.words.length; w++) {
    openWord(state);
    // Solve most words; let two escape, as a real first hunt goes.
    if (w !== 3 && w !== 7) {
      for (const v of state.current.word) {
        if ("AEIOU".includes(v)) guessVowel(state, v);
      }
      solvedCount += 1;
    } else {
      state.streak = 0;
    }
    state.index += 1;
  }
  state.over = true;
  state.screen = "end";
  showScreen("end");
  renderEnd(state);
}

/** Run one named scene. Returns true when a scene was applied. */
export function applyShot(name) {
  if (name === "start") shotStart();
  else if (name === "play") shotPlay();
  else if (name === "end") shotEnd();
  else return false;
  return true;
}
