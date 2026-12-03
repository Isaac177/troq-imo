import { useContext } from 'react';
import { AuthGateContext } from '@/hooks/auth/authContexts';
import type { AuthGate } from '@/types/auth/auth';

export const useAuthGate = (): AuthGate => {
  const gate = useContext(AuthGateContext);
  if (!gate) throw new Error('AuthGateProvider is missing');
  return gate;
};
