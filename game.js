// Vowel Bandit game state: the hunt is ten words. Each word arrives with
// its vowels stolen; the player buys them back one guess at a time against
// the clock. This module is pure state and scoring — rendering and input
// live in their own files, and shots.js freezes states for screenshots.

import { TIERS, VOWELS, countVowels } from "./words.js";

/** Seconds a word's trail stays warm, by tier (1-based). */
const TIME_BY_TIER = [0, 14, 12, 10];
/** Which tier each of the ten words of a round is drawn from. */
const ROUND_TIERS = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3];
/** Words 5 and 10 (1-based) are golden: double bounty. */
const GOLDEN_AT = [5, 10];
export const WORDS_PER_ROUND = 10;

/** mulberry32: a tiny seeded shuffle source, so ?seed= deals the same hunt. */
export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deal the ten words of a round: no repeats inside a tier. */
function dealWords(rng) {
  const used = [new Set(), new Set(), new Set()];
  return ROUND_TIERS.map((tier, i) => {
    const bank = TIERS[tier - 1];
    let pick = Math.floor(rng() * bank.length);
    while (used[tier - 1].has(pick)) pick = (pick + 1) % bank.length;
    used[tier - 1].add(pick);
    const [word, clue] = bank[pick];
    return { word, clue, tier, golden: GOLDEN_AT.includes(i + 1) };
  });
}

/** A fresh hunt. Screen flow: title -> play -> end. */
export function createGame(seed) {
  const rng = makeRng(seed);
  return {
    screen: "title",
    words: dealWords(rng),
    index: 0,          // which word of the ten we are on
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    current: null,     // the live word, see openWord
    lastGain: 0,
    over: false,
  };
}

/** Open the current word: its vowels become blanks to buy back. */
export function openWord(state) {
  const deal = state.words[state.index];
  const blanks = [];
  for (let i = 0; i < deal.word.length; i++) {
    if (VOWELS.includes(deal.word[i])) blanks.push(i);
  }
  state.current = {
    ...deal,
    blanks,
    filled: blanks.map(() => ""),
    cursor: 0,                       // next blank to fill
    timeTotal: TIME_BY_TIER[deal.tier],
    timeLeft: TIME_BY_TIER[deal.tier],
    bounty: 30 + 15 * blanks.length,
  };
  return state.current;
}

/**
 * Guess one vowel for the next blank. Returns "correct" (a blank filled),
 * "wrong" (2 seconds gone, streak broken) or "solved" (the word is whole
 * and its bounty banked). Guesses after the word is done are ignored.
 */
export function guessVowel(state, vowel) {
  const cur = state.current;
  if (!cur || state.over || cur.cursor >= cur.blanks.length) return "ignored";
  const want = cur.word[cur.blanks[cur.cursor]];
  if (vowel !== want) {
    cur.timeLeft = Math.max(0, cur.timeLeft - 2);
    state.streak = 0;
    return "wrong";
  }
  cur.filled[cur.cursor] = vowel;
  cur.cursor += 1;
  if (cur.cursor < cur.blanks.length) return "correct";
  bankWord(state);
  return "solved";
}

/** Bank the finished word: bounty + time bonus, streak multiplier on fire. */
function bankWord(state) {
  const cur = state.current;
  let gain = cur.bounty + Math.ceil(cur.timeLeft) * 3;
  if (cur.golden) gain *= 2;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  if (state.streak >= 3) gain = Math.round(gain * 1.5);
  state.lastGain = gain;
  state.score += gain;
  state.solved += 1;
}

/** Let one word's clock run down. Returns "escaped" when it hits zero. */
export function tickClock(state, seconds) {
  const cur = state.current;
  if (!cur || state.over) return "ok";
  cur.timeLeft = Math.max(0, cur.timeLeft - seconds);
  return cur.timeLeft <= 0 ? "escaped" : "ok";
}

/** Move to the next word; an escaped word breaks the streak. Returns over? */
export function advance(state, escaped) {
  if (escaped) state.streak = 0;
  state.index += 1;
  if (state.index >= state.words.length) {
    state.over = true;
    state.screen = "end";
    return true;
  }
  openWord(state);
  return false;
}

/** The rank the end poster awards, by words solved. */
export function rankFor(solved) {
  if (solved >= 10) return "LEGEND";
  if (solved >= 8) return "SHERIFF";
  if (solved >= 6) return "DEPUTY";
  if (solved >= 4) return "TRACKER";
  if (solved >= 2) return "GREENHORN";
  return "WITNESS";
}
