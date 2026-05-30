// Keyword scoring classifier — runs in the content script context.
// All weights are integers; final score > 0 = educational.

const EDUCATIONAL_KEYWORDS = [
  // Strong signals (weight 3)
  { w: 3, terms: ["tutorial", "lecture", "course", "documentary", "explained", "explanation",
                   "crash course", "masterclass", "how to", "how-to", "learn ", "learning",
                   "study guide", "full course", "complete guide", "deep dive", "breakdown",
                   "math", "physics", "chemistry", "biology", "history", "science", "economics",
                   "philosophy", "engineering", "programming", "coding", "algorithm", "calculus",
                   "anatomy", "geography", "astronomy", "psychology", "sociology", "linguistics"] },
  // Medium signals (weight 2)
  { w: 2, terms: ["guide", "tips", "lesson", "class", "education", "educational", "academic",
                   "university", "college", "school", "professor", "teacher", "instructor",
                   "research", "analysis", "theory", "concept", "fundamentals", "basics",
                   "introduction to", "intro to", "overview", "review", "exam", "test prep",
                   "study", "study with me", "revision", "practice", "exercise", "problem solving",
                   "lecture notes", "textbook", "khan academy", "mit", "stanford", "harvard",
                   "ted talk", "ted-ed", "veritasium", "3blue1brown", "vsauce", "kurzgesagt",
                   "numberphile", "computerphile", "minutephysics", "smarter every day"] },
  // Weak signals (weight 1)
  { w: 1, terms: ["explain", "understand", "knowledge", "skill", "technique", "method",
                   "strategy", "concept", "principle", "theory", "fact", "data", "experiment",
                   "demonstration", "demo", "walkthrough", "step by step", "beginners",
                   "advanced", "intermediate", "certification", "bootcamp"] }
];

const NON_EDUCATIONAL_KEYWORDS = [
  // Strong negative signals (weight 3)
  { w: 3, terms: ["prank", "pranked", "challenge", "try not to laugh", "funny moments",
                   "meme", "memes", "roast", "exposed", "drama", "beef", "storytime",
                   "mukbang", "eating show", "clickbait", "gone wrong", "gone sexual",
                   "onlyfans", "fanum tax", "rizz", "npc stream", "tiktok compilation",
                   "shorts compilation", "vlog", "daily vlog", "week in my life",
                   "day in my life", "grwm", "get ready with me", "haul", "unboxing haul"] },
  // Medium negative signals (weight 2)
  { w: 2, terms: ["reaction", "reacting to", "i reacted", "responding to", "replying to",
                   "diss track", "freestyle", "cypher", "gossip", "tea ", "cancelled",
                   "controversial", "rant", "i'm done", "emotional", "crying",
                   "creepypasta", "horror story", "scary story", "asmr",
                   "satisfying", "oddly satisfying", "tiktok", "instagram reels",
                   "youtube shorts", "subscriber", "subscribers", "fans", "fanbase",
                   "unboxing", "opening", "blind bag", "mystery box"] },
  // Weak negative signals (weight 1)
  { w: 1, terms: ["pov ", "when you", "hit or miss", "no cap", "slay", "ratio",
                   "simp", "cringe", "sus", "impostor", "among us", "fortnite dance",
                   "new outfit", "fashion", "makeup tutorial vs"] }
];

// study ASMR is fine — override: if title contains "study asmr" or "lofi", treat as educational
const EDUCATIONAL_OVERRIDES = ["study asmr", "lofi", "lo-fi", "focus music", "study music",
                                "white noise study", "pomodoro"];

function scoreTitle(title) {
  const lower = title.toLowerCase();

  for (const phrase of EDUCATIONAL_OVERRIDES) {
    if (lower.includes(phrase)) return 2;
  }

  let score = 0;

  for (const group of EDUCATIONAL_KEYWORDS) {
    for (const term of group.terms) {
      if (lower.includes(term)) score += group.w;
    }
  }

  for (const group of NON_EDUCATIONAL_KEYWORDS) {
    for (const term of group.terms) {
      if (lower.includes(term)) score -= group.w;
    }
  }

  return score;
}

// Main export used by content.js
function isEducational(title, customAllow = [], customBlock = []) {
  const lower = title.toLowerCase();

  for (const kw of customAllow) {
    if (kw && lower.includes(kw.toLowerCase())) return true;
  }

  for (const kw of customBlock) {
    if (kw && lower.includes(kw.toLowerCase())) return false;
  }

  return scoreTitle(title) > 0;
}
