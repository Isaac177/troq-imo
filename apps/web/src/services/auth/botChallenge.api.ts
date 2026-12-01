import type { SessionClient } from '@mungini/session';
import { solveChallenge } from '@/utils/auth/solveChallenge';

export type BotProof = { botToken?: string; botSolution?: string };

export const requestBotProof = async (client: SessionClient): Promise<BotProof> => {
  try {
    const { data } = await client.api.GET('/api/public/auth/challenge');
    if (!data) return {};
    const solution = await solveChallenge(data.data.token, data.data.difficulty);
    return solution === null ? {} : { botToken: data.data.token, botSolution: solution };
  } catch {
    return {};
  }
};
