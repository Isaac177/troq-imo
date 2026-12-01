import { createContext } from 'react';
import type { AuthGate } from '@/types/auth/auth';
import type { AuthFlow } from '@/hooks/auth/useAuthFlow';

export const AuthGateContext = createContext<AuthGate | null>(null);
export const AuthFlowContext = createContext<AuthFlow | null>(null);
