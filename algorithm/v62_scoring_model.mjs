/**
 * FanList V6.2 Reference Scoring Model (MIT License)
 * https://fandan.app/methodology/
 *
 * Implements the core statistical components of V6.2:
 *  1. IMDb Bayesian Weighted Rating (m_g = 250, m_zh = 35)
 *  2. Wilson Score 95% Lower Bound (z = 1.96) blended 60/40 with Bayesian WR
 *  3. Cross-scale mean alignment (Chinese diners grade ~0.20★ stricter than Google Maps)
 *  4. Uncapped cross-cultural divergence penalty
 *  5. Quality-gated log crowd bonus (5,000-review cap)
 *  6. Tier assignment with Chinese-diner evidence gate for 「夯」 and branch-isolated 「拉完了」
 */

export const V62_CONFIG = {
  m_g: 250,
  m_zh: 35,
  wilson_z: 1.96,
  bayes_vs_wilson: 0.60,
  prior_google_mean: 4.43,
  prior_chinese_mean: 4.31,
  scale_offset_zh: 0.20,
  max_w_zh: 0.58,
  zh_half_saturation: 55,
  crowd_cap: 5000,
  crowd_bonus_max: 0.42,
  divergence_threshold: 0.35,
  divergence_slope: 1.35,
  hang_score_min: 8.95,
  hang_cn_reviews_min: 10,
  top_score_min: 8.25,
  upper_score_min: 7.45,
  lawanle_score_max: 6.20,
  lawanle_min_complaints: 3,
  lawanle_min_share: 0.25,
};

/**
 * IMDb-style Bayesian Weighted Rating.
 */
export function bayesianWeightedRating(rating, count, priorMean, priorWeight) {
  if (!Number.isFinite(rating) || rating <= 0 || count <= 0) return priorMean;
  return (count / (count + priorWeight)) * rating + (priorWeight / (count + priorWeight)) * priorMean;
}

/**
 * Wilson Score 95% Lower Bound mapped from a 1–5 star rating scale.
 */
export function wilsonLowerBoundStars(rating, count, z = V62_CONFIG.wilson_z) {
  if (!Number.isFinite(rating) || rating <= 0 || count <= 0) return 1.0;
  const p = Math.max(0, Math.min(1, (rating - 1) / 4));
  const z2 = z * z;
  const denom = 1 + z2 / count;
  const center = p + z2 / (2 * count);
  const margin = z * Math.sqrt((p * (1 - p) + z2 / (4 * count)) / count);
  const lb = Math.max(0, (center - margin) / denom);
  return 1 + 4 * lb;
}

/**
 * Compute blended 10-point V6.2 score for a single venue.
 */
export function computeV62Score(input, cfg = V62_CONFIG) {
  const {
    google_rating = null,
    google_review_count = 0,
    chinese_diner_rating = null,
    chinese_review_count = 0,
    taste_sentiment_adj = 0,
  } = input;

  const hasG = typeof google_rating === "number" && google_rating > 0 && google_review_count > 0;
  const hasZh = typeof chinese_diner_rating === "number" && chinese_diner_rating > 0 && chinese_review_count > 0;
  if (!hasG && !hasZh) return { score: 0, divergence_penalty: 0, crowd_bonus: 0 };

  const wrG = hasG ? bayesianWeightedRating(google_rating, google_review_count, cfg.prior_google_mean, cfg.m_g) : cfg.prior_google_mean;
  const lbG = hasG ? wilsonLowerBoundStars(google_rating, google_review_count, cfg.wilson_z) : cfg.prior_google_mean;
  const sG = cfg.bayes_vs_wilson * wrG + (1 - cfg.bayes_vs_wilson) * lbG;

  const alignedZh = hasZh ? Math.min(5.0, chinese_diner_rating + cfg.scale_offset_zh) : cfg.prior_google_mean;
  const wrZh = hasZh ? bayesianWeightedRating(alignedZh, chinese_review_count, cfg.prior_google_mean, cfg.m_zh) : cfg.prior_google_mean;
  const lbZh = hasZh ? wilsonLowerBoundStars(alignedZh, chinese_review_count, cfg.wilson_z) : cfg.prior_google_mean;
  const sZh = cfg.bayes_vs_wilson * wrZh + (1 - cfg.bayes_vs_wilson) * lbZh;

  const wZh = hasZh ? cfg.max_w_zh * (chinese_review_count / (chinese_review_count + cfg.zh_half_saturation)) : 0;
  const fusedStars = hasG ? (1 - wZh) * sG + wZh * sZh : sZh;

  // Uncapped cross-cultural divergence penalty when Chinese diners rate much lower than Google Maps
  let divergencePenalty = 0;
  if (hasG && hasZh) {
    const gap = google_rating - chinese_diner_rating - cfg.divergence_threshold;
    if (gap > 0) {
      const confidence = Math.min(1, chinese_review_count / 12);
      divergencePenalty = gap * cfg.divergence_slope * confidence;
    }
  }

  // Quality-gated log crowd bonus (capped at 5,000 reviews)
  const cappedVol = Math.min(google_review_count, cfg.crowd_cap);
  const qualityGate = fusedStars >= 4.25 && divergencePenalty < 0.25 ? 1 : 0;
  const crowdBonus = qualityGate * cfg.crowd_bonus_max * (Math.log(1 + cappedVol) / Math.log(1 + cfg.crowd_cap));

  // Map 1–5 star composite onto 0–10 FanList scale
  const rawScore = (fusedStars / 5) * 10 + crowdBonus + taste_sentiment_adj - divergencePenalty;
  const score = Number(Math.max(0, Math.min(9.99, rawScore)).toFixed(2));
  return {
    score,
    divergence_penalty: Number(divergencePenalty.toFixed(3)),
    crowd_bonus: Number(crowdBonus.toFixed(3)),
  };
}

/**
 * Assign V6.2 tier according to FanList evidence gates and guardrails.
 */
export function assignV62Tier(params, cfg = V62_CONFIG) {
  const {
    v62_score,
    chinese_review_count = 0,
    total_review_count = 0,
    is_buffet = false,
    westernized_flag = false,
    needs_verification = false,
    explicit_not_tasty_18m = 0,
    taste_review_count = 0,
    low_rating_confirmed = false,
  } = params;

  if (total_review_count <= 0) return "数据不足";
  if (total_review_count < 10 && chinese_review_count < 3) return "待观察";

  const notTastyShare = taste_review_count > 0 ? explicit_not_tasty_18m / taste_review_count : 0;
  if (
    explicit_not_tasty_18m >= cfg.lawanle_min_complaints &&
    notTastyShare >= cfg.lawanle_min_share &&
    low_rating_confirmed &&
    v62_score < cfg.lawanle_score_max
  ) {
    return "拉完了";
  }

  if (
    v62_score >= cfg.hang_score_min &&
    chinese_review_count >= cfg.hang_cn_reviews_min &&
    !is_buffet &&
    !westernized_flag &&
    !needs_verification
  ) {
    return "夯";
  }
  if (v62_score >= cfg.top_score_min) return "顶级";
  if (v62_score >= cfg.upper_score_min) return "人上人";
  return "NPC";
}
