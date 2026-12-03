import * as Haptics from 'expo-haptics';

export const haptic = {
  confirm: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  toggle: () => Haptics.selectionAsync(),
  failure: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  threshold: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
};
