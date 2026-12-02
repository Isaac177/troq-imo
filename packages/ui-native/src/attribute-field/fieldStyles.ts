import { StyleSheet } from 'react-native';

export const fieldStyles = StyleSheet.create({
  frame: { gap: 4 },
  label: { fontSize: 11 },
  help: { fontSize: 11 },
  error: { fontSize: 11 },
  control: {
    minHeight: 36,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 12,
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grow: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
});
