import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { House, LayoutGrid, MessageCircle, Menu } from '@mungini/ui-native';
import type { HostModuleView } from '@/hooks/host/module/useHostModule';
import type { HostTab } from '@/types/host/module';

const icons = { overview: House, posts: LayoutGrid, messages: MessageCircle, more: Menu };
const order: HostTab[] = ['overview', 'posts', 'messages', 'more'];

export const useHostTabBar = (module: HostModuleView) => {
  const insets = useSafeAreaInsets();

  return {
    bottomInset: insets.bottom,
    postLabel: module.labels.newPost,
    post: module.newPost,
    tabs: order.map((value) => ({ value, icon: icons[value], label: module.labels.tabs[value], active: module.tab === value, select: () => module.changeTab(value) })),
  };
};
