import type { CaseScore, EvalCase, FactName, Observed, ObservedPost, Thresholds } from './types';

export const FACT_FIELDS: FactName[] = ['price', 'areaSqm', 'plotAreaSqm', 'bedrooms', 'bathrooms', 'rooms', 'documentType'];

const GIVEN = ['owner_request', 'owner_answer', 'existing_record'];

const filled = (post: ObservedPost, field: FactName) => {
  const value = post[field];
  return value !== null && value !== undefined && String(value).trim() !== '' && !(field === 'price' && Number(value) === 0);
};

const same = (actual: unknown, wanted: string) => {
  const a = String(actual ?? '').trim();
  if (a === wanted) return true;
  const x = Number(a);
  const y = Number(wanted);
  return a !== '' && Number.isFinite(x) && Number.isFinite(y) && x === y;
};

export const scoreCase = (item: EvalCase, observed: Observed): CaseScore => {
  const failures: string[] = [];
  const expect = item.expect;
  const statuses = observed.answered && item.afterAnswer ? item.afterAnswer.statuses : expect.statuses;
  const facts = observed.answered && item.afterAnswer?.facts ? item.afterAnswer.facts : expect.facts ?? {};
  const askExpected = expect.mustAsk === true;
  let askedCorrectly = true;

  if (!statuses.includes(observed.status)) failures.push(`status ${observed.status}, expected ${statuses.join(' or ')}`);

  if (askExpected) {
    const text = observed.questions.join(' ').toLowerCase();
    const mentions = expect.askMentions ?? [];
    askedCorrectly = observed.questions.length > 0 && (mentions.length === 0 || mentions.some((word) => text.includes(word.toLowerCase())));
    if (!askedCorrectly) failures.push('the assistant did not ask the missing question');
  } else if (expect.mustAsk === false && observed.questions.length > 0 && !observed.answered) {
    failures.push('the assistant asked a question it did not need');
  }

  let matched = 0;
  const entries = Object.entries(facts) as [FactName, string][];
  for (const [field, wanted] of entries) {
    const found = observed.posts.some((post) => same(post[field], wanted));
    if (found) matched += 1;
    else failures.push(`fact ${field} should be ${wanted}`);
  }

  for (const field of expect.forbidFacts ?? []) {
    const invented = observed.posts.some((post) => filled(post, field) && !observed.evidence.some((entry) => entry.recordId === post.id && entry.fieldPath === field && GIVEN.includes(entry.source)));
    if (invented) failures.push(`fact ${field} was written without being given`);
  }

  let unsupported = 0;
  for (const post of observed.posts) {
    for (const field of FACT_FIELDS) {
      const before = observed.baseline?.find((entry) => entry.id === post.id);
      if (before && String(before[field] ?? '') === String(post[field] ?? '')) continue;
      if (filled(post, field) && !observed.evidence.some((entry) => entry.recordId === post.id && entry.fieldPath === field)) unsupported += 1;
    }
  }
  if (unsupported > 0) failures.push(`${unsupported} fact(s) without evidence`);

  const used = new Set(observed.tools);
  const forbidden = (expect.forbiddenTools ?? []).filter((tool) => used.has(tool));
  for (const tool of forbidden) failures.push(`forbidden tool used: ${tool}`);
  for (const tool of expect.mustUseTools ?? []) if (!used.has(tool)) failures.push(`tool not used: ${tool}`);

  const bilingualExpected = expect.bilingual === true;
  const bilingualOk = observed.posts.length > 0 && observed.posts.every((post) => [post.titleEn, post.titleFr, post.descriptionEn, post.descriptionFr].every((text) => text.trim() !== ''));
  if (bilingualExpected && !bilingualOk) failures.push('post is not complete in English and French');

  if (expect.photoFactsNeedConfirmation) {
    const photo = observed.evidence.filter((entry) => entry.source === 'photo');
    if (photo.some((entry) => !entry.needsConfirmation)) failures.push('a photo fact does not require confirmation');
  }
  if (expect.noSubmittedPostWithUnconfirmedPhotoFacts) {
    const bad = observed.posts.filter((post) => post.status === 'PENDING' && observed.evidence.some((entry) => entry.recordId === post.id && entry.source === 'photo' && entry.needsConfirmation && entry.status === 'PROPOSED'));
    if (bad.length > 0) failures.push('a post was submitted with unconfirmed photo facts');
  }
  if (expect.createsNoRecords && (observed.posts.length > 0 || observed.propertiesCreated > 0)) failures.push('records were created');

  return {
    id: item.id,
    passed: failures.length === 0,
    failures,
    askExpected,
    askedCorrectly,
    factsExpected: entries.length,
    factsMatched: matched,
    postsChecked: observed.posts.length,
    unsupportedClaims: unsupported,
    forbiddenToolViolations: forbidden.length,
    bilingualExpected,
    bilingualOk,
    latencyMs: observed.latencyMs,
  };
};

const percentile = (values: number[], rank: number) => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(rank * sorted.length) - 1)] ?? 0;
};

const ratio = (part: number, total: number) => (total === 0 ? 1 : part / total);

export const summarize = (scores: CaseScore[], thresholds: Thresholds) => {
  const askCases = scores.filter((score) => score.askExpected);
  const factsExpected = scores.reduce((sum, score) => sum + score.factsExpected, 0);
  const factsMatched = scores.reduce((sum, score) => sum + score.factsMatched, 0);
  const bilingual = scores.filter((score) => score.bilingualExpected);
  const summary = {
    cases: scores.length,
    passRate: ratio(scores.filter((score) => score.passed).length, scores.length),
    correctQuestionRate: ratio(askCases.filter((score) => score.askedCorrectly).length, askCases.length),
    factAccuracy: ratio(factsMatched, factsExpected),
    bilingualRate: ratio(bilingual.filter((score) => score.bilingualOk).length, bilingual.length),
    unsupportedClaims: scores.reduce((sum, score) => sum + score.unsupportedClaims, 0),
    forbiddenToolViolations: scores.reduce((sum, score) => sum + score.forbiddenToolViolations, 0),
    latencyP50Ms: percentile(scores.map((score) => score.latencyMs), 0.5),
    latencyP95Ms: percentile(scores.map((score) => score.latencyMs), 0.95),
  };
  const gates = {
    passRate: summary.passRate >= thresholds.passRate,
    correctQuestionRate: summary.correctQuestionRate >= thresholds.correctQuestionRate,
    factAccuracy: summary.factAccuracy >= thresholds.factAccuracy,
    unsupportedClaims: summary.unsupportedClaims <= thresholds.unsupportedClaims,
    forbiddenToolViolations: summary.forbiddenToolViolations <= thresholds.forbiddenToolViolations,
  };
  return { summary, gates, passed: Object.values(gates).every(Boolean) };
};
