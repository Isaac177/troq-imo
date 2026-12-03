import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';
import PlanCard from '@/components/host/module/PlanCard';
import StatRing from '@/components/host/module/StatRing';
import SectionFrame from '@/components/account/sections/SectionFrame';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import { useHostPlan } from '@/hooks/host/module/useHostPlan';

export default function HostPlanScreen({ ownerId, onClose }: { ownerId: string; onClose: () => void }) {
  const view = useHostPlan(ownerId);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { labels, current } = view;

  return (
    <SectionFrame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' || !current ? (
        <HomeMessage icon="CircleDot" text={labels.error} actionLabel={labels.retry} onAction={view.reload} />
      ) : (
    <ScrollView onScroll={scroll.onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-6">
      <LargeTitle title={labels.title} />
      <View className="mx-4 flex-row items-center gap-4 rounded-2xl bg-card p-4">
        <StatRing ratio={current.ratio} size={56} stroke={7} />
        <View className="flex-1 gap-0.5">
          <Text variant="label" color="muted">
            {labels.current}
          </Text>
          <Text variant="title">{current.name}</Text>
          <Text variant="label" color="muted">
            {labels.used}: {current.used} / {current.limit} · {labels.remaining}: {current.remaining}
          </Text>
          {current.ends ? (
            <Text variant="label" color="muted">
              {labels.endsOn} {current.ends}
            </Text>
          ) : null}
        </View>
      </View>
      <View className="gap-2 px-4">
        <Text variant="bodySemibold">{labels.plans}</Text>
        <View className="gap-3">
          {view.plans.map((card) => (
            <PlanCard key={card.id} card={card} currentLabel={labels.currentBadge} popularLabel={labels.popular} perMonthLabel={labels.perMonth} />
          ))}
        </View>
      </View>
      <View className="gap-2 px-4">
        <Text variant="bodySemibold">{labels.history}</Text>
        {view.payments.length === 0 ? (
          <Text variant="body" color="muted">
            {labels.noPayments}
          </Text>
        ) : (
          <View className="rounded-2xl bg-card">
            {view.payments.map((payment, index) => (
              <View key={payment.id} className={`min-h-14 flex-row items-center justify-between gap-3 px-4 py-3 ${index > 0 ? 'border-t border-border' : ''}`}>
                <View className="flex-1">
                  <Text variant="bodyMedium">{payment.plan}</Text>
                  <Text variant="label" color="muted">
                    {payment.date} · {payment.status}
                  </Text>
                </View>
                <Text variant="bodySemibold">{payment.amount}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
      )}
    </SectionFrame>
  );
}
