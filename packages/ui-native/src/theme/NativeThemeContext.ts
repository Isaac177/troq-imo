import { createContext } from 'react';
import type { NativeThemeColors } from './NativeThemeColors';

export const NativeThemeContext = createContext<NativeThemeColors | null>(null);
