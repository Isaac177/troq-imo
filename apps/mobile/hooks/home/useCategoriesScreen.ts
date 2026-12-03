import { useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@mungini/i18n';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';
import { chunkPattern } from '@/utils/home/cards';

const rowPattern = [3, 2];

export const useCategoriesScreen = (view: HomeScreenView) => {
  const { t } = useTranslation('mobile');
  const insets = useSafeAreaInsets();
  const [openCode, setOpenCode] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { categoriesOpen, closeCategories, categoryBranches } = view;

  useEffect(() => {
    if (!categoriesOpen) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeCategories();
      return true;
    });
    return () => subscription.remove();
  }, [categoriesOpen, closeCategories]);

  const sections = useMemo(
    () =>
      categoryBranches.map((branch) => ({
        code: branch.code,
        name: branch.name,
        allInLabel: t('categories.allIn', { name: branch.name }),
        rows: chunkPattern(branch.children, rowPattern).map((row, index) => ({
          items: row,
          spacers: Math.max(0, (rowPattern[index % rowPattern.length] ?? 2) - row.length),
        })),
      })),
    [categoryBranches, t],
  );

  return {
    sections,
    openSection: sections.find((item) => item.code === openCode) ?? null,
    sheetOpen,
    openSectionCode: (code: string) => {
      setOpenCode(code);
      setSheetOpen(true);
    },
    closeSection: () => setSheetOpen(false),
    closeLabel: view.labels.close,
    topInset: insets.top,
    bottomInset: insets.bottom,
    showAllLabel: t('categories.showAll'),
    title: view.labels.allCategories,
    backLabel: view.labels.back,
  };
};

export type CategoriesScreenView = ReturnType<typeof useCategoriesScreen>;
