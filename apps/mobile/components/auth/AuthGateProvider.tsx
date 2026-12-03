import type { ReactNode } from 'react';
import AuthSheet from '@/components/auth/AuthSheet';
import { AuthFlowContext, AuthGateContext } from '@/hooks/auth/authContexts';
import { useAuthGateState } from '@/hooks/auth/useAuthGateState';

export default function AuthGateProvider({ children }: { children: ReactNode }) {
  const { gate, flow } = useAuthGateState();

  return (
    <AuthGateContext.Provider value={gate}>
      <AuthFlowContext.Provider value={flow}>
        {children}
        <AuthSheet />
      </AuthFlowContext.Provider>
    </AuthGateContext.Provider>
  );
}
