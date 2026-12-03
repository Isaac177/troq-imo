import type { ReactNode } from 'react';
import { View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { KeyboardScroll } from '../keyboard/KeyboardScroll';
import { RefreshHost } from '../refresh/RefreshHost';
import type { RefreshPattern } from '../refresh/refreshTypes';
import { ScreenMesh } from './ScreenMesh';
import { useScreen, type ScreenEdge } from './useScreen';

export type ScreenProps = {
  children: ReactNode;
  edges?: ScreenEdge[];
  scroll?: boolean;
  onRefresh?: () => Promise<unknown>;
  onRefreshError?: (error: unknown) => void;
  refreshPattern?: RefreshPattern;
};

const defaultEdges: ScreenEdge[] = ['top'];

export const Screen = ({ children, edges = defaultEdges, scroll = true, onRefresh, onRefreshError, refreshPattern }: ScreenProps) => {
  const view = useScreen({ edges });

  return (
    <View className="flex-1 bg-background">
      <ScreenMesh />
      <KeyboardAvoidingView behavior={view.keyboardBehavior} style={view.frame}>
        {scroll && onRefresh ? (
          <RefreshHost onRefresh={onRefresh} onRefreshError={onRefreshError} pattern={refreshPattern}>
            {(pull) => (
              <KeyboardScroll className="flex-1" contentContainerClassName="flex-grow" contentContainerStyle={view.content} bottomOffset={24} keyboardShouldPersistTaps="handled" {...pull}>
                {children}
              </KeyboardScroll>
            )}
          </RefreshHost>
        ) : scroll ? (
          <KeyboardScroll className="flex-1" contentContainerClassName="flex-grow" contentContainerStyle={view.content} bottomOffset={24} keyboardShouldPersistTaps="handled">
            {children}
          </KeyboardScroll>
        ) : (
          <View className="flex-1" style={view.content}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
};
