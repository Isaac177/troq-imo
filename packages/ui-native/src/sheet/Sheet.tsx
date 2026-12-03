import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardProvider } from 'react-native-keyboard-controller';
import { KeyboardScroll } from '../keyboard/KeyboardScroll';
import Animated from 'react-native-reanimated';
import { Text } from '../text/Text';
import { X } from '../icon/icons';
import { useNativeTheme } from '../theme/useNativeTheme';
import { useSheet } from './useSheet';

type SheetProps = {
  visible: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export const Sheet = ({ visible, title, closeLabel, onClose, children, footer }: SheetProps) => {
  const sheet = useSheet({ visible });
  const colors = useNativeTheme();

  return (
    <Modal visible={sheet.mounted} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View className="absolute inset-0" style={[{ backgroundColor: colors.scrim }, sheet.backdropStyle]}>
          <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} className="flex-1" onPress={onClose} />
        </Animated.View>
        <Animated.View
          className="rounded-t-3xl bg-card"
          style={[{ maxHeight: sheet.maxHeight, flexShrink: 1, paddingBottom: sheet.bottomInset + 8 }, sheet.sheetStyle]}
        >
          <View className="items-center pt-2">
            <View className="h-1 w-10 rounded-full bg-border" />
          </View>
          <View className="flex-row items-center justify-between px-4 pb-1 pt-3">
            <Text variant="title">{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} hitSlop={10} onPress={onClose} className="size-10 items-center justify-center rounded-full bg-muted active:opacity-70">
              <X size={16} color={colors.mutedForeground} />
            </Pressable>
          </View>
          <KeyboardScroll contentContainerClassName="px-2 pb-2" bottomOffset={24} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </KeyboardScroll>
          {footer ? <View className="px-4 pt-2">{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
      </KeyboardProvider>
    </Modal>
  );
};
