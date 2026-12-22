/**
 * FanList V6.2 Trilingual Chinese-Diner Signal Classifier (MIT License)
 * https://fandan.app/methodology/
 *
 * Detects Chinese-diner reviews across two channels:
 *  1. zh_text: Reviews containing CJK Han characters (4,245 in V6.2 corpus)
 *  2. en_fr_chinese_author: EN/FR reviews written by Chinese diners identified via
 *     romanized Chinese surname heuristics + authentic culinary lexicon (189 in V6.2 corpus)
 */

const CJK_REGEX = /[\u4e00-\u9fff]/;

const COMMON_CHINESE_SURNAMES = new Set([
  "wang", "li", "zhang", "liu", "chen", "yang", "huang", "zhao", "wu", "zhou",
  "xu", "sun", "ma", "zhu", "hu", "guo", "he", "lin", "luo", "gao",
  "zheng", "liang", "xie", "song", "tang", "han", "feng", "yu", "dong", "xiao",
  "cheng", "cao", "yuan", "deng", "fu", "shen", "zeng", "peng", "lu", "su",
  "jiang", "cai", "jia", "ding", "wei", "xue", "ye", "yan", "pan", "du",
  "dai", "xia", "zhong", "tian", "ren", "fan", "fang", "shi", "yao", "tan",
  "sheng", "zou", "xiong", "jin", "hao", "kong", "bai", "cui", "kang", "mao",
  "qiu", "qin", "gu", "hou", "shao", "meng", "long", "wan", "duan", "lei",
  "qian", "yin", "yi", "chang", "wong", "chan", "cheung", "leung", "ng", "ho",
  "tsang", "kwok", "lau", "lam", "tsai", "hsieh", "hsu", "chang", "chou",
]);

const AUTHENTIC_CULINARY_TERMS = /(wok hei|guo bao rou|suancaiyu|malatang|xiaolongbao|dan dan|biang biang|roujiamo|jianbing|chuan chuan|huoguo|shao kao|char siu|dim sum|congee|sichuan peppercorn|numbing spice)/i;

/**
 * Classify whether a review originates from a Chinese diner.
 */
export function detectChineseDiner({ text = "", authorName = "" }) {
  if (typeof text === "string" && CJK_REGEX.test(text)) {
    return { signal: "zh_text", reason: "cjk_script_in_text" };
  }

  const tokens = String(authorName || "")
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const hasChineseSurname = tokens.some((t) => COMMON_CHINESE_SURNAMES.has(t));
  const hasCulinaryCue = AUTHENTIC_CULINARY_TERMS.test(String(text || ""));

  if (hasChineseSurname && (tokens.length >= 2 || hasCulinaryCue)) {
    return { signal: "en_fr_chinese_author", reason: hasCulinaryCue ? "surname_plus_lexicon" : "romanized_chinese_name" };
  }

  return { signal: "non_chinese", reason: "no_chinese_signal" };
}
