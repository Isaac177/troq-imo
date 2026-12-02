import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ApiClient } from './client';
import { toPost } from './listing';
import type { EvalCase, Observed, ObservedEvidence, ObservedPost } from './types';

const MEDIA_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../backend/seeds/media');
const RUNNING = ['QUEUED', 'WORKING'];
const POLL_MS = 2000;
const TIMEOUT_MS = 180_000;
const MAX_ANSWERS = 3;

type Detail = {
  task: { id: string; status: string };
  steps: { tool: string; status: string; recordType?: string | null; recordId?: string | null }[];
  questions: { id: string; prompt: string; status: string }[];
  links: { recordType: string; recordId: string }[];
  evidence: { recordId: string; fieldPath: string; source: string; status: string; needsConfirmation: boolean }[];
};

const attachmentsFor = async (names: string[]) => Promise.all(names.map(async (name) => ({
  fileName: name,
  mimeType: name.endsWith('.png') ? 'image/png' : 'image/jpeg',
  contentBase64: (await readFile(join(MEDIA_DIR, name))).toString('base64'),
})));

const waitForRest = async (client: ApiClient, taskId: string): Promise<Detail> => {
  const started = Date.now();
  for (;;) {
    const detail = await client.get<Detail>(`/api/owner/agent/tasks/${taskId}`);
    if (!RUNNING.includes(detail.task.status)) return detail;
    if (Date.now() - started > TIMEOUT_MS) return { ...detail, task: { ...detail.task, status: 'TIMEOUT' } };
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
};

const matchingAnswer = (item: EvalCase, prompt: string) => {
  const text = prompt.toLowerCase();
  return item.answers?.find((entry) => entry.whenAsked.some((word) => text.includes(word.toLowerCase())))?.answer;
};

const baselineFor = async (client: ApiClient, ownerId: string, propertyId?: string): Promise<ObservedPost[]> => {
  if (!propertyId) return [];
  const page = await client.get<{ items: Parameters<typeof toPost>[0][] }>(`/api/owner/owners/${ownerId}/listings?propertyId=${encodeURIComponent(propertyId)}&pageSize=100`);
  return page.items.map(toPost);
};

export const runCase = async (client: ApiClient, ownerId: string, item: EvalCase): Promise<Observed> => {
  const started = Date.now();
  const baseline = await baselineFor(client, ownerId, item.setup.propertyId);
  const task = await client.post<{ id: string }>('/api/owner/agent/tasks', {
    ownerId,
    request: item.request,
    propertyId: item.setup.propertyId,
    locale: item.locale,
    allowSubmit: item.allowSubmit,
    attachments: await attachmentsFor(item.attachments),
    idempotencyKey: `eval-${item.id}-${started}`,
  });
  let detail = await waitForRest(client, task.id);
  let answered = false;
  for (let round = 0; round < MAX_ANSWERS && detail.task.status === 'NEEDS_INFORMATION'; round += 1) {
    const open = detail.questions.find((question) => question.status === 'OPEN');
    const answer = open ? matchingAnswer(item, open.prompt) : undefined;
    if (!open || !answer) break;
    await client.post(`/api/owner/agent/tasks/${task.id}/answers`, { questionId: open.id, answer });
    answered = true;
    detail = await waitForRest(client, task.id);
  }
  const posts: ObservedPost[] = [];
  for (const link of detail.links.filter((entry) => entry.recordType === 'offer')) {
    posts.push(toPost(await client.get<Parameters<typeof toPost>[0]>(`/api/owner/owners/${ownerId}/listings/${link.recordId}`)));
  }
  const ok = detail.steps.filter((step) => step.status === 'OK').map((step) => step.tool);
  const evidence: ObservedEvidence[] = detail.evidence.map((entry) => ({ recordId: entry.recordId, fieldPath: entry.fieldPath, source: entry.source, status: entry.status, needsConfirmation: entry.needsConfirmation }));
  return {
    status: detail.task.status,
    tools: ok,
    failedTools: detail.steps.filter((step) => step.status !== 'OK').map((step) => step.tool),
    questions: detail.questions.map((question) => question.prompt),
    posts,
    baseline,
    propertiesCreated: ok.filter((tool) => tool === 'create_property_draft').length,
    evidence,
    answered,
    latencyMs: Date.now() - started,
  };
};
