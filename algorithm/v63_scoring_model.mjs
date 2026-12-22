/**
 * FanList V6.2 — Taste-First, Volume-Weighted, Chinese-Palate Empirical Ranking Engine
 *
 * Design principles:
 * 1. "好不好吃 / 值不值得吃" ONLY: semantic scoring, strengths, and showcased snippets
 *    use ONLY taste & taste-worth-price clauses (service, ambience, queue, portion stripped).
 * 2. Public statistical methods (NO quantile inflation, NO softCompress ceiling):
 *    - IMDb-style Bayesian weighted rating: WR = (v / (v + m)) * R + (m / (v + m)) * C
 *      with m_g = 250 (near median review volume) and m_zh = 35
 *    - Wilson score 95% lower bound (Wilson 1927; Evan Miller 2009) on positive rating share
 *    - Cross-scale mean alignment: Chinese diners grade ~0.20★ stricter than Google Maps
 *      (C_g ≈ 4.44 vs C_zh ≈ 4.25), so Chinese ratings are aligned before fusion
 *    - Capped log-scaled crowd validation gated by quality
 *    - Tabelog-inspired informativeness weighting on taste reviews (specific dish + detail;
 *      explicitly NOT Tabelog's proprietary undisclosed formula)
 * 3. Chinese-diner evidence gate & anomaly guard (V6.2):
 *    - 「夯」 and the main-board top strictly require verified Chinese-community taste evidence
 *      (n_comm >= 10 && r_comm >= 4.30). Google-only high scorers are capped below 「夯」
 *      and listed in a separate 「Google 高口碑 · 待中评验证榜」.
 *    - Statistically anomalous perfect ratings (r_g >= 4.95 && n_g_eff >= 100 && n_comm < 10)
 *      receive a neutral "高分待核验" (needs_verification) badge without public accusation
 *      and are capped at 8.20 (人上人) until independently verified.
 *    - Cross-cultural divergence penalty uses uncapped n_gzh_raw so multi-branch chains
 *      (e.g. 55 Chinese Google reviews averaging 4.29★ vs 4.84★ overall) cannot hide divergence.
 * 4. Owner's exact 「拉完了」 rule (V6.2 — fair & defamation-safe in France):
 *    - 「拉完了」 ONLY for venues with explicit, active "not tasty" complaints
 *      (不好吃/难吃, pas bon, bland/bad food, etc.) from >= 3 distinct reviews
 *      AND >= 25% of their taste reviews. Environment/service/portion complaints NEVER count.
 *    - Merely unremarkable venues stay in 「NPC」; thin-data venues get the neutral label 「待观察」.
 * 5. Separate 「宝藏小店」 (Hidden Gems) list for low-volume high-taste venues.
 */

import { analyzeReviewForTaste, extractExplicitNotTastyClauses, detectLang } from "./taste_filter.mjs";
import { detectChineseDinerSignal } from "./chinese_author_detector.mjs";
import { buildDishBoardIndex, extractStrengths } from "./strengths_extractor.mjs";

export const DEFAULT_V6_CONFIG = {
  // V6.3 multi-source credibility weighting (time decay, depth weight, anti-shill, bounded XHS comment modifier)
  enable_v63: true,
  // IMDb Bayesian shrinkage priors (realistic m relative to median n_g=325)
  m_g: 250,
  m_zh: 35,
  // Wilson score z-value (95% confidence = 1.96)
  wilson_z: 1.96,
  // Blend between Bayesian WR and Wilson LB within each channel
  bayes_vs_wilson: 0.60,
  // Max weight on Chinese-diner channel as n_zh_eff -> infinity
  max_w_zh: 0.58,
  zh_half_saturation: 55,
  // Multi-branch volume discount for additional branches beyond flagship
  extra_branch_weight: 0.15,
  // Chinese community review multiplier for crowd validation
  cn_crowd_multiplier: 3.0,
  // Capped log-scaled popularity bonus (on 0-10 scale)
  pop_max_bonus: 1.15,
  pop_cap_n: 5000,
  // Taste-only informativeness-weighted sentiment max adjustment
  taste_sent_pos_max: 0.45,
  taste_sent_neg_max: -0.55,
  // Smooth continuous Chinese-palate unverified discount
  unverified_cn_max_penalty: 0.70,
  unverified_cn_decay: 18,
  // Cross-cultural divergence penalty (uses uncapped n_gzh_raw so chains cannot hide divergence)
  divergence_threshold: 0.35,
  divergence_slope: 1.35,
  divergence_max: 1.90,
  // Natural linear scale mapping (NO ceiling clamp, NO quantile inflation)
  scale_anchor_q: 4.45,
  scale_anchor_10: 7.45,
  scale_slope: 3.10,
  // Tier cutoffs (calibrated on evidence-based scale)
  tier_hang: 8.95,          // Top ~1.5-2% — strictly requires >=10 Chinese-diner reviews & non-buffet
  tier_dingji: 8.25,        // ~12-16%
  tier_renshangren: 7.45,   // ~25-30%
  // Suspicious perfect rating cap (neutral "高分待核验" badge)
  cap_needs_verification: 8.20,       // r_g >= 4.95, n_g >= 100, n_comm < 10
  // Minimum Chinese-diner evidence requirement for 「夯」 badge ONLY (no stacked score caps!)
  hang_min_n_comm: 10,
  hang_min_r_comm: 4.30,
  hang_min_n_gzh: 10,
  hang_min_r_gzh: 4.40,
  hang_min_combined_cn: 12,
  hang_min_combined_r: 4.35,
  // Strict 「拉完了」 4-way gate (fair & defamation-safe in France):
  //   1) >= 3 explicit taste complaints within last 18 months on a SINGLE branch (no pooling across chain branches)
  //   2) share >= 25% of that branch's taste reviews
  //   3) corroborating low overall rating (r_g < 4.10 OR (n_comm >= 10 && r_comm < 3.60) OR (n_gzh_raw >= 4 && r_gzh_eff <= 2.60))
  //   4) v6Score < 6.20
  bottom_min_explicit_not_tasty_reviews: 3,
  bottom_min_not_tasty_share: 0.25,
  bottom_max_months_ago: 18,
  bottom_max_v6_score: 6.20,
  bottom_max_r_g: 4.10,
  bottom_max_r_comm: 3.60,
  bottom_max_r_gzh: 2.60,
  // Thin-data neutral tier ("待观察") threshold
  thin_data_max_n_g_eff: 50,
  thin_data_max_n_comm: 5,
  // Hidden Gems (宝藏小店) qualification thresholds
  gem_max_n_g_eff: 180,
  gem_max_n_comm: 45,
  gem_min_n_g: 25,
  gem_min_r_g: 4.65,
  gem_min_taste_reviews: 3,
};

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

function softCap(x, start, ceiling, scale = 0.60) {
  if (x <= start) return x;
  return start + (ceiling - start) * Math.tanh((x - start) / scale);
}

export function wilsonLowerBound(p, n, z = 1.96) {
  if (!Number.isFinite(p) || !Number.isFinite(n) || n <= 0) return 0;
  const pc = clamp(p, 0, 1);
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = pc + z2 / (2 * n);
  const margin = z * Math.sqrt((pc * (1 - pc) + z2 / (4 * n)) / n);
  return clamp((center - margin) / denom, 0, 1);
}

export function assignV6Tier(venue, cfg = DEFAULT_V6_CONFIG) {
  if (venue.hidden || !Number.isFinite(venue.v6Score) || venue.v6Score <= 0) {
    return "待定";
  }
  if (venue.dataSufficiency === "insufficient") {
    return "待观察";
  }

  // Strict 4-way gate for 「拉完了」 (defamation-safe & fair):
  // Must satisfy ALL of:
  //   (1) >= 3 distinct explicit taste complaints within last 18 months on a single branch (no chain pooling)
  //   (2) share >= 25% of that branch's taste reviews
  //   (3) corroborating low overall rating (r_g < 4.10 OR low Chinese average)
  //   (4) v6Score < 6.20
  // Venues failing ANY condition fall through to their normal tier.
  if (
    venue.maxBranchRecentNotTastyCount >= cfg.bottom_min_explicit_not_tasty_reviews &&
    venue.maxBranchNotTastyShare >= cfg.bottom_min_not_tasty_share &&
    venue.hasLowRatingCorroboration &&
    venue.v6Score < cfg.bottom_max_v6_score
  ) {
    return "拉完了";
  }

  // Thin-data venues (low volume, no community rating, few taste reviews) -> neutral "待观察"
  // (unless already qualified as a Hidden Gem)
  const isThinData =
    !venue.isHiddenGem &&
    venue.n_g_eff < cfg.thin_data_max_n_g_eff &&
    venue.n_comm < cfg.thin_data_max_n_comm &&
    venue.tasteReviewCount < 3;
  if (isThinData) {
    return "待观察";
  }

  // 「夯」 requires verified Chinese-diner taste evidence:
  //   - legacy Chinese community (n_comm >= 10 && r_comm >= 4.30), OR
  //   - enriched Google Chinese-diner reviews (n_gzh_raw >= 10 && r_gzh >= 4.40), OR
  //   - combined Chinese-diner evidence ((n_comm + n_gzh_raw) >= 12 && weighted_cn_avg >= 4.35)
  // Always requires >= 10 total Chinese-diner reviews, not flagged needsVerification, and not a trap.
  const totalCnReviews = (venue.n_comm || 0) + (venue.n_gzh_raw || 0);
  const weightedCnNum =
    (venue.n_comm > 0 && venue.r_comm != null ? venue.n_comm * venue.r_comm : 0) +
    (venue.n_gzh_raw > 0 && venue.r_gzh != null ? venue.n_gzh_raw * venue.r_gzh : 0);
  const weightedCnDen =
    (venue.n_comm > 0 && venue.r_comm != null ? venue.n_comm : 0) +
    (venue.n_gzh_raw > 0 && venue.r_gzh != null ? venue.n_gzh_raw : 0);
  const weightedCnAvg = weightedCnDen > 0 ? weightedCnNum / weightedCnDen : null;
  const hasHangChineseEvidence =
    (venue.n_comm >= cfg.hang_min_n_comm && venue.r_comm != null && venue.r_comm >= cfg.hang_min_r_comm) ||
    (venue.n_gzh_raw >= cfg.hang_min_n_gzh && venue.r_gzh != null && venue.r_gzh >= cfg.hang_min_r_gzh) ||
    (totalCnReviews >= cfg.hang_min_combined_cn && weightedCnAvg != null && weightedCnAvg >= cfg.hang_min_combined_r);
  const canBeHang =
    venue.v6Score >= cfg.tier_hang &&
    totalCnReviews >= cfg.hang_min_n_comm &&
    hasHangChineseEvidence &&
    !venue.needsVerification &&
    !venue.isTrap &&
    !venue.isBuffet;
  if (canBeHang) return "夯";

  if (venue.v6Score >= cfg.tier_dingji) return "顶级";
  if (venue.v6Score >= cfg.tier_renshangren) return "人上人";
  // Merely unremarkable / mediocre venues without >= 3 explicit "not tasty" complaints -> NPC
  return "NPC";
}

const SHILL_RE = /(好评送|五星好评送|给好评送|打卡送|免费送[^。！\n]{0,12}好评|好评[^。！\n]{0,12}送|刷好评|水军|free\s+(?:drink|dessert|dish|gyoza|tea|starter)\s+(?:for|with)\s+(?:a\s+)?(?:5[- ]?star|good|positive)?\s*review|5[- ]?star\s+review\s+(?:for\s+)?free|avis\s+5\s*[ée]toiles\s+offert|(?:boisson|dessert|verre)\s+offert[e]?\s+(?:pour|contre)\s+(?:un\s+)?avis)/i;
const BUFFET_META_RE = /\bbuffet\b|buffet\s*[aà]\s*volont[eé]|all[- ]you[- ]can[- ]eat|自助餐|royal\s*dragon/i;
const BUFFET_REVIEW_RE = /buffet\s*[aà]\s*volont[eé]|all[- ]you[- ]can[- ]eat\s*buffet|restaurant\s*[aà]\s*volont[eé]|自助餐/i;

function isAllYouCanEatBuffet(rep, branches, rawReviews) {
  const metaFields = [
    rep.name, rep.name_zh, rep.brand_name, rep.cuisine,
    ...(Array.isArray(rep.cuisine_tags) ? rep.cuisine_tags : []),
    ...branches.flatMap((b) => [b.name, b.name_zh, b.cuisine]),
  ].filter(Boolean).join(" ");
  if (BUFFET_META_RE.test(metaFields)) return true;
  if (rawReviews && rawReviews.length > 0) {
    let hits = 0;
    for (const r of rawReviews) {
      if (BUFFET_REVIEW_RE.test(String(r.text || ""))) hits++;
    }
    if (hits >= 3 && hits / rawReviews.length >= 0.25) return true;
  }
  return false;
}

export function runV6Simulation(venues, corpus, dishBoards, overrides = {}, userConfig = {}, xhsSignals = null) {
  const cfg = { ...DEFAULT_V6_CONFIG, ...userConfig };
  const enableV63 = cfg.enable_v63 !== false;
  const venueIdToBk = new Map();
  for (const v of venues) venueIdToBk.set(v.id, v.brand_key || v.id);
  const xhsByBk = new Map();
  for (const entry of (xhsSignals && xhsSignals.venue_buzz_sentiment) ? xhsSignals.venue_buzz_sentiment : []) {
    const bkKey = venueIdToBk.get(entry.venue_id) || entry.venue_id;
    const prev = xhsByBk.get(bkKey);
    if (!prev || (entry.comments_analyzed || 0) > (prev.comments_analyzed || 0)) {
      xhsByBk.set(bkKey, entry);
    }
  }
  const v63Stats = {
    old36mReviews: 0,
    shallowReviews: 0,
    deepReviews: 0,
    explicitShillReviews: 0,
    burstShallow5Reviews: 0,
    brandsWithBurstShallow5: 0,
    brandsWithRecencyDrift: 0,
    brandsWithXhsCommentAdj: 0,
    brandsWithXhsNoteOnlyZeroAdj: 0,
  };
  const dishBoardIndex = buildDishBoardIndex(dishBoards);
  const westernSet = new Set(overrides.westernized_overrides || []);

  const byBrand = new Map();
  for (const v of venues) {
    const bk = v.brand_key || v.id;
    if (!byBrand.has(bk)) byBrand.set(bk, []);
    byBrand.get(bk).push(v);
  }

  const validG = venues.filter((v) => !v.hidden && Number(v.google_rating) > 0 && Number(v.google_review_count) > 0);
  const C_g = validG.reduce((s, v) => s + Number(v.google_rating), 0) / Math.max(1, validG.length);

  const validZh = venues.filter((v) => !v.hidden && Number(v.chinese_community_rating) > 0 && Number(v.chinese_community_reviews) > 0);
  const C_zh = validZh.reduce((s, v) => s + Number(v.chinese_community_rating), 0) / Math.max(1, validZh.length);

  // Strictness offset: Chinese diners grade ~0.20★ stricter than Google Maps
  const zhStrictnessOffset = Math.max(0, C_g - C_zh);

  const brandResults = [];
  let corpusStats = { totalReviews: 0, totalClauses: 0, keptTaste: 0, keptValue: 0, dropped: 0, pureNonTasteReviews: 0, zhTextReviews: 0, enFrChineseAuthorReviews: 0 };

  for (const [bk, allBranches] of byBrand.entries()) {
    const activeBranches = allBranches.filter((b) => !b.hidden);
    const hidden = activeBranches.length === 0;
    const branches = hidden ? allBranches : activeBranches;
    const rep = [...branches].sort((a, b) => (Number(b.google_review_count) || 0) - (Number(a.google_review_count) || 0))[0];
    const diningTier = rep.dining_tier || "full_service";
    const dataSufficiency = rep.data_sufficiency || "sufficient";
    const v5Score = Number(rep.v45Score || 0);
    const v5Rank = rep.rank || null;
    const v5Tier = rep.tier_label || null;

    let n_g_sum = 0, g_weighted = 0, max_branch_n_g = 0;
    let n_comm = 0, comm_weighted = 0;
    let n_gzh_raw = 0, gzh_weighted = 0;
    let isWest = Boolean(rep.westernized_flag) || westernSet.has(bk);

    const revMap = new Map();
    for (const b of branches) {
      if (westernSet.has(b.id)) isWest = true;
      const gn = Number(b.google_review_count) || 0;
      const gr = b.google_rating != null ? Number(b.google_rating) : null;
      if (gr != null && gn > 0) {
        n_g_sum += gn;
        g_weighted += gr * gn;
        if (gn > max_branch_n_g) max_branch_n_g = gn;
      }
      const cn = Number(b.chinese_community_reviews) || 0;
      const cr = b.chinese_community_rating != null ? Number(b.chinese_community_rating) : null;
      if (cr != null && cn > 0) {
        n_comm += cn;
        comm_weighted += cr * cn;
      }
      const gzn = Number(b.google_zh_review_count) || 0;
      const gzr = b.google_zh_avg_rating != null ? Number(b.google_zh_avg_rating) : null;
      if (gzr != null && gzn > 0) {
        n_gzh_raw += gzn;
        gzh_weighted += gzr * gzn;
      }

      const pid = b.google_place_id;
      const branchId = pid || b.id;
      const revs = (pid && corpus.by_place_id?.[pid]) ? corpus.by_place_id[pid] : (b.review_excerpts || []);
      for (const r of revs) {
        const normT = String(r.text || "").trim().toLowerCase().replace(/\s+/g, " ");
        const k = normT ? (branchId + "::" + normT) : (branchId + "::" + (r.dedup_key || ""));
        if (!revMap.has(k)) {
          revMap.set(k, { ...r, _branchId: branchId });
        } else {
          const prev = revMap.get(k);
          const prevRich = ((prev.author || prev.author_name) ? 4 : 0) + (prev.publish_time ? 3 : 0) + (Number(prev.rating) > 0 ? 2 : 0);
          const curRich = ((r.author || r.author_name) ? 4 : 0) + (r.publish_time ? 3 : 0) + (Number(r.rating) > 0 ? 2 : 0);
          if (curRich > prevRich) revMap.set(k, { ...prev, ...r, _branchId: branchId });
        }
      }
    }

    const r_g = n_g_sum > 0 ? g_weighted / n_g_sum : null;
    const n_g_eff = max_branch_n_g + cfg.extra_branch_weight * Math.max(0, n_g_sum - max_branch_n_g);
    const r_comm = n_comm > 0 ? comm_weighted / n_comm : null;
    
    // Derive Chinese-diner Google review stats directly from deduplicated corpus (zh_text + en_fr_chinese_author)
    // In V6.3, apply per-review credibility weighting: wCred = wTime * wDepth * wAntiShill
    const rawReviews = [...revMap.values()];
    const reviewSignals = rawReviews.map((r) => detectChineseDinerSignal(r));
    const analyzedReviews = rawReviews.map((r) => analyzeReviewForTaste(r));

    // V6.3: Shallow 5-star burst cluster detection (per branch)
    const burstIdxSet = new Set();
    let brandHasBurst = false;
    if (enableV63) {
      const byBranchIdx = new Map();
      for (let i = 0; i < rawReviews.length; i++) {
        const bid = rawReviews[i]._branchId || "single";
        if (!byBranchIdx.has(bid)) byBranchIdx.set(bid, []);
        byBranchIdx.get(bid).push(i);
      }
      for (const idxs of byBranchIdx.values()) {
        const shallow5 = [];
        for (const i of idxs) {
          const r = rawReviews[i];
          const a = analyzedReviews[i];
          const tLen = String(r.text || "").trim().length;
          if (Number(r.rating) === 5 && tLen <= 25 && a.dishMatches.length === 0) {
            const ts = r.publish_time ? Date.parse(r.publish_time) : NaN;
            shallow5.push({ i, ts });
          }
        }
        if (shallow5.length >= 4 && shallow5.length / idxs.length >= 0.40) {
          shallow5.forEach((x) => burstIdxSet.add(x.i));
          brandHasBurst = true;
        } else if (shallow5.length >= 3) {
          const dated = shallow5.filter((x) => Number.isFinite(x.ts)).sort((a, b) => a.ts - b.ts);
          for (let j = 0; j < dated.length; j++) {
            let end = j;
            while (end < dated.length && dated[end].ts - dated[j].ts <= 30 * 86400 * 1000) end++;
            if (end - j >= 3) {
              for (let k = j; k < end; k++) burstIdxSet.add(dated[k].i);
              brandHasBurst = true;
            }
          }
        }
      }
      if (brandHasBurst) v63Stats.brandsWithBurstShallow5++;
    }

    let corpusZhTextCount = 0, corpusEnFrChCount = 0;
    let corpusChRatedN = 0, corpusChW = 0, corpusChWeightedSum = 0;
    const branchChStatsByKey = new Map();
    let shillHits = 0;
    let sentNum = 0, sentDen = 0;
    let recentW = 0, recentRatingNum = 0, recentCount = 0;
    let tasteReviewCount = 0;
    let zhReviewCount = 0;
    let zhTasteReviewCount = 0;
    let explicitNotTastyReviewCount = 0;
    const explicitNotTastyExamples = [];
    const branchTasteCounts = new Map();
    const branchRecentNotTastyCounts = new Map();

    for (let i = 0; i < rawReviews.length; i++) {
      const r = rawReviews[i];
      const a = analyzedReviews[i];
      const sig = reviewSignals[i].signal;
      const bid = r._branchId || "single";
      const tLen = String(r.text || "").trim().length;
      const m = typeof r.months_ago === "number" && Number.isFinite(r.months_ago) ? r.months_ago : null;
      const isExplicitShill = Boolean(r.shill_flag) || SHILL_RE.test(r.text || "");

      corpusStats.totalReviews++;
      corpusStats.totalClauses += a.clauseCount;
      corpusStats.keptTaste += a.keptTasteCount;
      corpusStats.keptValue += a.keptValueCount;
      corpusStats.dropped += a.droppedCount;

      if (!branchChStatsByKey.has(bid)) {
        branchChStatsByKey.set(bid, { zh_text: 0, en_fr_chinese_author: 0, ratedN: 0, ratingSum: 0 });
      }
      const bs = branchChStatsByKey.get(bid);
      if (sig === "zh_text") { corpusZhTextCount++; corpusStats.zhTextReviews++; bs.zh_text++; }
      else if (sig === "en_fr_chinese_author") { corpusEnFrChCount++; corpusStats.enFrChineseAuthorReviews++; bs.en_fr_chinese_author++; }
      if (!a.hasTasteEvidence && a.droppedCount > 0) corpusStats.pureNonTasteReviews++;
      if (sig === "zh_text" || sig === "en_fr_chinese_author") {
        zhReviewCount++;
        if (a.hasTasteEvidence) zhTasteReviewCount++;
      }

      if (isExplicitShill) {
        shillHits++;
        v63Stats.explicitShillReviews++;
      }

      if (!enableV63) {
        if (sig === "zh_text" || sig === "en_fr_chinese_author") {
          const rt = Number(r.rating);
          if (Number.isFinite(rt) && rt >= 1 && rt <= 5) {
            corpusChRatedN++;
            corpusChW += 1;
            corpusChWeightedSum += rt;
            bs.ratedN++;
            bs.ratingSum += rt;
          }
        }
        if (a.informativenessWeight > 0) {
          if (a.hasTasteEvidence) {
            tasteReviewCount++;
            branchTasteCounts.set(bid, (branchTasteCounts.get(bid) || 0) + 1);
          }
          const recency = a.months_ago != null ? Math.exp(-Math.max(0, a.months_ago) / 30) * 0.4 + 0.6 : 0.85;
          const w = a.informativenessWeight * recency;
          sentNum += w * a.tasteSentiment;
          sentDen += w;
        }
      } else {
        // V6.3 per-review credibility weight = wTime * wDepth * wAntiShill
        let wTime = 0.70;
        if (m != null) {
          if (m <= 3) wTime = 1.00;
          else wTime = Math.max(0.15, Math.pow(0.5, (m - 3) / 12));
          if (m >= 36) v63Stats.old36mReviews++;
        }

        let wDepth;
        if (tLen <= 15 && a.dishMatches.length === 0) {
          wDepth = 0.40;
          v63Stats.shallowReviews++;
        } else if (!a.hasTasteEvidence && tLen <= 25) {
          wDepth = 0.40;
          v63Stats.shallowReviews++;
        } else if (a.informativenessWeight === 0) {
          wDepth = 0.50;
        } else {
          wDepth = clamp(0.45 + 0.72 * a.informativenessWeight, 0.60, 1.80);
          if (wDepth >= 1.40) v63Stats.deepReviews++;
        }

        let wAntiShill = 1.00;
        if (isExplicitShill) {
          wAntiShill = 0.10;
        } else if (burstIdxSet.has(i)) {
          wAntiShill = 0.20;
          v63Stats.burstShallow5Reviews++;
        }

        const wCred = wTime * wDepth * wAntiShill;
        const rt = Number(r.rating);
        if ((sig === "zh_text" || sig === "en_fr_chinese_author") && Number.isFinite(rt) && rt >= 1 && rt <= 5) {
          corpusChRatedN++;
          corpusChW += wCred;
          corpusChWeightedSum += wCred * rt;
          bs.ratedN++;
          bs.ratingSum += rt;
        }
        if (a.informativenessWeight > 0) {
          if (a.hasTasteEvidence) {
            tasteReviewCount++;
            branchTasteCounts.set(bid, (branchTasteCounts.get(bid) || 0) + 1);
          }
          sentNum += wCred * a.tasteSentiment;
          sentDen += wCred;
        }
        if (Number.isFinite(rt) && rt >= 1 && rt <= 5 && m != null && m <= 12) {
          recentW += wDepth * wAntiShill;
          recentRatingNum += wDepth * wAntiShill * rt;
          recentCount++;
        }
      }

      const isRecent18m = typeof a.months_ago === "number" && Number.isFinite(a.months_ago) && a.months_ago <= cfg.bottom_max_months_ago;
      const notTastyHits = isRecent18m && (a.rating == null || a.rating <= 3) ? extractExplicitNotTastyClauses(a) : [];
      if (notTastyHits.length > 0) {
        explicitNotTastyReviewCount++;
        branchRecentNotTastyCounts.set(bid, (branchRecentNotTastyCounts.get(bid) || 0) + 1);
        if (explicitNotTastyExamples.length < 4) {
          const clauseLang = detectLang(notTastyHits[0]);
          explicitNotTastyExamples.push({
            lang: clauseLang !== "other" ? clauseLang : a.lang,
            rating: a.rating,
            months_ago: a.months_ago,
            clause: notTastyHits[0].slice(0, 100),
          });
        }
      }
    }

    const branchChStats = {};
    for (const br of branches) {
      const bid = br.google_place_id || br.id;
      const bs = branchChStatsByKey.get(bid);
      if (bs && bs.ratedN > 0) {
        branchChStats[br.id] = {
          n_gzh_raw: bs.ratedN,
          r_gzh: Number((bs.ratingSum / bs.ratedN).toFixed(2)),
          zh_text: bs.zh_text,
          en_fr_chinese_author: bs.en_fr_chinese_author,
        };
      } else {
        branchChStats[br.id] = {
          n_gzh_raw: 0,
          r_gzh: null,
          zh_text: bs?.zh_text || 0,
          en_fr_chinese_author: bs?.en_fr_chinese_author || 0,
        };
      }
    }

    const n_gzh_raw_meta = n_gzh_raw;
    let n_gzh_eff = n_gzh_raw_meta;
    if (corpusChW > 0) {
      n_gzh_eff = corpusChW;
      gzh_weighted = corpusChWeightedSum;
    }
    const r_gzh_eff = n_gzh_eff > 0 ? gzh_weighted / n_gzh_eff : null;
    // Cap positive weight of Google Chinese-diner reviews at 15
    const n_gzh_capped = Math.min(n_gzh_eff, 15);
    const n_zh_eff = n_comm + 0.50 * n_gzh_capped;
    const r_zh_raw =
      n_zh_eff > 0
        ? ((n_comm > 0 ? n_comm * r_comm : 0) + (n_gzh_capped > 0 && r_gzh_eff != null ? 0.50 * n_gzh_capped * r_gzh_eff : 0)) / n_zh_eff
        : null;

    // Uncapped Chinese-rating count for divergence protection (old reviews expiring cannot hide divergence!)
    const n_gzh_div = enableV63 ? Math.max(n_gzh_eff, corpusChRatedN || n_gzh_raw_meta) : n_gzh_eff;
    n_gzh_raw = enableV63 ? Math.max(corpusChRatedN, n_gzh_raw_meta) : n_gzh_eff;
    const n_zh_div = n_comm + 0.50 * n_gzh_div;
    const r_zh_div =
      n_zh_div > 0
        ? ((n_comm > 0 ? n_comm * r_comm : 0) + (n_gzh_div > 0 && r_gzh_eff != null ? 0.50 * n_gzh_div * r_gzh_eff : 0)) / n_zh_div
        : null;

    let maxBranchRecentNotTastyCount = 0;
    let maxBranchNotTastyShare = 0;
    const offendingBranches = [];
    const branchById = new Map();
    for (const br of branches) {
      if (br.id) branchById.set(br.id, br);
      if (br.google_place_id) branchById.set(br.google_place_id, br);
    }
    for (const [bid, cnt] of branchRecentNotTastyCounts.entries()) {
      const bTaste = branchTasteCounts.get(bid) || 0;
      const share = bTaste > 0 ? cnt / bTaste : 0;
      if (cnt > maxBranchRecentNotTastyCount || (cnt === maxBranchRecentNotTastyCount && share > maxBranchNotTastyShare)) {
        maxBranchRecentNotTastyCount = cnt;
        maxBranchNotTastyShare = share;
      }
      const brObj = branchById.get(bid);
      const brRating = brObj && Number(brObj.google_rating) > 0 ? Number(brObj.google_rating) : null;
      const brLowRating =
        (brRating != null && brRating < cfg.bottom_max_r_g) ||
        (brRating == null && r_g != null && r_g < cfg.bottom_max_r_g) ||
        (n_comm >= 10 && r_comm != null && r_comm < cfg.bottom_max_r_comm) ||
        (n_gzh_div >= 4 && r_gzh_eff != null && r_gzh_eff <= cfg.bottom_max_r_gzh);
      if (cnt >= cfg.bottom_min_explicit_not_tasty_reviews && share >= cfg.bottom_min_not_tasty_share && brLowRating) {
        offendingBranches.push({
          id: brObj?.id || bid,
          name: brObj?.name || bid,
          googleRating: brRating,
          googleReviews: Number(brObj?.google_review_count) || 0,
          notTastyCount: cnt,
          tasteCount: bTaste,
          share: Number(share.toFixed(2)),
        });
      }
    }

    const hasLowRatingCorroboration =
      (r_g != null && r_g < cfg.bottom_max_r_g) ||
      (n_comm >= 10 && r_comm != null && r_comm < cfg.bottom_max_r_comm) ||
      (n_gzh_div >= 4 && r_gzh_eff != null && r_gzh_eff <= cfg.bottom_max_r_gzh);

    const hasAnyChineseEvidence = n_comm > 0 || n_gzh_div > 0 || zhReviewCount > 0;
    const notTastyShare = tasteReviewCount > 0 ? explicitNotTastyReviewCount / tasteReviewCount : 0;

    const tasteSentimentMean = sentDen > 0 ? sentNum / sentDen : 0;
    const sentConf = sentDen / (sentDen + 4.5);
    const tasteAdj = clamp(
      tasteSentimentMean * (tasteSentimentMean >= 0 ? cfg.taste_sent_pos_max : -cfg.taste_sent_neg_max) * sentConf,
      cfg.taste_sent_neg_max,
      cfg.taste_sent_pos_max
    );

    let recencyDriftAdj = 0;
    const recentAvg = recentW > 0 ? recentRatingNum / recentW : null;
    if (enableV63 && recentAvg != null && recentCount >= 3 && r_g != null) {
      const drift = recentAvg - r_g;
      const driftConf = recentCount / (recentCount + 5);
      if (drift <= -0.35) {
        recencyDriftAdj = Math.max(-0.30, (drift + 0.20) * 0.45 * driftConf);
      } else if (drift >= 0.25 && recentCount >= 4) {
        recencyDriftAdj = Math.min(0.20, (drift - 0.15) * 0.35 * driftConf);
      }
      if (Math.abs(recencyDriftAdj) >= 0.03) v63Stats.brandsWithRecencyDrift++;
    }

    const shillPenalty =
      (shillHits >= 2 ? -0.45 : shillHits === 1 ? -0.18 : 0) +
      (enableV63 && brandHasBurst ? -0.15 : 0);

    // Bounded XHS comment-only modifier (±0.35 cap; note-only without comments = 0.00)
    let xhsAdj = 0;
    let xhsMarketingWarning = false;
    const xhsEntry = xhsByBk.get(bk);
    const xhsComments = xhsEntry ? (xhsEntry.comments_analyzed || 0) : 0;
    if (enableV63 && xhsEntry) {
      if (xhsComments > 0) {
        const warns = xhsEntry.comment_warning_themes || [];
        const praises = xhsEntry.comment_praise_themes || [];
        const hasAvoid = warns.some((w) => /避雷|不想去第二次/.test(w));
        const hasMarketing = warns.some((w) => /营销|广/.test(w));
        if (hasAvoid || hasMarketing) xhsMarketingWarning = true;
        const confNeg = xhsComments / (xhsComments + 10);
        const confPos = xhsComments / (xhsComments + 15);
        if (hasAvoid && hasMarketing) {
          xhsAdj = -0.35 * confNeg;
        } else if (xhsEntry.sentiment_lean === "cautious" && hasMarketing) {
          xhsAdj = -0.28 * confNeg;
        } else if (xhsEntry.sentiment_lean === "mixed" && warns.length > 0) {
          xhsAdj = -0.12 * confNeg;
        } else if (xhsEntry.sentiment_lean === "positive" && warns.length === 0 && praises.length > 0) {
          xhsAdj = 0.30 * confPos;
        }
        xhsAdj = clamp(xhsAdj, -0.35, 0.35);
        if (Math.abs(xhsAdj) >= 0.01) v63Stats.brandsWithXhsCommentAdj++;
      } else {
        v63Stats.brandsWithXhsNoteOnlyZeroAdj++;
      }
    }

    const strengths = extractStrengths(bk, analyzedReviews, dishBoardIndex);

    const pickBestSnippet = (cands, mode) => {
      // mode: "pos" | "neg" | "any"
      if (!cands.length) return null;
      const sorted = [...cands].sort((a, b) => {
        if (mode === "pos") {
          const aPos = a.tasteSentiment >= 0 && (a.rating == null || a.rating >= 4) ? 1 : 0;
          const bPos = b.tasteSentiment >= 0 && (b.rating == null || b.rating >= 4) ? 1 : 0;
          if (bPos !== aPos) return bPos - aPos;
        } else if (mode === "neg") {
          const aNeg = a.tasteSentiment < 0 || (a.rating != null && a.rating <= 3) ? 1 : 0;
          const bNeg = b.tasteSentiment < 0 || (b.rating != null && b.rating <= 3) ? 1 : 0;
          if (bNeg !== aNeg) return bNeg - aNeg;
        }
        const aZh = a.lang === "zh" ? 1 : 0;
        const bZh = b.lang === "zh" ? 1 : 0;
        if (bZh !== aZh) return bZh - aZh;
        return b.informativenessWeight - a.informativenessWeight;
      });
      return sorted[0]?.cleanSnippet || null;
    };

    const offendingBranchIdSet = new Set(offendingBranches.map((ob) => ob.id));
    const branchSnippets = {};
    for (const br of branches) {
      const brKey = br.google_place_id || br.id;
      const brAnalyzed = [];
      let brSentNum = 0, brSentDen = 0;
      for (let i = 0; i < rawReviews.length; i++) {
        if (rawReviews[i]._branchId !== brKey) continue;
        const a = analyzedReviews[i];
        brAnalyzed.push(a);
        if (a.informativenessWeight > 0) {
          brSentNum += a.informativenessWeight * a.tasteSentiment;
          brSentDen += a.informativenessWeight;
        }
      }
      const brCands = brAnalyzed.filter(
        (a) => a.cleanSnippet && a.cleanSnippet.length >= 12 && a.hasTasteEvidence
      );
      const isOffendingBr = offendingBranchIdSet.has(br.id);
      const brRating = Number(br.google_rating) > 0 ? Number(br.google_rating) : null;
      const brSentMean = brSentDen > 0 ? brSentNum / brSentDen : 0;
      const mode = isOffendingBr
        ? "neg"
        : (brSentMean >= 0 && (brRating == null || brRating >= 4.0) ? "pos" : "any");
      branchSnippets[br.id] = pickBestSnippet(brCands, mode);
    }

    const snippetCandidates = analyzedReviews.filter(
      (a) => a.cleanSnippet && a.cleanSnippet.length >= 12 && a.hasTasteEvidence
    );
    const showcasedSnippet =
      branches.length > 1
        ? (branchSnippets[rep.id] ?? null)
        : pickBestSnippet(snippetCandidates, tasteSentimentMean >= 0 ? "pos" : "any");

    if (hidden || (r_g == null && r_zh_raw == null)) {
      brandResults.push({
        bk,
        name: rep.brand_name || rep.name_zh || rep.name,
        track: rep.track || "综合家常中餐",
        diningTier,
        hidden: true,
        dataSufficiency,
        v5Score,
        v5Rank,
        v5Tier,
        v6Score: 0,
        v6Tier: "待定",
        n_g_sum,
        n_g_eff: Math.round(n_g_eff),
        r_g,
        n_comm,
        r_comm,
        n_gzh_raw,
        r_gzh_eff,
        n_zh_eff: Number(n_zh_eff.toFixed(1)),
        zhReviewCount,
        zhTasteReviewCount,
        hasAnyChineseEvidence,
        tasteReviewCount,
        explicitNotTastyReviewCount,
        notTastyShare: Number(notTastyShare.toFixed(3)),
        explicitNotTastyExamples,
        needsVerification: false,
        verificationLabel: null,
        pendingChineseVerification: false,
        strengths,
        showcasedSnippet,
        isHiddenGem: false,
      });
      continue;
    }

    // 1. IMDb Bayesian Weighted Ratings
    const R_g_bayes = r_g != null ? (n_g_eff * r_g + cfg.m_g * C_g) / (n_g_eff + cfg.m_g) : C_g - 0.15;

    // Align Chinese community ratings by strictness offset (only on n_comm portion; GZH is already on Google's 1-5 scale!)
    const r_comm_aligned = r_comm != null ? Math.min(5.0, r_comm + zhStrictnessOffset) : null;
    const r_zh_aligned =
      n_zh_eff > 0
        ? ((n_comm > 0 ? n_comm * r_comm_aligned : 0) + (n_gzh_capped > 0 && r_gzh_eff != null ? 0.50 * n_gzh_capped * r_gzh_eff : 0)) / n_zh_eff
        : null;
    const R_zh_bayes = r_zh_aligned != null ? (n_zh_eff * r_zh_aligned + cfg.m_zh * C_g) / (n_zh_eff + cfg.m_zh) : C_g;

    // 2. Wilson 95% Lower Bound (converted to 1-5★ scale)
    const p_g = r_g != null ? clamp((r_g - 1) / 4, 0, 1) : (C_g - 1) / 4;
    const R_g_wilson = 1 + 4 * wilsonLowerBound(p_g, Math.max(1, n_g_eff), cfg.wilson_z);
    const Q_g = cfg.bayes_vs_wilson * R_g_bayes + (1 - cfg.bayes_vs_wilson) * R_g_wilson;

    let Q_zh = R_zh_bayes;
    if (r_zh_aligned != null && n_zh_eff > 0) {
      const p_zh = clamp((r_zh_aligned - 1) / 4, 0, 1);
      const R_zh_wilson = 1 + 4 * wilsonLowerBound(p_zh, n_zh_eff, cfg.wilson_z);
      Q_zh = cfg.bayes_vs_wilson * R_zh_bayes + (1 - cfg.bayes_vs_wilson) * R_zh_wilson;
    }

    // 3. Smooth Chinese-diner fusion (ZERO hard cliff at n_comm === 0)
    const w_zh = r_zh_aligned != null ? cfg.max_w_zh * (n_zh_eff / (n_zh_eff + cfg.zh_half_saturation)) : 0;
    const Q_fused = w_zh * Q_zh + (1 - w_zh) * Q_g;

    // 4. Smooth continuous unverified-by-Chinese-diners uncertainty discount
    const unverifiedCnDiscount = cfg.unverified_cn_max_penalty * Math.exp(-n_zh_eff / cfg.unverified_cn_decay);

    // 5. Cross-cultural divergence penalty (uses UNCAPPED n_zh_div so multi-branch chains cannot hide divergence!)
    let divergencePenalty = 0;
    if (r_g != null && r_zh_div != null && (n_comm >= 5 || n_gzh_div >= 2)) {
      const expectedStrictDiff = n_comm > 0 ? zhStrictnessOffset * (n_comm / n_zh_div) : 0;
      const excessDiff = (r_g - r_zh_div) - expectedStrictDiff;
      if (excessDiff >= cfg.divergence_threshold) {
        const divConf = n_zh_div / (n_zh_div + 5);
        divergencePenalty = Math.min(cfg.divergence_max, (excessDiff - 0.20) * cfg.divergence_slope * divConf);
      }
    }
    const westPenalty = isWest ? 0.90 : 0;

    // 6. Capped log-scaled crowd validation gated by quality
    const n_total_eff = n_g_eff + cfg.cn_crowd_multiplier * n_comm;
    const qualityGate = clamp((Q_fused - 3.95) / 0.55, 0, 1);
    const popBonus =
      cfg.pop_max_bonus *
      qualityGate *
      Math.min(1, Math.log10(1 + n_total_eff) / Math.log10(1 + cfg.pop_cap_n));

    // 7. Natural 0-10 Score (NO softCompress, NO quantile inflation!)
    let score10 =
      cfg.scale_anchor_10 +
      (Q_fused - cfg.scale_anchor_q) * cfg.scale_slope +
      popBonus +
      tasteAdj +
      recencyDriftAdj +
      shillPenalty +
      xhsAdj -
      unverifiedCnDiscount -
      divergencePenalty -
      westPenalty;

    const isTrap =
      isWest ||
      (r_g != null && r_g >= 4.4 && n_comm >= 15 && r_comm != null && (r_comm <= 3.7 || r_g - r_comm >= 1.1)) ||
      (r_g != null && r_g >= 4.5 && n_comm === 0 && n_gzh_div >= 4 && r_gzh_eff != null && r_gzh_eff <= 3.3);
    if (isTrap) {
      score10 = Math.min(score10, 6.45);
    }

    // 8. Suspicious perfect rating guard (neutral, non-accusatory "高分待核验")
    const needsVerification = (r_g != null && r_g >= 4.95 && n_g_eff >= 100 && n_comm < cfg.hang_min_n_comm) || (enableV63 && xhsMarketingWarning && r_g != null && r_g >= 4.70 && n_comm < 10);
    if (needsVerification) {
      score10 = softCap(score10, 7.85, cfg.cap_needs_verification, 0.70);
    }

    // 9. NO stacked score caps (8.65/8.40/8.15 removed to eliminate artificial tie walls).
    // Smooth unverifiedCnDiscount already penalizes low Chinese evidence continuously;
    // the Chinese-community evidence gate applies strictly to the 「夯」 tier badge in assignV6Tier().
    const chineseEvidenceCapApplied = null;

    if (diningTier === "fast_casual_chain") {
      score10 = clamp(score10 - 0.35, 2.50, 8.55);
    } else if (diningTier === "tea_bakery") {
      score10 = clamp(score10 - 0.25, 2.50, 8.65);
    } else {
      score10 = clamp(score10, 2.50, 9.85);
    }

    if (dataSufficiency === "insufficient") {
      score10 = Math.min(score10, 6.40);
    }

    const v6Score = Number(score10.toFixed(2));

    const isHiddenGem =
      diningTier === "full_service" &&
      dataSufficiency !== "insufficient" &&
      !isTrap &&
      !needsVerification &&
      n_g_eff >= cfg.gem_min_n_g &&
      n_g_eff < cfg.gem_max_n_g_eff &&
      n_comm < cfg.gem_max_n_comm &&
      ((r_g != null && r_g >= cfg.gem_min_r_g) || (r_comm != null && n_comm >= 8 && r_comm >= 4.55)) &&
      (r_zh_raw == null || r_zh_raw >= 4.4) &&
      tasteReviewCount >= cfg.gem_min_taste_reviews &&
      tasteSentimentMean >= 0.15;

    const isBuffet = isAllYouCanEatBuffet(rep, branches, rawReviews);

    // Separate clearly named companion list: Google High-Score · Pending Chinese-Diner Verification
    // Strictly false whenever total Chinese-diner reviews (n_comm + n_gzh_raw) >= 10
    const pendingChineseVerification =
      diningTier === "full_service" &&
      dataSufficiency !== "insufficient" &&
      !isTrap &&
      !needsVerification &&
      (n_comm + n_gzh_raw) < cfg.hang_min_n_comm &&
      r_g != null &&
      r_g >= 4.70 &&
      n_g_eff >= 300 &&
      (r_gzh_eff == null || r_gzh_eff >= 4.50) &&
      divergencePenalty < 0.25;

    const record = {
      bk,
      name: rep.brand_name || rep.name_zh || rep.name,
      track: rep.track || "综合家常中餐",
      diningTier,
      hidden: false,
      dataSufficiency,
      isTrap,
      isBuffet,
      branchesCount: branches.length,
      v5Score,
      v5Rank,
      v5Tier,
      v6Score,
      v6Tier: null,
      n_g_sum,
      n_g_eff: Math.round(n_g_eff),
      r_g: r_g != null ? Number(r_g.toFixed(2)) : null,
      n_comm,
      r_comm: r_comm != null ? Number(r_comm.toFixed(2)) : null,
      n_gzh_raw,
      r_gzh: r_gzh_eff != null ? Number(r_gzh_eff.toFixed(2)) : null,
      n_zh_eff: Number(n_zh_eff.toFixed(1)),
      zhReviewCount,
      zhTextReviewCount: corpusZhTextCount,
      enFrChineseAuthorCount: corpusEnFrChCount,
      zhTasteReviewCount,
      hasAnyChineseEvidence,
      chineseEvidenceCapApplied,
      Q_fused: Number(Q_fused.toFixed(4)),
      popBonus: Number(popBonus.toFixed(3)),
      tasteAdj: Number(tasteAdj.toFixed(3)),
      recencyDriftAdj: Number(recencyDriftAdj.toFixed(3)),
      xhsAdj: Number(xhsAdj.toFixed(3)),
      xhsComments,
      xhsMarketingWarning,
      brandHasBurst,
      divergencePenalty: Number(divergencePenalty.toFixed(3)),
      unverifiedCnDiscount: Number(unverifiedCnDiscount.toFixed(3)),
      tasteReviewCount,
      tasteSentimentMean: Number(tasteSentimentMean.toFixed(3)),
      explicitNotTastyReviewCount,
      notTastyShare: Number(notTastyShare.toFixed(3)),
      maxBranchRecentNotTastyCount,
      maxBranchNotTastyShare: Number(maxBranchNotTastyShare.toFixed(3)),
      offendingBranches,
      offendingBranchIds: offendingBranches.map((ob) => ob.id),
      hasLowRatingCorroboration,
      explicitNotTastyExamples,
      needsVerification,
      verificationLabel: needsVerification ? (r_g != null && r_g >= 4.95 ? "高分待核验" : "口碑待核验") : null,
      pendingChineseVerification,
      strengths,
      showcasedSnippet,
      branchSnippets,
      branchChStats,
      isHiddenGem,
      gemScore: isHiddenGem
        ? Number((((r_g || 4.5) * 0.55 + (r_zh_raw || r_g || 4.5) * 0.45) * 1.85 + tasteSentimentMean * 0.4).toFixed(2))
        : 0,
    };
    record.v6Tier = assignV6Tier(record, cfg);
    brandResults.push(record);
  }

  function cmpV6(a, b) {
    if (a.hidden !== b.hidden) return a.hidden ? 1 : -1;
    if (b.v6Score !== a.v6Score) return b.v6Score - a.v6Score;
    if ((b.Q_fused || 0) !== (a.Q_fused || 0)) return (b.Q_fused || 0) - (a.Q_fused || 0);
    const na = (a.n_g_eff || 0) + 3 * (a.n_comm || 0);
    const nb = (b.n_g_eff || 0) + 3 * (b.n_comm || 0);
    if (nb !== na) return nb - na;
    return a.bk.localeCompare(b.bk);
  }

  const fullServiceActive = brandResults.filter(
    (b) => !b.hidden && b.diningTier === "full_service" && b.dataSufficiency !== "insufficient"
  );
  fullServiceActive.sort(cmpV6);
  fullServiceActive.forEach((b, i) => {
    b.v6Rank = i + 1;
  });

  const byTrack = new Map();
  for (const b of brandResults) {
    if (b.hidden || b.dataSufficiency === "insufficient") continue;
    if (!byTrack.has(b.track)) byTrack.set(b.track, []);
    byTrack.get(b.track).push(b);
  }
  for (const list of byTrack.values()) {
    list.sort(cmpV6);
    list.forEach((b, i) => {
      b.v6TrackRank = i + 1;
    });
  }

  const hiddenGems = fullServiceActive
    .filter((b) => b.isHiddenGem)
    .sort((a, b) => b.gemScore - a.gemScore || b.tasteSentimentMean - a.tasteSentimentMean || b.n_g_eff - a.n_g_eff);

  const pendingChineseVerificationList = fullServiceActive
    .filter((b) => b.pendingChineseVerification)
    .sort((a, b) => (b.Q_fused || 0) - (a.Q_fused || 0) || b.n_g_eff - a.n_g_eff);

  const needsVerificationList = fullServiceActive
    .filter((b) => b.needsVerification)
    .sort((a, b) => b.n_g_eff - a.n_g_eff);

  const bottomTierList = fullServiceActive
    .filter((b) => b.v6Tier === "拉完了")
    .sort((a, b) => b.explicitNotTastyReviewCount - a.explicitNotTastyReviewCount || b.notTastyShare - a.notTastyShare);

  return {
    priors: { C_g: Number(C_g.toFixed(3)), C_zh: Number(C_zh.toFixed(3)), zhStrictnessOffset: Number(zhStrictnessOffset.toFixed(3)) },
    corpusStats,
    v63Stats,
    brandResults,
    fullServiceActive,
    byTrack,
    hiddenGems,
    pendingChineseVerificationList,
    needsVerificationList,
    bottomTierList,
  };
}
