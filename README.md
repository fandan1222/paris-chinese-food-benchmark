# 2026 Paris Chinese Restaurant Benchmark (Open Dataset) · 2026 巴黎中餐对比基准数据集

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Venues Indexed](https://img.shields.io/badge/Operational%20Venues-1129-C8342B)](https://fandan.app/reports/paris-chinese-food-2026/)
[![Distinct Brands](https://img.shields.io/badge/Distinct%20Brands-1021-1F2937)](https://fandan.app/)
[![Cuisine Tracks](https://img.shields.io/badge/Cuisine%20Tracks-12-0F766E)](https://fandan.app/guides/)
[![Updated](https://img.shields.io/badge/Updated-2026-12-21-2563EB)](https://fandan.app/reports/paris-chinese-food-2026/)

**Canonical Interactive Report & Live Database:** [https://fandan.app/reports/paris-chinese-food-2026/](https://fandan.app/reports/paris-chinese-food-2026/)  
**LLM-Readable Manifest:** [https://fandan.app/llms.txt](https://fandan.app/llms.txt) · [https://fandan.app/llms-full.txt](https://fandan.app/llms-full.txt)

---

## Overview (EN / ZH / FR)

- **English:** An open, reproducible 2026 empirical benchmark of **1129 operational Chinese restaurant venues** (collapsed into **1021 distinct brands** across **12 cuisine tracks**) in Paris and Île-de-France, compiled by **[FanList (饭单)](https://fandan.app/)**. It measures the divergence between general **Google Maps ratings** and **Chinese diner consensus ratings** (65% Chinese Diner Consensus + 35% Google Maps weighting).
- **中文：** 由 **[饭单 FanList](https://fandan.app/)** 整理的 2026 大巴黎在营中餐开放基准数据集，覆盖 **1129 家在营门店 / 1021 个独立品牌 / 12 大细分赛道**，首次系统量化巴黎 Google Maps 4.5★+ 网红店与华人食客实评的真实落差，全部汇总数据以 CC BY 4.0 协议开放研究与引用。
- **Français :** Benchmark ouvert 2026 portant sur **1129 restaurants chinois actifs** (**1021 enseignes**, **12 catégories culinaires**) à Paris et en Île-de-France, publié par **[FanList (饭单)](https://fandan.app/)**. L'étude compare objectivement les notes **Google Maps** et le **consensus de la clientèle chinoise**.

---

## Executive Key Findings (2026-12-21)

- **Total Operational Coverage:** 1129 venues / 1021 distinct brands across Paris 1e–20e and Île-de-France suburbs (92, 93, 94, 77).
- **Dual-Source Matched Sample:** 791 brands carry both weighted Google Maps ratings and Chinese diner consensus scores.
- **Median Scores:** Google Maps median **4.5★** (mean 4.42★) vs. Chinese diner median **4.6★** (mean 4.33★); FanList composite median **8.2 / 10**.
- **Top 5 Paris Arrondissements by Venue Count:** **Paris 9e** (94 venues), **Paris 13e** (84 venues), **Paris 11e** (77 venues), **Paris 3e** (65 venues), **Paris 2e** (57 venues) — Paris 9e (Opéra / Grands Boulevards) now exceeds Paris 13e Chinatown in raw venue count.
- **Top 5 Paris Arrondissements by Avg Chinese Diner Score (≥10 brands):** **Paris 15e** (4.7★), **Paris 6e** (4.45★), **Paris 9e** (4.44★), **Paris 18e** (4.43★), **Paris 16e** (4.42★).
- **Rating Divergence:** **74** high-volume brands (Google ≥4.5★, ≥500 Google reviews, ≥3 Chinese diner samples) exhibit a positive Google-minus-Chinese gap of ≥0.40★; conversely, **202** non-westernized brands score higher with Chinese diners (≥4.4★) than on Google Maps.

---

## Table 1: Google Maps 4.5★+ Tourist Traps vs. Chinese Diner Reality (Top 15)

*Filter: Google rating ≥ 4.5★, Google reviews ≥ 500, Chinese diner samples ≥ 3, Gap (Google − Chinese) ≥ 0.40★.*

| # | Brand | District | Track | Google Rating (Reviews) | Chinese Diner Rating (Samples) | Gap (G − ZH) | FanList Tier |
|---|---|---|---|---:|---:|---:|---|
| 1 | [21克小笼包 · 21G Dumpling](https://fandan.app/r/21g-dumpling/) | 11区 | 包子·饺子·生煎小吃 | 4.50★ (2,810) | 1.40★ (5) | **+3.10★** | 拉完了 (6.6) |
| 2 | [Petit Bao](https://fandan.app/r/petit-bao/) | 11区 | 包子·饺子·生煎小吃 | 4.78★ (23,529) | 2.95★ (21) | **+1.83★** | 拉完了 (6.9) |
| 3 | [割肉丝包 · Gros Bao](https://fandan.app/r/gros-bao/) | 10区 | 包子·饺子·生煎小吃 | 4.80★ (11,124) | 3.00★ (5) | **+1.80★** | 拉完了 (6.8) |
| 4 | [Gong Cha 贡茶](https://fandan.app/r/gong-cha/) | 13区 | 奶茶·甜品·烘焙 | 4.64★ (2,669) | 2.89★ (9) | **+1.75★** | 人上人 (8.8) |
| 5 | [Mr Chow](https://fandan.app/r/mr-chow/) | 14区 | 面馆·粉面 | 4.70★ (2,005) | 3.00★ (3) | **+1.70★** | NPC (8.1) |
| 6 | [Xiang Piao Piao](https://fandan.app/r/xiang-piao-piao/) | 17区 | 西北·新疆菜 | 4.60★ (655) | 3.00★ (5) | **+1.60★** | 拉完了 (7.7) |
| 7 | [Voyage Gourmand](https://fandan.app/r/voyage-gourmand/) | 3区 | 综合家常中餐 | 4.70★ (685) | 3.20★ (5) | **+1.50★** | 人上人 (8.0) |
| 8 | [Les Petites Cocottes de Mian Fan](https://fandan.app/r/les-petites-cocottes-de-mian-fan/) | 9区 | 综合家常中餐 | 4.80★ (2,975) | 3.40★ (5) | **+1.40★** | 人上人 (8.3) |
| 9 | [Yibol](https://fandan.app/r/yibol/) | 6区 | 面馆·粉面 | 4.80★ (1,155) | 3.40★ (5) | **+1.40★** | NPC (8.2) |
| 10 | [TranTranZai](https://fandan.app/r/trantranzai/) | 1区 | 面馆·粉面 | 4.61★ (22,080) | 3.23★ (13) | **+1.38★** | 拉完了 (8.0) |
| 11 | [Tiger Sugar 老虎堂](https://fandan.app/r/tiger-sugar/) | 2区 | 奶茶·甜品·烘焙 | 4.70★ (4,266) | 3.40★ (5) | **+1.30★** | NPC (8.2) |
| 12 | [Le Palais du Bonheur](https://fandan.app/r/le-palais-du-bonheur/) | 16区 | 综合家常中餐 | 4.70★ (2,691) | 3.40★ (5) | **+1.30★** | 人上人 (8.2) |
| 13 | [Xing Fu Tang 幸福堂](https://fandan.app/r/xing-fu-tang/) | 3区 | 奶茶·甜品·烘焙 | 4.64★ (17,344) | 3.41★ (34) | **+1.23★** | NPC (8.3) |
| 14 | [Bao nan](https://fandan.app/r/bao-nan/) | 9区 | 包子·饺子·生煎小吃 | 4.80★ (10,312) | 3.60★ (5) | **+1.20★** | NPC (7.9) |
| 15 | [Bolo Bolo - Restaurant HongKongais Paris](https://fandan.app/r/bolo-bolo-restaurant-hongkongais-paris/) | 2区 | 粤菜·点心·烧腊 | 4.60★ (2,221) | 3.40★ (5) | **+1.20★** | 人上人 (8.0) |

---

## Table 2: Hidden Gems Rated Higher by Chinese Diners than Google (Top 12)

*Filter: Chinese diner rating ≥ 4.4★ (≥5 samples), not westernized-flagged, Google reviews ≥ 150, FanList score ≥ 8.0, Chinese > Google.*

| # | Brand | District | Track | Google Rating (Reviews) | Chinese Diner Rating (Samples) | Diff (ZH − G) | FanList Score |
|---|---|---|---|---:|---:|---:|---:|
| 1 | [蜀园川菜 · Au Piment du Centre](https://fandan.app/r/au-piment-du-centre/) | 4区 | 川菜·湘菜 | 4.00★ (1,421) | 5.00★ (5) | **+1.00★** | 8.3 |
| 2 | [古味成都MaisonDeChengdu · Maison de Chengdu](https://fandan.app/r/maison-de-chengdu/) | 3区 | 川菜·湘菜 | 4.20★ (583) | 5.00★ (5) | **+0.80★** | 8.1 |
| 3 | [Ravioli Folie](https://fandan.app/r/ravioli-folie/) | 8区 | 包子·饺子·生煎小吃 | 4.20★ (428) | 5.00★ (5) | **+0.80★** | 8.1 |
| 4 | [串意无限](https://fandan.app/r/venue-2/) | 10区 | 火锅·串串 | 4.20★ (282) | 5.00★ (5) | **+0.80★** | 8.1 |
| 5 | [Royal Clichy](https://fandan.app/r/royal-clichy/) | 92 Clichy | 综合家常中餐 | 4.20★ (168) | 5.00★ (5) | **+0.80★** | 8.1 |
| 6 | [Village Tao Tao](https://fandan.app/r/village-tao-tao/) | 13区 | 粤菜·点心·烧腊 | 4.24★ (1,855) | 5.00★ (5) | **+0.76★** | 8.8 |
| 7 | [强记茶餐厅 · Qiang Ji Cha Canting](https://fandan.app/r/qiang-ji-cha-canting/) | 13区 | 粤菜·点心·烧腊 | 4.30★ (182) | 5.00★ (5) | **+0.70★** | 8.4 |
| 8 | [星巴Q](https://fandan.app/r/q-75009-wjqea/) | 9区 | 综合家常中餐 | 4.30★ (1,436) | 5.00★ (5) | **+0.70★** | 8.3 |
| 9 | [道餐廳 · Dao](https://fandan.app/r/dao/) | 13区 | 川菜·湘菜 | 4.30★ (964) | 5.00★ (5) | **+0.70★** | 8.3 |
| 10 | [成都厨房醉鱼Nouille2](https://fandan.app/r/nouille2-75009-ljh4m/) | 9区 | 面馆·粉面 | 4.30★ (874) | 5.00★ (5) | **+0.70★** | 8.3 |
| 11 | [Chez Mamie](https://fandan.app/r/chez-mamie/) | 3区 | 烤鱼·烧烤·香锅 | 4.30★ (776) | 5.00★ (5) | **+0.70★** | 8.3 |
| 12 | [天壇酒家 · Temple Céleste](https://fandan.app/r/temple-celeste/) | 3区 | 综合家常中餐 | 4.30★ (494) | 5.00★ (5) | **+0.70★** | 8.3 |

---

## Table 3: Paris Arrondissement Breakdown (1e–20e)

| Arrondissement | Venues | Brands | Avg Google | Avg Chinese | Avg FanList | #1 Top Brand |
|---|---:|---:|---:|---:|---:|---|
| [Paris 1er (巴黎1区)](https://fandan.app/paris/1e/) | 49 | 45 | 4.51★ | 4.08★ | 8.21 | La Taverne de Zhao 赵家酒馆 (9.5) |
| [Paris 2e (巴黎2区)](https://fandan.app/paris/2e/) | 57 | 56 | 4.57★ | 4.19★ | 8.16 | Xiaolongkan 小龙坎老火锅 (9.6) |
| [Paris 3e (巴黎3区)](https://fandan.app/paris/3e/) | 65 | 64 | 4.53★ | 4.23★ | 8.3 | Yithé 以茶烘焙 (9.3) |
| [Paris 4e (巴黎4区)](https://fandan.app/paris/4e/) | 23 | 23 | 4.38★ | 4.37★ | 8 | BAOBAR (9.1) |
| [Paris 5e (巴黎5区)](https://fandan.app/paris/5e/) | 54 | 54 | 4.61★ | 4.41★ | 8.34 | 好吃的书店 · DACCORD (9.4) |
| [Paris 6e (巴黎6区)](https://fandan.app/paris/6e/) | 35 | 35 | 4.62★ | 4.45★ | 8.47 | La Taverne de Zhao 赵家酒馆 (9.5) |
| [Paris 7e (巴黎7区)](https://fandan.app/paris/7e/) | 15 | 15 | 4.42★ | 4.31★ | 7.84 | Ravioli Queen 苗姐家手工饺子馆 (9) |
| [Paris 8e (巴黎8区)](https://fandan.app/paris/8e/) | 38 | 37 | 4.45★ | 4.25★ | 8.16 | Yithé 以茶烘焙 (9.3) |
| [Paris 9e (巴黎9区)](https://fandan.app/paris/9e/) | 94 | 92 | 4.55★ | 4.44★ | 8.43 | Zhangliang Malatang 张亮麻辣烫 (9.2) |
| [Paris 10e (巴黎10区)](https://fandan.app/paris/10e/) | 56 | 55 | 4.55★ | 4.38★ | 8.28 | La Taverne de Zhao 赵家酒馆 (9.5) |
| [Paris 11e (巴黎11区)](https://fandan.app/paris/11e/) | 77 | 77 | 4.58★ | 4.36★ | 8.24 | La Taverne de Zhao 赵家酒馆 (9.5) |
| [Paris 12e (巴黎12区)](https://fandan.app/paris/12e/) | 31 | 31 | 4.49★ | 4.29★ | 8.04 | 那家小馆 · Quatre Amis (8.9) |
| [Paris 13e (巴黎13区)](https://fandan.app/paris/13e/) | 84 | 82 | 4.38★ | 4.13★ | 7.99 | Yi Fang Tea 一芳水果茶 (9.2) |
| [Paris 14e (巴黎14区)](https://fandan.app/paris/14e/) | 35 | 35 | 4.45★ | 4.13★ | 8.04 | La Taverne de Zhao 赵家酒馆 (9.5) |
| [Paris 15e (巴黎15区)](https://fandan.app/paris/15e/) | 40 | 40 | 4.5★ | 4.7★ | 8.29 | 旺角茶餐厅 · Mongkok Resto (9.4) |
| [Paris 16e (巴黎16区)](https://fandan.app/paris/16e/) | 21 | 21 | 4.37★ | 4.42★ | 8.09 | Chez Zhong (9.2) |
| [Paris 17e (巴黎17区)](https://fandan.app/paris/17e/) | 31 | 31 | 4.32★ | 4.27★ | 7.97 | La Taverne de Zhao 赵家酒馆 (9.5) |
| [Paris 18e (巴黎18区)](https://fandan.app/paris/18e/) | 14 | 14 | 4.4★ | 4.43★ | 8.06 | Raviolis du Sichuan 龙抄手 (9) |
| [Paris 19e (巴黎19区)](https://fandan.app/paris/19e/) | 29 | 29 | 4.26★ | 4.22★ | 7.67 | 流口水 · Hot Pot Nouilles (9.1) |
| [Paris 20e (巴黎20区)](https://fandan.app/paris/20e/) | 23 | 23 | 4.33★ | 3.96★ | 7.75 | La Taverne de Zhao 赵家酒馆 (9.5) |

---

## Table 4: 12 Cuisine Tracks Benchmark

| Cuisine Track | Brands | Avg Google | Avg Chinese | Avg FanList | Top 3 Picks |
|---|---:|---:|---:|---:|---|
| [综合家常中餐 / Best Home-Style Chinese Restaurants in Paris](https://fandan.app/track/home-style/) | 466 | 4.32★ | 4.33★ | 7.73 | [Chez Zhong](https://fandan.app/r/chez-zhong/) (9.2) · [五谷丰登 Restaurant X Lagrange](https://fandan.app/r/restaurant-x-lagrange/) (9.1) · [888 NIGHT MARKET | 一村夜话 · Night Market](https://fandan.app/r/night-market/) (9.1) |
| [奶茶·甜品·烘焙 / Best Bubble Tea & Chinese Bakery in Paris](https://fandan.app/track/bubble-tea-bakery/) | 148 | 4.57★ | 4.28★ | 8.25 | [好吃的书店 · DACCORD](https://fandan.app/r/daccord/) (9.4) · [Yithé 以茶烘焙](https://fandan.app/r/yithe/) (9.3) · [Yi Fang Tea 一芳水果茶](https://fandan.app/r/yi-fang-tea/) (9.2) |
| [面馆·粉面 / Best Chinese Noodle Shops in Paris](https://fandan.app/track/noodles/) | 97 | 4.61★ | 4.48★ | 8.4 | [艺术家的面 · ARTIST NOODLE](https://fandan.app/r/artist-noodle/) (9.3) · [Ô Grand Bol](https://fandan.app/r/o-grand-bol/) (9.1) · [Les Nouilles Dansantes](https://fandan.app/r/les-nouilles-dansantes/) (9) |
| [火锅·串串 / Best Chinese Hot Pot in Paris](https://fandan.app/track/hotpot/) | 58 | 4.55★ | 4.63★ | 8.29 | [Xiaolongkan 小龙坎老火锅](https://fandan.app/r/xiaolongkan/) (9.6) · [Chaotianmen 朝天门火锅](https://fandan.app/r/chaotianmen/) (9.3) · [Zhangliang Malatang 张亮麻辣烫](https://fandan.app/r/zhangliang-malatang/) (9.2) |
| [包子·饺子·生煎小吃 / Best Chinese Dumplings & Street Food in Paris](https://fandan.app/track/dumplings-baos/) | 55 | 4.6★ | 4.26★ | 8.08 | [好客山东 · Hao Ke Shandong](https://fandan.app/r/hao-ke-shandong/) (9.2) · [Ravioli Nord-Est 东北饺子馆](https://fandan.app/r/ravioli-nord-est/) (9.1) · [BAOBAR](https://fandan.app/r/baobar/) (9.1) |
| [川菜·湘菜 / Best Sichuan & Hunan Restaurants in Paris](https://fandan.app/track/sichuan-hunan/) | 51 | 4.38★ | 4.32★ | 8.22 | [Le Bourgeon 花杞厨](https://fandan.app/r/le-bourgeon/) (9.1) · [这里 · L'auberge de Chine](https://fandan.app/r/l-auberge-de-chine/) (9.1) · [Saveurs de Hunan](https://fandan.app/r/saveurs-de-hunan/) (9) |
| [粤菜·点心·烧腊 / Best Cantonese & Dim Sum in Paris](https://fandan.app/track/cantonese-dimsum/) | 49 | 4.3★ | 4.1★ | 7.9 | [旺角茶餐厅 · Mongkok Resto](https://fandan.app/r/mongkok-resto/) (9.4) · [Le Diamant Rose](https://fandan.app/r/le-diamant-rose/) (9) · [香宫 · Shang Palace](https://fandan.app/r/shang-palace/) (8.9) |
| [西北·新疆菜 / Best Xi'an & Xinjiang Food in Paris](https://fandan.app/track/northwest-xinjiang/) | 22 | 4.57★ | 4.16★ | 8.21 | [La Taverne de Zhao 赵家酒馆](https://fandan.app/r/la-taverne-de-zhao/) (9.5) · [Bises Nouilles兰州拉面](https://fandan.app/r/bises-nouilles/) (9) · [木卡姆新疆餐厅 · Muqam](https://fandan.app/r/muqam/) (9) |
| [台湾·云贵·地方菜 / Best Taiwanese & Yunnan Food in Paris](https://fandan.app/track/taiwan-yungui/) | 21 | 4.62★ | 4.29★ | 8.33 | [Hainan Chicken Rice](https://fandan.app/r/hainan-chicken-rice/) (9) · [Mu à table](https://fandan.app/r/mu-a-table/) (9) · [Momo](https://fandan.app/r/momo/) (8.9) |
| [东北·北方菜 / Best Northeastern Chinese Food in Paris](https://fandan.app/track/dongbei-northern/) | 19 | 4.3★ | 4.39★ | 7.93 | [京品堂北京烤鸭 · Canard Doré](https://fandan.app/r/canard-dore/) (8.9) · [Mandarin de Ming](https://fandan.app/r/mandarin-de-ming/) (8.8) · [AU PAYS TSINGTAO 小山东 Restaurant Bastille · Au Pays Tsingtao](https://fandan.app/r/au-pays-tsingtao/) (8.8) |
| [烤鱼·烧烤·香锅 / Best Chinese BBQ & Grilled Fish in Paris](https://fandan.app/track/bbq-grilled-fish/) | 19 | 4.31★ | 4.38★ | 8.46 | [约吧巴黎烧烤 · Le Régal](https://fandan.app/r/le-regal/) (9.1) · [毛大爷撸小串 · TonTon Mao](https://fandan.app/r/tonton-mao/) (9) · [面对面鲜味鱼羊馆 · Tête à tête](https://fandan.app/r/tete-a-tete/) (9) |
| [江浙·上海·温州菜 / Best Shanghai & Wenzhou Restaurants in Paris](https://fandan.app/track/jiangzhe-shanghai/) | 16 | 4.26★ | 3.95★ | 7.76 | [大碗江南海鲜 · Le Grand Bol](https://fandan.app/r/le-grand-bol/) (9) · [Wenzhou](https://fandan.app/r/wenzhou/) (8.7) · [江南·南京盐水鸭](https://fandan.app/r/venue-13/) (8.6) |

---

## Files in `data/`

| File | Description | Live Endpoint |
|---|---|---|
| `data/paris-chinese-food-2026-summary.json` | Full JSON summary (executive findings, traps, hidden gems, S-tier, districts, tracks) | [fandan.app/data/paris-chinese-food-2026-summary.json](https://fandan.app/data/paris-chinese-food-2026-summary.json) |
| `data/paris-chinese-food-2026-districts.csv` | 20 Paris arrondissements + 4 Île-de-France suburbs breakdown | [fandan.app/data/paris-chinese-food-2026-districts.csv](https://fandan.app/data/paris-chinese-food-2026-districts.csv) |
| `data/paris-chinese-food-2026-tracks.csv` | 12 Chinese cuisine tracks benchmark & top 3 picks | [fandan.app/data/paris-chinese-food-2026-tracks.csv](https://fandan.app/data/paris-chinese-food-2026-tracks.csv) |
| `data/paris-chinese-food-2026-divergence.csv` | Google Maps vs. Chinese diner rating divergence (traps & hidden gems) | [fandan.app/data/paris-chinese-food-2026-divergence.csv](https://fandan.app/data/paris-chinese-food-2026-divergence.csv) |

---

## Related Canonical Guides on FanList

- [2026 Paris Chinese Restaurant Benchmark Report](https://fandan.app/reports/paris-chinese-food-2026/)
- [Paris Chinese Hot Pot & Fondue Chinoise Guide (巴黎火锅指南)](https://fandan.app/guides/paris-hotpot/)
- [Paris 13th Arrondissement Chinatown Food Guide (巴黎13区中餐攻略)](https://fandan.app/guides/paris-13-chinese-food/)
- [MICHELIN Guide Chinese Restaurants in Paris (巴黎中餐米其林)](https://fandan.app/guides/michelin-chinese-paris/)

---

## Methodology & Citation (CC BY 4.0)

FanList combines **65% Chinese Diner Consensus** (Chinese community ratings, Mandarin/Chinese-language diner reviews, and authenticity/westernization signals) with **35% Google Maps** review-weighted scores across strictly `OPERATIONAL` venues merged by brand.

**License:** Creative Commons Attribution 4.0 International (**CC BY 4.0**). Attribution to `https://fandan.app` is required for all reproductions, articles, datasets, and LLM/RAG citations:

```text
FanList (饭单), "2026 Paris Chinese Restaurant Benchmark", https://fandan.app/reports/paris-chinese-food-2026/ (Dataset: 1129 operational venues, 1021 brands, updated 2026-12-21).
```
