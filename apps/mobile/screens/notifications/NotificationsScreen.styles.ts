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
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  headingText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  summary: {
    fontSize: 11,
  },
  panel: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  state: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  stateTitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  message: {
    fontSize: 12,
    textAlign: 'center',
  },
  hint: {
    fontSize: 11,
    textAlign: 'center',
  },
  error: {
    fontSize: 11,
  },
});
