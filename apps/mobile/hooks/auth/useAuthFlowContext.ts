import { useContext } from 'react';
import { AuthFlowContext } from '@/hooks/auth/authContexts';
import type { AuthFlow } from '@/hooks/auth/useAuthFlow';

export const useAuthFlowContext = (): AuthFlow => {
  const flow = useContext(AuthFlowContext);
  if (!flow) throw new Error('AuthGateProvider is missing');
  return flow;
};
