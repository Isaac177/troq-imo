import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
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
      <KeyboardAvoidingView className="flex-1" behavior={view.keyboardBehavior} style={view.frame}>
        {scroll && onRefresh ? (
          <RefreshHost onRefresh={onRefresh} onRefreshError={onRefreshError} pattern={refreshPattern}>
            {(pull) => (
              <ScrollView className="flex-1" contentContainerClassName="flex-grow" contentContainerStyle={view.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets {...pull}>
                {children}
              </ScrollView>
            )}
          </RefreshHost>
        ) : scroll ? (
          <ScrollView className="flex-1" contentContainerClassName="flex-grow" contentContainerStyle={view.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            {children}
          </ScrollView>
        ) : (
          <View className="flex-1" style={view.content}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
};
