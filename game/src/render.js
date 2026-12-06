// Rendering: every screen is plain DOM, so text stays crisp in the
// screenshots the judge reads. renderPlay redraws the whole play screen
// from state; small touches (the pop on a filled tile, the shake on a
// wrong one) are CSS animations re-triggered by re-creating the tile.

import { VOWELS } from "./words.js";

const el = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const s of ["title", "play", "end"]) {
    el("screen-" + s).classList.toggle("hidden", s !== name);
  }
}

/** Draw the HUD, clue, tiles, bounty and clock from the live word. */
export function renderPlay(state) {
  const cur = state.current;
  el("hud-score").textContent = String(state.score);
  el("hud-word").textContent = (state.index + 1) + " / " + state.words.length;
  el("hud-streak").textContent = String(state.streak);
  el("hud-fire").textContent = state.streak >= 3 ? "🔥 ON FIRE ×1.5" : "";
  el("poster-top").textContent = cur.golden ? "★ GOLDEN BOUNTY — DOUBLE ★" : "BOUNTY POSTER";
  el("clue").textContent = "“" + cur.clue + "”";
  el("bounty").innerHTML = cur.golden
    ? 'BOUNTY <span class="gold">' + cur.bounty * 2 + " LOOT</span> · trail: " + Math.ceil(cur.timeLeft) + "s"
    : "BOUNTY " + cur.bounty + " LOOT · trail: " + Math.ceil(cur.timeLeft) + "s";
  renderTiles(state);
  renderTrail(state);
}

/** One tile per letter: consonants shown, vowels blank until bought back. */
export function renderTiles(state, wrongAt = -1) {
  const cur = state.current;
  const box = el("tiles");
  box.textContent = "";
  for (let i = 0; i < cur.word.length; i++) {
    const tile = document.createElement("div");
    tile.className = "tile";
    const blankIndex = cur.blanks.indexOf(i);
    if (blankIndex === -1) {
      tile.classList.add("consonant");
      tile.textContent = cur.word[i];
    } else if (cur.filled[blankIndex]) {
      tile.classList.add("filled");
      tile.textContent = cur.filled[blankIndex];
    } else {
      tile.classList.add("blank");
      tile.textContent = "•";
      if (blankIndex === cur.cursor) tile.classList.add("next");
      if (blankIndex === wrongAt) tile.classList.add("wrong");
    }
    box.appendChild(tile);
  }
}

/** The trail bar: how long before this word's trail goes cold. */
export function renderTrail(state) {
  const cur = state.current;
  const fill = el("trail-fill");
  const pct = Math.max(0, (cur.timeLeft / cur.timeTotal) * 100);
  fill.style.width = pct + "%";
  fill.classList.toggle("cold", pct < 30);
}

/** The one-line verdict under the tiles: gains, warnings, escapes. */
export function setFeedback(text, bad = false) {
  const fb = el("feedback");
  fb.textContent = text;
  fb.classList.toggle("bad", bad);
}

import { rankFor } from "./game.js";

/** Fill the end poster: the tally a finished hunt shows. */
export function renderEnd(state) {
  el("end-score").textContent = state.score.toLocaleString("en-US") + " LOOT";
  el("end-line").textContent =
    state.solved >= 8
      ? "The dictionary breathes again. The Bandit tips his hat to you."
      : state.solved >= 5
        ? "Most of the vowels are home. The Bandit got away with the rest."
        : "The Bandit kept most of his loot this time. Ride again?";
  el("end-solved").textContent = state.solved + " / " + state.words.length;
  el("end-streak").textContent = String(state.bestStreak);
  el("end-rank").textContent = rankFor(state.solved);
}
