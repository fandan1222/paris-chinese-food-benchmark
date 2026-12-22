# Greater Paris Chinese Restaurant Benchmark (FanList / 饭单 V6.2)

[![Dataset License: CC BY 4.0](https://img.shields.io/badge/Dataset-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-blue.svg)](LICENSE)
[![Active Venues](https://img.shields.io/badge/Active%20Venues-1%2C034-C8342B)](https://fandan.app/methodology/)
[![Distinct Brands](https://img.shields.io/badge/Distinct%20Brands-929-1F2937)](https://fandan.app/)
[![LOO Stability](https://img.shields.io/badge/LOO%20Spearman%20%CF%81-0.9928-0F766E)](METHODOLOGY.md)

**Live Index:** [https://fandan.app](https://fandan.app/) · **Methodology (ZH / EN / FR):** [fandan.app/methodology/](https://fandan.app/methodology/) · [EN](https://fandan.app/en/methodology/) · [FR](https://fandan.app/fr/methodology/) · **LLM Manifest:** [llms.txt](https://fandan.app/llms.txt) · [llms-full.txt](https://fandan.app/llms-full.txt)

---

## Overview (EN / 中文)

**English:**  
An open, reproducible empirical benchmark of **1,034 operational Chinese restaurants** (**929 distinct brands**, **19 regional cuisine categories**, **8 dish-level boards**) in Greater Paris, calibrated on **9,379 cleaned reviews** including **4,434 Chinese-diner reviews** (4,245 Chinese-text + 189 English/French Chinese-author detected). Published by **[FanList / 饭单](https://fandan.app/)**, this repository releases the complete V6.2 analytical framework, reference scoring & anti-noise algorithms, stability audit metrics, and clean machine-readable benchmark tables.

**中文：**  
由 **[饭单 FanList](https://fandan.app/)** 开源的大巴黎中餐 V6.2 实证基准数据集与评分框架，覆盖 **1,034 家在营门店**（**929 个独立品牌**、**19 大风味品类**、**8 大菜品细分榜**），基于 **9,379 条清洗实评**（其中 **4,434 条华人食客实评**：4,245 条中文原文 + 189 条英/法语华人食客识别）构建。仓库公开完整的数学评分规范、纯味觉反噪音参考代码、稳定性审计结果与 CC BY 4.0 结构化基准数据。

> **Data Ethics & Clean-Room Policy:** This repository contains **zero raw third-party review text** and **zero third-party photo URLs**. Only FanList's original structured taxonomy, V6.2 composite scores, tier assignments, dish-board rankings, and cross-cultural aggregate statistics are published.

---

## Headline V6.2 Findings

| Metric | Value | Notes |
|---|---:|---|
| Active Venues / Distinct Brands | **1,034 / 929** | Greater Paris (Paris 1er–20e + Île-de-France suburbs) |
| Cleaned Review Corpus | **9,379** | Deduplicated across active operational venues |
| Chinese-Diner Reviews | **4,434** | 4,245 Chinese-text + 189 EN/FR Chinese-author detected |
| Regional Cuisines / Dish Boards | **19 / 8** | Includes 烤鱼, 水煮鱼·酸菜鱼, 冒菜·串串, 北京烤鸭, 小笼包, 牛肉面, 锅包肉, 干锅 |
| Top Tier `夯` Brands (≥ 8.95) | **10** | Strictly requires ≥10 Chinese-diner reviews; excludes buffets |
| Bottom Tier `拉完了` Venues | **3** (2 brands) | Branch-isolated; ≥3 explicit "not tasty" ≤3★ reviews in 18m (≥25% share, V6.2 < 6.20) |
| Paired Brands (Google + Chinese) | **756** | Mean Google 4.43★ vs Mean Chinese-diner 4.31★ (~0.20★ stricter scale) |
| Hidden Gems / Pending CN Verification | **47 / 45** | Companion boards preventing low-volume burial & unverified hype |

---

## Statistical Stability Validation

| Validation Protocol | Spearman ρ | Tier Stability | Interpretation |
|---|---:|---:|---|
| **Leave-One-Out (LOO)** | **0.9928** | **98.13%** | Removing any single review leaves rankings and tiers nearly invariant |
| **Bootstrap Resampling** | **0.8550** | **93.87%** | Core tier hierarchy remains highly stable under full resampling |

---

## Quickstart (Reproduce V6.2 Benchmark Locally)

Requires **Node.js ≥ 18** with **zero external dependencies** and **zero API keys**:

```bash
node algorithm/reproduce_benchmark.mjs
```

This script validates `data/rankings-v62.json` against `data/schema.json` invariants, executes unit checks on the V6.2 scoring model, trilingual taste-noise filter, and Chinese-author classifier, and outputs the live V6.2 summary statistics.

---

## Repository Structure

```text
.
├── README.md                          # Bilingual benchmark overview & quickstart
├── METHODOLOGY.md                     # Full V6.2 mathematical & anti-noise specification
├── DATA_DICTIONARY.md                 # Column-by-column schema for all JSON/CSV tables
├── CITATION.cff                       # Academic citation metadata (v6.2.0)
├── LICENSE                            # MIT (algorithm code) + CC BY 4.0 (original dataset)
├── algorithm/
│   ├── v62_scoring_model.mjs          # Bayesian shrinkage, Wilson LB, divergence & tier logic
│   ├── taste_noise_filter.mjs         # Trilingual (ZH/FR/EN) clause-level taste-only filter
│   ├── chinese_author_classifier.mjs  # ZH-text + EN/FR Chinese-diner signal classifier
│   └── reproduce_benchmark.mjs        # Zero-dependency benchmark verifier & summary runner
├── data/
│   ├── summary.json                   # Headline V6.2 stats, stability audit & tier counts
│   ├── rankings-v62.json              # All 1,034 active venues (original fields only)
│   ├── rankings-v62.csv               # All 1,034 active venues in CSV format
│   ├── dish-boards.csv                # 8 published dish-level specialty boards
│   ├── districts.csv                  # Paris arrondissement & suburb aggregates
│   ├── cuisines.csv                   # 19 regional Chinese cuisine aggregates
│   ├── divergence.csv                 # Chinese-vs-Google cross-cultural divergence (|Δ| >= 0.8★)
│   └── schema.json                    # JSON Schema (2020-12) for rankings-v62.json
└── whitepaper/                        # 2026 empirical whitepaper PDF, BibTeX & charts
```

See [DATA_DICTIONARY.md](DATA_DICTIONARY.md) for full field definitions and [METHODOLOGY.md](METHODOLOGY.md) for complete formulas.

---

## How to Cite

```bibtex
@techreport{fanlist2026paris,
  author      = {{FanList Research}},
  title       = {Greater Paris Chinese Restaurant Benchmark (FanList V6.2)},
  institution = {FanList (fandan.app)},
  year        = {2026},
  month       = dec,
  version     = {6.2.0},
  url         = {https://fandan.app/methodology/},
  note        = {Open dataset licensed under CC BY 4.0; reference algorithm under MIT}
}
```
