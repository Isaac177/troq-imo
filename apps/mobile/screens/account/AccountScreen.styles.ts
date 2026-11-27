import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  panel: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  form: {
    padding: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  inlineError: {
    fontSize: 11,
  },
  saved: {
    fontSize: 11,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 12,
    textAlign: 'center',
  },
});
