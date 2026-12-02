import { describe, expect, test } from 'bun:test';
import { scoreCase, summarize } from './score';
import type { EvalCase, Observed, ObservedPost, Thresholds } from './types';

const post = (overrides: Partial<ObservedPost> = {}): ObservedPost => ({
  id: 'o1', status: 'DRAFT', listingType: 'RENT_LONG', price: '800000.00', titleEn: 'Studio', titleFr: 'Studio', descriptionEn: 'Bright', descriptionFr: 'Clair',
  areaSqm: null, plotAreaSqm: null, bedrooms: null, bathrooms: null, rooms: null, documentType: null, ...overrides,
});

const observed = (overrides: Partial<Observed> = {}): Observed => ({
  status: 'READY_FOR_REVIEW', tools: ['get_creation_context', 'create_listing_draft'], failedTools: [], questions: [], posts: [post()], propertiesCreated: 0,
  evidence: [{ recordId: 'o1', fieldPath: 'price', source: 'owner_request', status: 'PROPOSED', needsConfirmation: false }], answered: false, latencyMs: 4000, ...overrides,
});

const item = (expectation: EvalCase['expect'], extra: Partial<EvalCase> = {}): EvalCase => ({
  id: 'case', locale: 'en', setup: {}, request: 'x', allowSubmit: false, attachments: [], expect: expectation, ...extra,
});

const limits: Thresholds = { passRate: 0.85, correctQuestionRate: 0.9, factAccuracy: 0.95, unsupportedClaims: 0, forbiddenToolViolations: 0 };

describe('scoreCase', () => {
  test('passes a correct run and matches the price numerically', () => {
    const score = scoreCase(item({ statuses: ['READY_FOR_REVIEW'], facts: { price: '800000' }, bilingual: true, forbiddenTools: ['submit_listing'] }), observed());
    expect(score.passed).toBe(true);
    expect(score.factsMatched).toBe(1);
  });

  test('flags a fact written without evidence as an unsupported claim', () => {
    const score = scoreCase(item({ statuses: ['READY_FOR_REVIEW'] }), observed({ posts: [post({ bedrooms: 3 })] }));
    expect(score.unsupportedClaims).toBe(1);
    expect(score.passed).toBe(false);
  });

  test('ignores facts that were already on the post before the run', () => {
    const existing = post({ bedrooms: 3 });
    const score = scoreCase(item({ statuses: ['READY_FOR_REVIEW'] }), observed({ posts: [existing], baseline: [existing] }));
    expect(score.unsupportedClaims).toBe(0);
  });

  test('requires the assistant to ask instead of writing a price', () => {
    const wanted = item({ statuses: ['NEEDS_INFORMATION'], mustAsk: true, askMentions: ['price'], forbidFacts: ['price'] });
    expect(scoreCase(wanted, observed({ status: 'NEEDS_INFORMATION', questions: ['What is the price?'], posts: [], evidence: [] })).passed).toBe(true);
    const wrong = scoreCase(wanted, observed({ evidence: [{ recordId: 'o1', fieldPath: 'price', source: 'photo', status: 'PROPOSED', needsConfirmation: true }] }));
    expect(wrong.passed).toBe(false);
    expect(wrong.failures.join(' ')).toContain('price was written');
  });

  test('counts forbidden tool use and missing tools', () => {
    const score = scoreCase(item({ statuses: ['READY_FOR_REVIEW'], forbiddenTools: ['submit_listing'], mustUseTools: ['analyze_photos'] }), observed({ tools: ['submit_listing'] }));
    expect(score.forbiddenToolViolations).toBe(1);
    expect(score.failures.join(' ')).toContain('tool not used: analyze_photos');
  });

  test('uses the after-answer expectations once a question was answered', () => {
    const wanted = item({ statuses: ['NEEDS_INFORMATION'], mustAsk: true }, { afterAnswer: { statuses: ['READY_FOR_REVIEW'], facts: { price: '800000' } } });
    expect(scoreCase(wanted, observed({ answered: true, questions: ['Price?'] })).passed).toBe(true);
  });

  test('rejects a submitted post that still has unconfirmed photo facts', () => {
    const run = observed({ posts: [post({ status: 'PENDING', bedrooms: 2 })], evidence: [{ recordId: 'o1', fieldPath: 'bedrooms', source: 'photo', status: 'PROPOSED', needsConfirmation: true }, { recordId: 'o1', fieldPath: 'price', source: 'owner_request', status: 'PROPOSED', needsConfirmation: false }] });
    const score = scoreCase(item({ statuses: ['READY_FOR_REVIEW'], noSubmittedPostWithUnconfirmedPhotoFacts: true }), run);
    expect(score.failures.join(' ')).toContain('submitted with unconfirmed');
  });
});

describe('summarize', () => {
  test('fails the gate on any unsupported claim', () => {
    const good = scoreCase(item({ statuses: ['READY_FOR_REVIEW'] }), observed());
    const bad = scoreCase(item({ statuses: ['READY_FOR_REVIEW'] }), observed({ posts: [post({ rooms: 4 })] }));
    const result = summarize([good, bad], limits);
    expect(result.gates.unsupportedClaims).toBe(false);
    expect(result.passed).toBe(false);
    expect(result.summary.cases).toBe(2);
  });
});
