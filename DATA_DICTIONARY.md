# Data Dictionary (FanList V6.2 Open Benchmark)

All files in `data/` are licensed under **CC BY 4.0** by **FanList / 饭单 (https://fandan.app)**.  
They contain **zero raw third-party review text** and **zero third-party photo URLs**.

---

## 1. `data/rankings-v62.json` & `data/rankings-v62.csv` (1,034 rows)

Schema formally validated by `data/schema.json` (JSON Schema 2020-12).

| Field | Type | Description |
|---|---|---|
| `rank` | integer | Global rank (1–1,034) sorted by `v62_score` desc, then review volume |
| `slug` | string | Unique operational venue identifier |
| `brand_key` | string | Canonical brand slug grouping multi-branch outlets |
| `name` | string | Public restaurant name |
| `name_zh` | string \| null | Chinese restaurant name when applicable |
| `arrondissement` | string | Paris arrondissement (`1区`–`20区`) or Greater Paris suburb |
| `cuisine` | string | One of 19 regional Chinese cuisine categories |
| `dish_subcategories` | string[] / semicolon-CSV | Dish-level specialty tags |
| `dining_format` | string | Format classification (`sit_down`, `fast_casual`, `tea_bakery`, etc.) |
| `v62_score` | number (0–10) | FanList V6.2 composite taste-first score |
| `tier` | enum | One of `夯`, `顶级`, `人上人`, `NPC`, `待观察`, `拉完了`, `数据不足` |
| `google_rating` | number \| null | Aggregate Google Maps star rating (1.0–5.0) |
| `chinese_diner_rating` | number \| null | Aggregate Chinese-diner star rating (1.0–5.0) |
| `chinese_review_count` | integer | Combined Chinese-community + detected Chinese-diner review count |
| `total_review_count` | integer | Total combined review volume |
| `divergence_index` | number \| null | `chinese_diner_rating - google_rating` (negative = tourist/Westernized inflation) |
| `westernized_flag` | boolean | Flagged for strong Westernized/tourist divergence |
| `is_hidden_gem` | boolean | Member of the Hidden Gems companion board (<180 reviews, high taste) |
| `pending_chinese_verification` | boolean | High Google rating/volume awaiting Chinese-diner verification |
| `fandan_url` | URI | Canonical brand page on `https://fandan.app` |

---

## 2. `data/dish-boards.csv` (99 rows across 8 published boards)

Columns: `dish_board_slug`, `dish_board_name`, `parent_cuisine_slug`, `board_rank`, `brand_key`, `name`, `arrondissement`, `v62_score`, `tier`, `fandan_url`.

## 3. `data/districts.csv`

Columns: `arrondissement`, `venue_count`, `brand_count`, `avg_google_rating`, `avg_v62_score`, `top_1_brand`, `top_1_score`, `top_1_url`.

## 4. `data/cuisines.csv` (19 regional Chinese cuisines)

Columns: `cuisine`, `brand_count`, `venue_count`, `avg_google_rating`, `avg_chinese_rating`, `avg_v62_score`, `top_1_brand`, `top_1_score`, `top_1_url`.

## 5. `data/divergence.csv` (194 high-divergence brands, |Δ| ≥ 0.8★)

Columns: `brand_key`, `name`, `cuisine`, `arrondissement`, `google_rating`, `chinese_rating`, `delta_zh_minus_g`, `v62_score`, `fandan_url`.

## 6. `data/summary.json`

Top-level machine-readable manifest containing `corpus`, `stabilityValidation`, `ratingSummary`, `hangTierBrands`, `dishBoards`, and canonical `dataFiles` URLs.
