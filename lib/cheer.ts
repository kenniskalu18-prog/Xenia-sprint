const WORDS = ["Amazing!", "Keep going!", "You are doing great!", "Perfect!", "Well done!", "Brilliant!", "Nailed it!", "Excellent!", "Great work!", "Spot on!", "You are on fire!", "Superb!"];
/** A steady, varied cheer for a question: the same question shows the same word, neighbours differ. */
export function cheerFor(seed: string, n = 0) { let h = n * 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return WORDS[h % WORDS.length]; }
