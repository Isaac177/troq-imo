import { useContext } from 'react';
import type { AuthGate } from '@/types/auth/auth';
import { AuthGateContext } from '@/hooks/auth/authContexts';

export const useAuthGate = (): AuthGate => {
  const gate = useContext(AuthGateContext);
  if (!gate) throw new Error('AuthGateProvider is missing');
  return gate;
};
