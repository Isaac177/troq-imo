import type { ReactNode } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView, View } from 'react-native';
import { ScreenMesh } from './ScreenMesh';
import { useScreen, type ScreenEdge } from './useScreen';

export type ScreenProps = {
  children: ReactNode;
  edges?: ScreenEdge[];
  scroll?: boolean;
  onRefresh?: () => Promise<unknown>;
  onRefreshError?: (error: unknown) => void;
};

const defaultEdges: ScreenEdge[] = ['top'];

export const Screen = ({ children, edges = defaultEdges, scroll = true, onRefresh, onRefreshError }: ScreenProps) => {
  const view = useScreen({ edges, onRefresh, onRefreshError });

  return (
    <View className="flex-1 bg-background">
      <ScreenMesh />
      <KeyboardAvoidingView className="flex-1" behavior={view.keyboardBehavior} style={view.frame}>
        {scroll ? (
          <ScrollView
            className="flex-1"
            contentContainerClassName="flex-grow"
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            refreshControl={view.refreshable ? <RefreshControl {...view.refreshControl} /> : undefined}
          >
            {children}
          </ScrollView>
        ) : (
          <View className="flex-1">{children}</View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
};
