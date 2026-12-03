import { View } from 'react-native';
import { Check, Clock, ListChecks, Text } from '@mungini/ui-native';
import PlanPattern from '@/components/host/module/PlanPattern';
import { usePlanCardTheme } from '@/hooks/host/module/usePlanCardTheme';
import type { HostPlanCard } from '@/types/host/plans';

type Props = { card: HostPlanCard; currentLabel: string; popularLabel: string; perMonthLabel: string };

export default function PlanCard({ card, currentLabel, popularLabel, perMonthLabel }: Props) {
  const theme = usePlanCardTheme(card.code);
  const Glyph = theme.icon;

  return (
    <View className="overflow-hidden rounded-2xl p-4" style={{ backgroundColor: theme.base }}>
      {theme.tint ? <View pointerEvents="none" className="absolute inset-0" style={{ backgroundColor: theme.tint, opacity: 0.1 }} /> : null}
      <View pointerEvents="none" className="absolute inset-0">
        <PlanPattern code={card.code} color={theme.pattern} glow={theme.accent} />
      </View>
      <View className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-2">
            <Glyph size={22} color={theme.accent} />
            <Text variant="bodySemibold" style={{ color: theme.title }}>
              {card.name}
            </Text>
          </View>
          {card.current ? (
            <View className="flex-row items-center gap-1">
              <Check size={14} color={theme.muted} />
              <Text variant="label" style={{ color: theme.muted }}>
                {currentLabel}
              </Text>
            </View>
          ) : theme.featured ? (
            <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
              <Text variant="label" style={{ color: theme.title }}>
                {popularLabel}
              </Text>
            </View>
          ) : null}
        </View>
        <View className="gap-0.5">
          <Text variant="title" style={{ color: theme.title }}>
            {card.price}
          </Text>
          {card.monthly ? (
            <Text variant="label" style={{ color: theme.muted, opacity: 0.8 }}>
              {card.monthly} {perMonthLabel}
            </Text>
          ) : null}
        </View>
        <View className="gap-1.5">
          <View className="flex-row items-center gap-2">
            <ListChecks size={16} color={theme.muted} />
            <Text variant="label" style={{ color: theme.muted }}>
              {card.limit}
            </Text>
          </View>
          {card.period ? (
            <View className="flex-row items-center gap-2">
              <Clock size={16} color={theme.muted} />
              <Text variant="label" style={{ color: theme.muted }}>
                {card.period}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}
