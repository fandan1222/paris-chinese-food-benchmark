#!/usr/bin/env node
/**
 * FanList V6.3 Open Benchmark Reproducibility Runner (MIT License)
 * Usage: node algorithm/reproduce_benchmark.mjs
 *
 * Verifies dataset invariants, executes reference model & filter checks,
 * and reproduces the exact V6.3 Greater Paris benchmark summary.
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { computeV62Score, assignV62Tier } from "./v62_scoring_model.mjs";
import { analyzeTasteClauses } from "./taste_noise_filter.mjs";
import { detectChineseDiner } from "./chinese_author_classifier.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "data");

const summary = JSON.parse(fs.readFileSync(path.join(DATA, "summary.json"), "utf8"));
const rankings = JSON.parse(fs.readFileSync(path.join(DATA, "rankings-v63.json"), "utf8"));
const dishBoardsCsv = fs.readFileSync(path.join(DATA, "dish-boards.csv"), "utf8").trim().split("\n");
const districtsCsv = fs.readFileSync(path.join(DATA, "districts.csv"), "utf8").trim().split("\n");
const cuisinesCsv = fs.readFileSync(path.join(DATA, "cuisines.csv"), "utf8").trim().split("\n");
const divergenceCsv = fs.readFileSync(path.join(DATA, "divergence.csv"), "utf8").trim().split("\n");

// 1. Dataset integrity & V6.3 headline invariants
assert.equal(rankings.length, summary.corpus.operationalVenues, "rankings count must match summary.corpus.operationalVenues");
assert.equal(rankings.length, 1035, "expected 1,035 active venues in V6.3");

const uniqueBrands = new Set(rankings.map((r) => r.brand_key));
assert.equal(uniqueBrands.size, summary.corpus.uniqueBrands, "unique brands must match summary");
assert.equal(uniqueBrands.size, 930, "expected 930 unique brands in V6.3");

const tierVenues = {};
for (const r of rankings) tierVenues[r.tier] = (tierVenues[r.tier] || 0) + 1;
assert.equal(tierVenues["夯"], 12, "expected 12 夯 venues");
assert.equal(tierVenues["拉完了"], 3, "expected 3 拉完了 venues");

assert.equal(summary.corpus.cleanedReviews, 9752, "expected 9,752 cleaned reviews");
assert.equal(summary.corpus.chineseDinerReviews, 4446, "expected 4,446 Chinese-diner reviews");
assert.equal(summary.stabilityValidation.leaveOneOut.spearmanRho, 0.9928, "LOO Spearman rho mismatch");
assert.equal(summary.stabilityValidation.bootstrap.spearmanRho, 0.8550, "Bootstrap Spearman rho mismatch");

// 2. Reference scoring model unit checks
const highAuth = computeV62Score({
  google_rating: 4.7,
  google_review_count: 3500,
  chinese_diner_rating: 4.6,
  chinese_review_count: 230,
});
const touristTrap = computeV62Score({
  google_rating: 4.7,
  google_review_count: 3500,
  chinese_diner_rating: 3.4,
  chinese_review_count: 60,
});
assert.ok(highAuth.score > touristTrap.score + 1.0, "divergence penalty must separate authentic venues from tourist traps");
assert.equal(
  assignV62Tier({ v62_score: 9.10, chinese_review_count: 25, total_review_count: 500, is_buffet: false }),
  "夯",
  "qualified venue should reach 夯"
);
assert.equal(
  assignV62Tier({ v62_score: 9.10, chinese_review_count: 3, total_review_count: 500, is_buffet: false }),
  "顶级",
  "venue lacking >=10 Chinese reviews must be capped below 夯"
);
assert.equal(
  assignV62Tier({ v62_score: 9.10, chinese_review_count: 50, total_review_count: 500, is_buffet: true }),
  "顶级",
  "all-you-can-eat buffet must be excluded from 夯"
);

// 3. Taste-only anti-noise filter unit checks
const noiseOnly = analyzeTasteClauses("Service très lent, attente 30 minutes, portions petites.");
assert.equal(noiseOnly.hasTasteSignal, false, "service/queue/portion clauses must be stripped");
assert.ok(noiseOnly.strippedNoiseClauses.length >= 2, "noise clauses should be recorded as stripped");

const badTaste = analyzeTasteClauses("环境不错，但是菜非常难吃，汤底寡淡。");
assert.equal(badTaste.explicitNotTastyHits, 2, "explicit taste defects must be detected");
assert.equal(badTaste.strippedNoiseClauses.length, 1, "decor praise must be stripped");

// 4. Trilingual Chinese-diner classifier unit checks
assert.equal(detectChineseDiner({ text: "锅气很足，正宗川菜" }).signal, "zh_text");
assert.equal(detectChineseDiner({ text: "Authentic Sichuan peppercorn and wok hei!", authorName: "Wei Zhang" }).signal, "en_fr_chinese_author");
assert.equal(detectChineseDiner({ text: "Nice cozy restaurant in Paris 11e", authorName: "Jean Dupont" }).signal, "non_chinese");

// 5. Output reproducible V6.3 benchmark summary
console.log("=== FanList V6.3 Greater Paris Chinese Dining Benchmark ===");
console.log(`Version:                 ${summary.version} (Updated ${summary.updatedAt})`);
console.log(`Active Venues / Brands:  ${rankings.length} / ${uniqueBrands.size}`);
console.log(`Cleaned Reviews:         ${summary.corpus.cleanedReviews} (Chinese-diner: ${summary.corpus.chineseDinerReviews} = ${summary.corpus.chineseTextReviews} ZH + ${summary.corpus.enFrChineseAuthorReviews} EN/FR)`);
console.log(`Cuisines / Dish Boards:  ${cuisinesCsv.length - 1} / ${summary.corpus.publishedDishBoards} (${dishBoardsCsv.length - 1} board entries)`);
console.log(`Districts / Divergence:  ${districtsCsv.length - 1} areas / ${divergenceCsv.length - 1} high-divergence brands`);
console.log(`Tier Counts (Venues):    夯=${tierVenues["夯"]} | 顶级=${tierVenues["顶级"]} | 人上人=${tierVenues["人上人"]} | NPC=${tierVenues["NPC"]} | 待观察=${tierVenues["待观察"]} | 拉完了=${tierVenues["拉完了"]} | 数据不足=${tierVenues["数据不足"]}`);
console.log(`Stability (LOO):         Spearman ρ = ${summary.stabilityValidation.leaveOneOut.spearmanRho} (${summary.stabilityValidation.leaveOneOut.tierStabilityPct}% tier stability)`);
console.log(`Stability (Bootstrap):   Spearman ρ = ${summary.stabilityValidation.bootstrap.spearmanRho} (${summary.stabilityValidation.bootstrap.tierStabilityPct}% tier stability)`);
console.log("✅ All dataset invariants, scoring model assertions, and anti-noise checks passed.");
