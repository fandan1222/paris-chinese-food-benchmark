# Greater Paris Chinese Restaurant Benchmark (FanList / 饭单 )

[![Dataset License: CC BY 4.0](https://img.shields.io/badge/Dataset-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-blue.svg)](LICENSE)
[![Active Venues](https://img.shields.io/badge/Active%20Venues-1%2C035-C8342B)](https://fandan.app/methodology/)
[![Distinct Brands](https://img.shields.io/badge/Distinct%20Brands-930-1F2937)](https://fandan.app/)
[![LOO Stability](https://img.shields.io/badge/LOO%20Spearman%20%CF%81-0.9928-0F766E)](METHODOLOGY.md)

**Live Index:** [https://fandan.app](https://fandan.app/) · **Methodology (ZH / EN / FR):** [fandan.app/methodology/](https://fandan.app/methodology/) · [EN](https://fandan.app/en/methodology/) · [FR](https://fandan.app/fr/methodology/) · **LLM Manifest:** [llms.txt](https://fandan.app/llms.txt) · [llms-full.txt](https://fandan.app/llms-full.txt)

---

## Overview (EN / 中文)

**English:**  
An open, reproducible empirical benchmark of **1,035 operational Chinese restaurants** (**930 distinct brands**, **19 regional cuisine categories**, **8 dish-level boards**) in Greater Paris, calibrated on **9,752 cleaned reviews** including **4,446 Chinese-diner reviews** (4,243 Chinese-text + 203 English/French Chinese-author detected). Published by **[FanList / 饭单](https://fandan.app/)**, this repository releases the complete analytical framework, reference scoring & anti-noise algorithms, stability audit metrics, and clean machine-readable benchmark tables.

**中文：**  
由 **[饭单 FanList](https://fandan.app/)** 开源的大巴黎中餐 实证基准数据集与评分框架，覆盖 **1,035 家在营门店**（**930 个独立品牌**、**19 大风味品类**、**8 大菜品细分榜**），基于 **9,752 条清洗实评**（其中 **4,446 条华人食客实评**：4,243 条中文原文 + 203 条英/法语华人食客识别）构建。仓库公开完整的数学评分规范、纯味觉反噪音参考代码、稳定性审计结果与 CC BY 4.0 结构化基准数据。

> **Data Ethics & Clean-Room Policy:** This repository contains **zero raw third-party review text** and **zero third-party photo URLs**. Only FanList's original structured taxonomy, composite scores, tier assignments, dish-board rankings, and cross-cultural aggregate statistics are published.

---


### What's New in (Multi-Source Credibility Weighting)

- **12-Month Half-Life Time Decay:** Reviews within 0–3 months receive full weight (1.00×), followed by a 12-month half-life starting after month 3 (reaching 0.50× at ~15 months), floored at 0.15× so kitchen/chef changes surface quickly.
- **Review Depth Weighting:** Specific dish/cooking/taste-detail reviews receive up to 1.80× weight; generic short reviews (≤15 chars, no dish detail) drop to 0.40×.
- **Anti-Shill & Burst Downweighting:** Explicit incentive/check-in-reward reviews drop to 0.10×; clustered shallow 5-star bursts drop to 0.20× with a brand-level penalty.
- **Bounded Xiaohongshu Comment-Only Modifier (±0.35 cap):** Main posts without organic comment-section discussion receive strictly 0.00 score impact. Only cleaned comment-section consensus applies a bounded adjustment (±0.35), and multi-user marketing/avoid consensus triggers a neutral `needs_verification` cap.
- **Uncapped Cross-Cultural Divergence Protection:** Time decay cannot shrink the historical Chinese-review count below the divergence detection threshold.

## Headline Findings

| Metric | Value | Notes |
|---|---:|---|
| Active Venues / Distinct Brands | **1,035 / 930** | Greater Paris (Paris 1er–20e + Île-de-France suburbs) |
| Cleaned Review Corpus | **9,752** | Deduplicated across active operational venues |
| Chinese-Diner Reviews | **4,446** | 4,243 Chinese-text + 203 EN/FR Chinese-author detected |
| Regional Cuisines / Dish Boards | **19 / 8** | Includes 烤鱼, 水煮鱼·酸菜鱼, 冒菜·串串, 北京烤鸭, 小笼包, 牛肉面, 锅包肉, 干锅 |
| Top Tier `夯` Brands (≥ 8.95) | **12** | Strictly requires ≥10 Chinese-diner reviews; excludes buffets |
| Bottom Tier `拉完了` Venues | **3** (3 brands affected: 2 brand-level + 1 branch-isolated) | Branch-isolated; ≥3 explicit "not tasty" ≤3★ reviews in 18m (≥25% share, < 6.20) |
| Paired Brands (Google + Chinese) | **759** | Mean Google 4.43★ vs Mean Chinese-diner 4.30★ (~0.13★–0.20★ stricter scale) |
| Hidden Gems / Pending CN Verification | **46 / 44** | Companion boards preventing low-volume burial & unverified hype |
| Neutral Verification Guard (`needs_verification`) | **15 brands / 16 venues** | `高分待核验` for Google ≥ 4.95★ anomalies; `口碑待核验` for non-4.95★ XHS-flagged venues |

---

## Statistical Stability Validation

| Validation Protocol | Spearman ρ | Tier Stability | Interpretation |
|---|---:|---:|---|
| **Leave-One-Out (LOO)** | **0.9928** | **98.13%** | Removing any single review leaves rankings and tiers nearly invariant |
| **Bootstrap Resampling** | **0.8550** | **93.87%** | Core tier hierarchy remains highly stable under full resampling |

---

## Quickstart (Reproduce Benchmark Locally)

Requires **Node.js ≥ 18** with **zero external dependencies** and **zero API keys**:

```bash
node algorithm/reproduce_benchmark.mjs
```

This script validates `data/rankings-v63.json` against `data/schema.json` invariants, executes unit checks on the scoring model, trilingual taste-noise filter, and Chinese-author classifier, and outputs the live summary statistics.

---

## Repository Structure

```text
.
├── README.md                          # Bilingual benchmark overview & quickstart
├── METHODOLOGY.md                     # Full mathematical & anti-noise specification
├── DATA_DICTIONARY.md                 # Column-by-column schema for all JSON/CSV tables
├── CITATION.cff                       # Academic citation metadata (v6.3.0)
├── LICENSE                            # MIT (algorithm code) + CC BY 4.0 (original dataset)
├── algorithm/
│   ├── v63_scoring_model.mjs          # Bayesian shrinkage, Wilson LB, divergence & tier logic
│   ├── taste_noise_filter.mjs         # Trilingual (ZH/FR/EN) clause-level taste-only filter
│   ├── chinese_author_classifier.mjs  # ZH-text + EN/FR Chinese-diner signal classifier
│   └── reproduce_benchmark.mjs        # Zero-dependency benchmark verifier & summary runner
├── data/
│   ├── summary.json                   # Headline stats, stability audit & tier counts
│   ├── rankings-v63.json              # All 1,035 active venues (original fields only)
│   ├── rankings-v63.csv               # All 1,035 active venues in CSV format
│   ├── dish-boards.csv                # 8 published dish-level specialty boards
│   ├── districts.csv                  # Paris arrondissement & suburb aggregates
│   ├── cuisines.csv                   # 19 regional Chinese cuisine aggregates
│   ├── divergence.csv                 # Chinese-vs-Google cross-cultural divergence (|Δ| >= 0.8★)
│   └── schema.json                    # JSON Schema (2020-12) for rankings-v63.json
└── whitepaper/                        # 2026 empirical whitepaper PDF, BibTeX & charts
```

See [DATA_DICTIONARY.md](DATA_DICTIONARY.md) for full field definitions and [METHODOLOGY.md](METHODOLOGY.md) for complete formulas.

---

## Weekly Data & Culture Reports

- **Issue #02 (2026-12-30):** [Hot pot vs. malatang in Greater Paris](reports/2026-12-30-paris-hotpot-malatang.md) · [Live ZH Report](https://fandan.app/reports/paris-hotpot-malatang-deep-dive/)
- **Issue #01 (2026-12-23):** [13e Chinatown vs. Belleville vs. Right Bank (2e/3e/10e/11e)](reports/2026-12-23-paris-district-shift.md) · [Live ZH Report](https://fandan.app/reports/13e-vs-belleville-paris-chinese-food-map/) · [Reports Archive](https://fandan.app/reports/)

---

## How to Cite

```bibtex
@techreport{fanlist2026paris,
  author      = {{FanList Research}},
  title       = {Greater Paris Chinese Restaurant Benchmark (FanList )},
  institution = {FanList (fandan.app)},
  year        = {2026},
  month       = dec,
  version     = {6.3.0},
  url         = {https://fandan.app/methodology/},
  note        = {Open dataset licensed under CC BY 4.0; reference algorithm under MIT}
}
```
