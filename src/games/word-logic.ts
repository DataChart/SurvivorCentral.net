// Word and phrase puzzle rules: scramble the letters, fill the slots,
// check the answer. Spaces and punctuation stay fixed in place.
import { createRng, randomInt } from './rng.ts';

export const isLetter = (ch: string) => /[A-Z0-9]/.test(ch);

export function normalize(answer: string): string {
  return answer.toUpperCase();
}

/** Letters only, in answer order. */
export function letters(answer: string): string[] {
  return [...normalize(answer)].filter(isLetter);
}

/** Shuffles the letter tiles; never returns them in solved order. */
export function scrambleLetters(answer: string, seed: number | string): string[] {
  const src = letters(answer);
  if (new Set(src).size < 2) return src;
  const rng = createRng(seed);
  for (let attempt = 0; attempt < 20; attempt++) {
    const out = src.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = randomInt(rng, i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.join('') !== src.join('')) return out;
  }
  return src.slice(1).concat(src[0]);
}

/** Slots: one per letter, with the fixed characters (spaces, apostrophes) between them. */
export function layout(answer: string): { char: string; slot: number | null }[] {
  let slot = 0;
  return [...normalize(answer)].map((char) => ({ char, slot: isLetter(char) ? slot++ : null }));
}

export function isCorrect(answer: string, guess: (string | null)[]): boolean {
  const target = letters(answer);
  return guess.length === target.length && guess.every((g, i) => g === target[i]);
}
