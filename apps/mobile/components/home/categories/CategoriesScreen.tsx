import { ScrollView } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import CategoriesHeader from '@/components/home/categories/CategoriesHeader';
import CategorySection from '@/components/home/categories/CategorySection';
import CategorySectionSheet from '@/components/home/categories/CategorySectionSheet';
import CategoryShowAll from '@/components/home/categories/CategoryShowAll';
import { useCategoriesScreen } from '@/hooks/home/useCategoriesScreen';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';

type Props = {
  view: HomeScreenView;
};

export default function CategoriesScreen({ view }: Props) {
  const screen = useCategoriesScreen(view);

  return (
    <Animated.View
      entering={SlideInRight.duration(260)}
      exiting={SlideOutRight.duration(220)}
      className="absolute inset-0 bg-background"
      style={{ paddingTop: screen.topInset }}
    >
      <CategoriesHeader title={screen.title} backLabel={screen.backLabel} onBack={view.closeCategories} />
      <ScrollView className="flex-1" contentContainerClassName="gap-6 px-4 pt-3" contentContainerStyle={{ paddingBottom: screen.bottomInset + 24 }}>
        <CategoryShowAll label={screen.showAllLabel} selected={view.category === null} onPress={() => view.pickCategory(null)} />
        {screen.sections.map((section) => (
          <CategorySection key={section.code} section={section} selected={view.category} onPick={view.pickCategory} onOpen={screen.openSectionCode} />
        ))}
      </ScrollView>
      <CategorySectionSheet
        section={screen.openSection}
        open={screen.sheetOpen}
        selected={view.category}
        closeLabel={screen.closeLabel}
        onClose={screen.closeSection}
        onPick={view.pickCategory}
      />
    </Animated.View>
  );
}
