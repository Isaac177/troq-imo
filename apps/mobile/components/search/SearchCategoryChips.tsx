import { View } from 'react-native';
import TileRow from '@/components/search/TileRow';
import type { SearchScreenView } from '@/hooks/search/useSearchScreen';

export default function SearchCategoryChips({ view }: { view: SearchScreenView }) {
  const roots = [{ code: '', name: view.labels.all, icon: 'LayoutGrid' }, ...view.roots.map((item) => ({ code: item.code, name: item.name, icon: item.icon }))];
  const children = view.children.map((item) => ({ code: item.code, name: item.name, icon: item.icon }));

  return (
    <View className="gap-2 pb-2">
      <TileRow items={roots} value={view.rootCode ?? ''} onChange={(code) => view.pickRoot(code === '' ? null : code)} />
      {children.length > 0 ? <TileRow items={children} value={view.category === view.rootCode ? '' : (view.category ?? '')} onChange={view.pickChild} /> : null}
    </View>
  );
}
