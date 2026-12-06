// Input: the five vowel buttons of the pad, the same five keys on the
// keyboard, and the two big buttons (start, hunt again). Everything else
// about a guess — right, wrong, solved — is game.js's business.

import { VOWELS } from "./words.js";

/** Build the A E I O U pad once; each button calls back with its vowel. */
export function buildPad(onVowel) {
  const pad = document.getElementById("pad");
  for (const v of VOWELS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = v;
    btn.addEventListener("click", () => onVowel(v));
    pad.appendChild(btn);
  }
}

/** Keyboard play: A E I O U guess, Enter starts or restarts the hunt. */
export function bindKeys(onVowel, onEnter) {
  document.addEventListener("keydown", (event) => {
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key) && key.length === 1) onVowel(key);
    if (event.key === "Enter") onEnter();
  });
}

/** The title screen's start button and the end screen's again button. */
export function bindButtons(onStart) {
  document.getElementById("btn-start").addEventListener("click", onStart);
  document.getElementById("btn-again").addEventListener("click", onStart);
}
