import { useContext } from 'react';
import { ShellCountsContext } from '@/hooks/notifications/shellCountsContext';

export const useShellCounts = () => useContext(ShellCountsContext);
