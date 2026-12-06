// Vowel Bandit, wired up: buttons and keys feed guesses to the game, a
// 100 ms heartbeat runs the clock, and every change re-renders the play
// screen. With ?shot=start|play|end the page instead freezes on one of
// the screenshot scenes (see shots.js) and no clock runs.

import { createGame, openWord, guessVowel, tickClock, advance } from "./game.js";
import { showScreen, renderPlay, renderEnd, renderTiles, renderTrail, setFeedback } from "./render.js";
import { buildPad, bindKeys, bindButtons } from "./input.js";
import { applyShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed")) || (Date.now() % 100000);

let state = createGame(seed);
let timer = null;

function stopClock() {
  if (timer !== null) clearInterval(timer);
  timer = null;
}

function startClock() {
  stopClock();
  timer = setInterval(() => {
    if (tickClock(state, 0.1) === "escaped") {
      setFeedback("THE TRAIL WENT COLD — that word escaped!", true);
      setTimeout(() => moveOn(true), 900);
      stopClock();
      return;
    }
    renderTrail(state);
  }, 100);
}

function startHunt() {
  stopClock();
  state = createGame((Date.now() % 100000) || 7);
  state.screen = "play";
  openWord(state);
  showScreen("play");
  renderPlay(state);
  setFeedback("Fill the blanks — buy the vowels back!");
  startClock();
}

function moveOn(escaped) {
  if (advance(state, escaped)) {
    stopClock();
    showScreen("end");
    renderEnd(state);
    return;
  }
  renderPlay(state);
  setFeedback(escaped ? "It escaped. Next poster!" : "Next poster — keep riding!");
  startClock();
}

function onVowel(vowel) {
  if (state.screen !== "play" || state.over || !state.current) return;
  const result = guessVowel(state, vowel);
  if (result === "wrong") {
    renderTiles(state, state.current.cursor);
    setFeedback("✗ " + vowel + " is not in this word — minus 2 seconds!", true);
    renderPlayKeepTiles(state);
    return;
  }
  if (result === "correct") {
    renderPlay(state);
    setFeedback("✓ " + vowel + " — bought back!");
    return;
  }
  if (result === "solved") {
    renderPlay(state);
    const gain = state.lastGain;
    setFeedback("★ WORD SOLVED! +" + gain + " LOOT" + (state.current.golden ? " (golden!)" : ""));
    stopClock();
    setTimeout(() => moveOn(false), 1100);
  }
}

/** After a wrong guess the tiles were drawn with the shake; resync the rest. */
function renderPlayKeepTiles(state) {
  const keep = document.getElementById("tiles").innerHTML;
  renderPlay(state);
  document.getElementById("tiles").innerHTML = keep;
}

function onEnter() {
  if (state.screen !== "play") startHunt();
}

buildPad(onVowel);
if (shot && applyShot(shot)) {
  // A frozen scene for the screenshots: the pad is on show, but no clock
  // runs and the buttons steer nothing.
} else {
  bindKeys(onVowel, onEnter);
  bindButtons(startHunt);
  showScreen("title");
}
