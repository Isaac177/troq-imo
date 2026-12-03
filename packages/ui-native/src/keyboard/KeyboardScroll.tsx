import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { styled } from 'nativewind';

export const KeyboardScroll = styled(KeyboardAwareScrollView, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});
