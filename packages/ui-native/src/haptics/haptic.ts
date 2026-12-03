import * as Haptics from 'expo-haptics';

export const haptic = {
  confirm: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  toggle: () => Haptics.selectionAsync(),
  threshold: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
};
