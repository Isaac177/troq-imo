'use client';

import type { ReactNode } from 'react';
import AuthModal from '@/components/auth/AuthModal';
import { AuthFlowContext, AuthGateContext } from '@/hooks/auth/authContexts';
import { useAuthGateState } from '@/hooks/auth/useAuthGateState';

export default function AuthGateProvider({ children }: { children: ReactNode }) {
  const { gate, flow } = useAuthGateState();

  return (
    <AuthGateContext.Provider value={gate}>
      <AuthFlowContext.Provider value={flow}>
        {children}
        <AuthModal />
      </AuthFlowContext.Provider>
    </AuthGateContext.Provider>
  );
}
