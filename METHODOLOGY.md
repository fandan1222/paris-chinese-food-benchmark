# FanList V6.3 Analytical Framework & Quantitative Specification

**Canonical Web Reference:** [https://fandan.app/methodology/](https://fandan.app/methodology/) (ZH) · [EN](https://fandan.app/en/methodology/) · [FR](https://fandan.app/fr/methodology/)  
**Version:** `6.3.0` · **Updated:** `2026-12-22`

---

## 1. Architecture Overview (4-Stage Pipeline)

FanList V6.3 is designed to answer a single question for Greater Paris Chinese dining: **"How good does the food actually taste to experienced Chinese diners, at scale?"**

1. **Stage 1 — Trilingual Chinese-Diner Signal Detection:** Identifies Chinese-diner reviews across Chinese-script text (4,243 reviews) and English/French reviews authored by Chinese diners (203 reviews), totaling **4,446 Chinese-diner reviews** out of **9,752 cleaned reviews** across **1,035 active venues**.
2. **Stage 2 — Clause-Level Taste-Only Anti-Noise Filtering:** Splits ZH/FR/EN review text into clauses and strips non-taste dimensions (service, ambience/decor, queue/wait times, portion size) from taste adjustments, highlight badges, and low-tier triggers.
3. **Stage 3 — Bayesian Shrinkage, Wilson Lower Bound & Divergence Calibration:** Combines Google Maps and Chinese-diner rating channels with volume-aware shrinkage, cross-scale alignment, uncapped cross-cultural divergence penalties, and quality-gated crowd validation.
4. **Stage 4 — Perturbation & Stability Validation:** Audits ranking robustness via Leave-One-Out (LOO) and non-parametric Bootstrap resampling.

---

## 2. Mathematical Specification

### 2.1 IMDb Bayesian Weighted Rating (Shrinkage)

For each rating channel $k \in \{g, zh\}$ (Google Maps and Chinese-diner), raw mean rating $R_k$ with effective review volume $v_k$ is shrunk toward the global channel prior $C_k$:

$$
\text{WR}_k = \frac{v_k}{v_k + m_k} R_k + \frac{m_k}{v_k + m_k} C_k
$$

- Prior pseudocounts: $m_g = 250$ (calibrated near Greater Paris median Google volume) and $m_{zh} = 35$.
- Multi-branch discount: For multi-location brands, the flagship branch contributes 100% of its volume while additional branches contribute at `extra_branch_weight = 0.15`, preventing chains from inflating scores merely via branch count.

### 2.2 Wilson Score 95% Lower Bound

To reward high-volume consistency over small-sample lucky streaks, each channel rating is mapped to a positive-rate proportion $p_k \in [0, 1]$ and evaluated at its 95% Wilson lower bound ($z = 1.96$):

$$
\text{LB}_k = \frac{\hat{p}_k + \frac{z^2}{2 n_k} - z \sqrt{\frac{\hat{p}_k(1 - \hat{p}_k) + \frac{z^2}{4 n_k}}{n_k}}}{1 + \frac{z^2}{n_k}}
$$

Each channel's robust score blends Bayesian WR and Wilson LB at **60% / 40%**:

$$
S_k = 0.60 \cdot \text{WR}_k + 0.40 \cdot (1 + 4 \cdot \text{LB}_k)
$$

### 2.3 Cross-Scale Mean Alignment & Channel Fusion

Across 756 paired brands in Greater Paris, Chinese diners grade systematically stricter than general Google Maps reviewers (mean $4.31\star$ vs $4.43\star$, ~0.20★ stricter on paired venues). Before fusion, the Chinese-diner channel is aligned by $\Delta_{\text{scale}} = C_g - C_{zh}$ so stricter Chinese grading does not artificially penalize authentic venues.

The Chinese-diner channel weight $w_{zh}$ saturates smoothly with effective Chinese review volume $n_{zh}$:

$$
w_{zh} = w_{\max} \cdot \frac{n_{zh}}{n_{zh} + n_{0.5}}, \quad w_{\max} = 0.58, \; n_{0.5} = 55
$$

### 2.4 Uncapped Cross-Cultural Divergence Penalty

When a venue's Chinese-diner mean rating trails its Google Maps rating beyond natural scale offset, an **uncapped divergence penalty** is applied using the venue/brand's full Chinese review pool (preventing large chains from masking Chinese dissatisfaction behind branch volume):

$$
\text{Penalty}_{\text{div}} = \max\bigl(0,\; (R_g - R_{zh} - 0.35)\bigr) \cdot \lambda_{\text{div}} \cdot \min\Bigl(1, \frac{n_{zh,\text{raw}}}{12}\Bigr)
$$

### 2.5 Quality-Gated Log Crowd Bonus

To distinguish enduring Paris institutions from tiny sample ties without letting mass-market tourist traps dominate, a log-scaled crowd bonus is applied only above the quality floor and capped at $N_{\text{cap}} = 5{,}000$ reviews:

$$
B_{\text{crowd}} = \beta \cdot \frac{\ln(1 + \min(v_g, 5000))}{\ln(1 + 5000)} \cdot \mathbb{I}(\text{quality gate passed})
$$

---

## 3. Taste-Only Anti-Noise Rules

In `algorithm/taste_noise_filter.mjs`, every review is split into clause units across Chinese, French, and English:
- **Excluded Noise Clauses:** service/staff attitude, interior decor/atmosphere, queue/waiting time, portion size/generosity. Positive or negative mentions of these dimensions contribute **0** to taste sentiment and never trigger low-tier badges.
- **Included Taste Clauses:** flavor balance, wok hei (锅气), broth depth, spice authenticity, ingredient freshness, noodle/dough texture, explicit taste defects (e.g., bland, overly sweet/Westernized, stale, inedible).

---

## 4. Tier Thresholds & Guardrails

| Tier | Score / Evidence Rule | Active Brands (Venues) |
|---|---|---:|
| **夯** | V6.3 ≥ 8.95 **AND** ≥10 verified Chinese-diner reviews (or ≥12 combined ≥4.35★) **AND** non-buffet **AND** non-westernized | 12 (12) |
| **顶级** | 8.25 – 8.94 (or ≥8.95 lacking Chinese-diner evidence gate) | 140 (172) |
| **人上人** | 7.45 – 8.24 (also ceiling for `needs_verification`: 15 brands / 16 venues — `高分待核验` for ≥4.95★ anomalies, `口碑待核验` for non-4.95★ XHS-flagged venues) | 271 (287) |
| **NPC** | Standard operational performance below 7.45 | 489 (545) |
| **待观察** | Neutral tier for thin-sample venues lacking sufficient volume | 11 (11) |
| **拉完了** | **Branch-isolated:** ≥3 independent ≤3★ explicit "not tasty" reviews within 18 months on a single branch, ≥25% of taste reviews, low overall rating confirmation, and V6.3 < 6.20 (3 venues across 3 distinct brands: 2 single-branch + 1 branch-isolated) | 2 (3) |
| **数据不足** | Insufficient structured rating metadata | 5 (5) |

---

## 5. Stability Audit Results

- **Leave-One-Out (LOO):** Spearman $\rho = 0.9928$, tier agreement $= 98.13\%$.
- **Bootstrap Resampling:** Spearman $\rho = 0.8550$, tier agreement $= 93.87\%$.

---

## V6.3 Multi-Source Credibility Weighting & Bounded Community Signal

Starting in **V6.3 (2026-12-22)**, every review $i$ carries a multiplicative credibility weight before entering the Chinese-diner rating average and taste sentiment calculation:

$$
w_{\text{cred}}(i) = w_{\text{time}}(i) \times w_{\text{depth}}(i) \times w_{\text{anti-shill}}(i)
$$

1. **Time Decay ($w_{\text{time}}$):** Reviews within 0–3 months receive full weight ($1.00$); after month 3, older reviews decay with a 12-month half-life (reaching $0.50$ at ~15 months), floored at $0.15$: $w_{\text{time}} = \max(0.15, 0.5^{(m - 3)/12})$.
2. **Depth / Informativeness ($w_{\text{depth}}$):** Generic short reviews ($\le 15$ chars without dish mentions) drop to $0.40$; detailed taste/dish reviews scale up to $1.80$.
3. **Anti-Shill & Burst Guard ($w_{\text{anti-shill}}$):** Explicit check-in/review-reward text drops to $0.10$; short-window shallow 5-star bursts drop to $0.20$ with a $-0.15$ brand penalty.
4. **Recency Drift ($\Delta_{\text{drift}}$):** When weighted last-12-month reviews diverge sharply from a venue's historical Google mean, a bounded drift correction ($[-0.30, +0.20]$) reflects recent kitchen improvement or decline.
5. **Bounded Xiaohongshu Comment-Only Modifier ($\Delta_{\text{xhs}} \in [-0.35, +0.35]$):** Because main notes often carry sponsored/promotional noise, note-only mentions with zero analyzed comment threads receive strictly $0.00$. Only cleaned organic comment-section consensus contributes a confidence-shrunk bounded modifier, and multi-user marketing/avoid warnings on high-Google-score venues with thin Chinese-community evidence trigger the neutral `needs_verification` cap (`高分待核验` when Google ≥ 4.95★; `口碑待核验` when Google < 4.95★).
6. **Uncapped Cross-Cultural Divergence Protection:** Divergence detection uses $\max(n_{gzh,\text{eff}}, n_{gzh,\text{raw}})$ so expiring older negative reviews cannot mask a persistent Google-vs-Chinese rating gap.
