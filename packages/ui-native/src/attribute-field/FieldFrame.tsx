import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { fieldStyles } from './fieldStyles';

type FieldFrameProps = {
  label: string;
  help?: string | null;
  error?: string;
  required?: boolean;
  hideLabel?: boolean;
  children: ReactNode;
};

export const FieldFrame = ({ label, help, error, required, hideLabel, children }: FieldFrameProps) => {
  const colors = useNativeTheme();
  return (
    <View style={fieldStyles.frame}>
      {hideLabel ? null : (
        <Text style={[fieldStyles.label, { color: colors.mutedForeground }]}>
          {label}
          {required ? ' *' : ''}
        </Text>
      )}
      {children}
      {help && !error ? <Text style={[fieldStyles.help, { color: colors.mutedForeground }]}>{help}</Text> : null}
      {error ? (
        <Text accessibilityRole="alert" style={[fieldStyles.error, { color: colors.destructive }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};
