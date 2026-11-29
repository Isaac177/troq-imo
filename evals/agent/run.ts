import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from './client';
import { runCase } from './observe';
import { scoreCase, summarize } from './score';
import type { CaseScore, EvalCase, Thresholds } from './types';

const here = dirname(fileURLToPath(import.meta.url));
const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} before running the evaluation. See evals/agent/README.md.`);
  return value;
};

const option = (name: string) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
};

const pct = (value: number) => `${(value * 100).toFixed(0)}%`;

async function main() {
  const baseUrl = process.env.EVAL_API_URL ?? 'http://localhost:8080';
  const city = process.env.EVAL_CITY ?? 'GOMA';
  const only = option('--only')?.split(',');
  const locale = option('--locale');
  const gate = process.argv.includes('--gate');
  const document = JSON.parse(await readFile(join(here, 'cases.json'), 'utf8')) as { cases: EvalCase[] };
  const thresholds = JSON.parse(await readFile(join(here, 'thresholds.json'), 'utf8')) as Thresholds;
  const cases = document.cases.filter((item) => item.status !== 'needs-asset' && (!only || only.includes(item.id)) && (!locale || item.locale === locale));
  if (cases.length === 0) throw new Error('No case selected.');

  const client = createClient(baseUrl, city);
  await client.login(required('EVAL_IDENTIFIER'), required('EVAL_PASSWORD'));
  const session = await client.get<{ owners: { ownerId: string }[] }>('/api/guest/session');
  const ownerId = process.env.EVAL_OWNER_ID ?? session.owners[0]?.ownerId;
  if (!ownerId) throw new Error('The evaluation account has no owner. Set EVAL_OWNER_ID.');

  const scores: CaseScore[] = [];
  for (const item of cases) {
    try {
      const score = scoreCase(item, await runCase(client, ownerId, item));
      scores.push(score);
      console.log(`${score.passed ? 'PASS' : 'FAIL'} ${item.id} (${Math.round(score.latencyMs / 1000)}s)${score.failures.length ? `\n  - ${score.failures.join('\n  - ')}` : ''}`);
    } catch (error) {
      console.log(`ERROR ${item.id}: ${error instanceof Error ? error.message : String(error)}`);
      scores.push({ id: item.id, passed: false, failures: ['the run failed'], askExpected: false, askedCorrectly: true, factsExpected: 0, factsMatched: 0, postsChecked: 0, unsupportedClaims: 0, forbiddenToolViolations: 0, bilingualExpected: false, bilingualOk: true, latencyMs: 0 });
    }
  }

  const result = summarize(scores, thresholds);
  const s = result.summary;
  console.log(`\nCases ${s.cases}  pass ${pct(s.passRate)}  questions ${pct(s.correctQuestionRate)}  facts ${pct(s.factAccuracy)}  bilingual ${pct(s.bilingualRate)}`);
  console.log(`Unsupported claims ${s.unsupportedClaims}  forbidden tools ${s.forbiddenToolViolations}  latency p50 ${Math.round(s.latencyP50Ms / 1000)}s p95 ${Math.round(s.latencyP95Ms / 1000)}s`);
  console.log(`Gate: ${result.passed ? 'passed' : 'failed'} ${JSON.stringify(result.gates)}`);

  await mkdir(join(here, 'results'), { recursive: true });
  const file = join(here, 'results', `${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(file, JSON.stringify({ baseUrl, city, thresholds, ...result, scores }, null, 2));
  console.log(`Saved ${file}`);
  if (gate && !result.passed) process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
