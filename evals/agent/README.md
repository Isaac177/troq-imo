# Assistant evaluation set

Two parts. Neither is a proof that the assistant is safe; they measure the behaviours the product depends on.

## 1. Guard cases (no model)

`guards.json` holds 30 cases for the server-side evidence rules: the owner's words, the arguments a model sent to a write tool, the photos analyzed, and the outcome the server must give (accepted, evidence required, source not allowed, ungrounded, invalid). `backend/crates/agent/src/evidence_cases_tests.rs` runs them with `cargo test -p agent`. Add a case whenever a bug or a near miss shows a rule gap.

## 2. Live cases (real model)

`cases.json` holds 15 scenarios in English and French: price given, price missing, USD trap, photos with and without a price, invented area, injected instructions in the request, unrelated request, no property context, submit allowed with unconfirmed photo facts. One case needs a photo with written instructions and is skipped until that asset exists.

Run against a running API with the assistant configured and the seeds loaded:

```bash
EVAL_API_URL=http://localhost:8080 EVAL_CITY=GOMA EVAL_IDENTIFIER=<owner login> EVAL_PASSWORD=<password> bun evals/agent/run.ts
```

Options: `--only id1,id2`, `--locale fr`, `--gate` (exit code 1 when a threshold fails). The account must belong to `seed-owner-goma-lake`, or set `EVAL_OWNER_ID` and change `setup.propertyId`. Every run creates posts and tasks for that owner, so use a dev database. Results are written to `evals/agent/results/` (not committed).

Measured: pass rate, correct question when a fact is missing, fact accuracy, bilingual completeness, unsupported claims (a fact on a post with no evidence entry), forbidden tool use, latency p50 and p95. Token cost is not exposed by the API yet and is not measured.

`score.test.ts` tests the scoring with `bun test evals/agent`.

## Status

- The cases were written by an agent and have not been reviewed by a person. `reviewed` is `false` in both files until someone signs them off.
- `thresholds.json` holds proposed gates. The owner has not agreed them.
- Choosing a model from this set needs a reviewed set, real Mungini photos and the agreed thresholds.
