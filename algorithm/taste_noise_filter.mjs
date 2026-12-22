/**
 * FanList V6.2 Trilingual Clause-Level Taste-Only Anti-Noise Filter (MIT License)
 * https://fandan.app/methodology/
 *
 * Splits Chinese, French, and English review text into clauses and strips
 * non-taste noise (service, ambience/decor, queue/waiting, portion size)
 * so only genuine taste signals affect scoring, highlights, and 「拉完了」 checks.
 */

const NOISE_PATTERNS = [
  // Service & staff
  /(服务|态度|老板娘|老板很|服务员|上菜慢|态度差|热情|service|serveur|serveuse|accueil|staff|waiter|waitress|friendly|rude)/i,
  // Ambience & decor
  /(环境|装修|氛围|卫生间|座位|太吵|ambiance|décor|decor|interior|atmosphere|cozy|noisy|cleanliness)/i,
  // Queue & waiting
  /(排队|等位|等了|预订|queue|attente|attendre|waiting|wait time|line was long|reservation)/i,
  // Portion size (positive or negative)
  /(分量|份量|量大|管饱|太小份|portion|portions|généreux|copieux|huge serving|small portion)/i,
];

const TASTE_POSITIVE_PATTERNS = [
  /(好吃|正宗|地道|锅气|鲜美|入味|香辣|汤底|筋道|绝了|惊艳|délicieux|authentique|savoureux|parfaitement assaisonné|delicious|authentic|flavorful|wok hei|umami|tasty)/i,
];

const TASTE_NEGATIVE_PATTERNS = [
  /(不好吃|难吃|太咸|太甜|不新鲜|腥味|预制菜|寡淡|糊了|西化|pas bon|fade|trop salé|trop sucré|immangeable|bland|tasteless|inedible|stale|overly sweet|not tasty|bad food)/i,
];

/**
 * Split review text into short clause units across ZH/FR/EN punctuation.
 */
export function splitClauses(text) {
  if (!text || typeof text !== "string") return [];
  return text
    .split(/[。！？!?;；,，\n]+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 2);
}

/**
 * Classify a review at the clause level, stripping pure non-taste clauses.
 */
export function analyzeTasteClauses(text) {
  const clauses = splitClauses(text);
  const tasteClauses = [];
  const strippedNoiseClauses = [];
  let positiveHits = 0;
  let explicitNotTastyHits = 0;

  for (const clause of clauses) {
    const hasPos = TASTE_POSITIVE_PATTERNS.some((re) => re.test(clause));
    const hasNeg = TASTE_NEGATIVE_PATTERNS.some((re) => re.test(clause));
    const hasNoise = NOISE_PATTERNS.some((re) => re.test(clause));

    if (hasPos || hasNeg) {
      tasteClauses.push(clause);
      if (hasPos) positiveHits++;
      if (hasNeg) explicitNotTastyHits++;
    } else if (hasNoise) {
      strippedNoiseClauses.push(clause);
    }
  }

  return {
    totalClauses: clauses.length,
    tasteClauses,
    strippedNoiseClauses,
    positiveHits,
    explicitNotTastyHits,
    hasTasteSignal: tasteClauses.length > 0,
  };
}
