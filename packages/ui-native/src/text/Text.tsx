import type { ReactNode } from 'react';
import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { textTones, type TextTone } from '@mungini/theme/tones';

const variants = {
  body: 'text-body font-jakarta-regular',
  bodyMedium: 'text-body font-jakarta-medium',
  bodyStrong: 'text-body font-jakarta-bold',
  bodySemibold: 'text-body font-jakarta-semibold',
  label: 'text-label font-jakarta-regular',
  labelMedium: 'text-label font-jakarta-medium',
  title: 'text-title font-jakarta-semibold',
  largeTitle: 'text-[32px] leading-[38px] font-jakarta-bold tracking-tight',
} as const;

export type TextVariant = keyof typeof variants;
export type TextColor = TextTone | 'default' | 'muted' | 'primary' | 'gold' | 'onPrimary' | 'destructive';

const colors: Record<Exclude<TextColor, TextTone>, string> = {
  default: 'text-foreground',
  muted: 'text-muted-foreground',
  primary: 'text-primary',
  gold: 'text-gold-text',
  onPrimary: 'text-primary-foreground',
  destructive: 'text-destructive',
};

const colorClass = (color: TextColor) => (color in textTones ? textTones[color as TextTone] : colors[color as keyof typeof colors]);

export type TextProps = Omit<NativeTextProps, 'children'> & {
  children: ReactNode;
  variant?: TextVariant;
  color?: TextColor;
  className?: string;
};

export const Text = ({ children, variant = 'body', color = 'default', className, ...rest }: TextProps) => (
  <NativeText {...rest} className={`${variants[variant]} ${colorClass(color)} ${className ?? ''}`}>
    {children}
  </NativeText>
);
