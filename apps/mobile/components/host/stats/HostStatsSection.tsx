import { ActivityIndicator, View } from 'react-native';
import { Button, Text, useNativeTheme } from '@mungini/ui-native';
import ColumnsChart from '@/components/host/stats/ColumnsChart';
import DonutChart from '@/components/host/stats/DonutChart';
import FunnelList from '@/components/host/stats/FunnelList';
import StatsKpiGrid from '@/components/host/stats/StatsKpiGrid';
import { PostRows, QualityRows, TipRows } from '@/components/host/stats/StatsListRows';
import StatsRange from '@/components/host/stats/StatsRange';
import TrendChart from '@/components/host/stats/TrendChart';
import { useHostStats } from '@/hooks/host/stats/useHostStats';

function Block({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View className="gap-2 px-4">
      <View>
        <Text variant="bodySemibold">{title}</Text>
        {hint ? (
          <Text variant="label" color="muted">
            {hint}
          </Text>
        ) : null}
      </View>
      <View className="rounded-2xl bg-card p-4">{children}</View>
    </View>
  );
}

export default function HostStatsSection({ ownerId, offerId }: { ownerId: string; offerId?: string }) {
  const stats = useHostStats(ownerId, offerId);
  const colors = useNativeTheme();
  const { labels, data } = stats;

  return (
    <View className="gap-5">
      <View className="px-4">
        <StatsRange items={stats.rangeItems} value={stats.days} onChange={stats.setDays} />
      </View>
      {stats.state === 'loading' && !data ? (
        <View className="items-center py-10">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}
      {stats.state === 'error' ? (
        <View className="items-center gap-3 px-4 py-6">
          <Text variant="body" color="muted">
            {labels.error}
          </Text>
          <Button label={labels.retry} variant="outline" onPress={stats.reload} />
        </View>
      ) : null}
      {data ? (
        <>
          <View className="px-4">
            <StatsKpiGrid items={stats.kpis.headline} caption={stats.previousLabel} />
          </View>
          {stats.hasTraffic ? (
            <>
              <Block title={labels.trend}>
                <TrendChart series={data.series} first={stats.format.shortDay(data.series[0]?.day ?? '')} last={stats.format.shortDay(data.series[data.series.length - 1]?.day ?? '')} viewsLabel={labels.views} impressionsLabel={labels.impressions} />
              </Block>
              <Block title={labels.funnel} hint={labels.funnelHint}>
                <FunnelList items={stats.breakdowns.funnel} />
              </Block>
              <Block title={labels.sources}>
                <DonutChart items={stats.breakdowns.sources} />
              </Block>
              <Block title={labels.devices}>
                <DonutChart items={stats.breakdowns.devices} />
              </Block>
              <Block title={labels.hours} hint={labels.hoursHint}>
                <ColumnsChart items={stats.breakdowns.hours} labelEvery={3} />
              </Block>
              <Block title={labels.weekdays}>
                <ColumnsChart items={stats.breakdowns.weekdays} />
              </Block>
              <Block title={labels.quality}>
                <QualityRows items={stats.kpis.quality} />
              </Block>
              {stats.posts.length > 1 ? (
                <Block title={labels.topPosts}>
                  <PostRows items={stats.posts} />
                </Block>
              ) : null}
            </>
          ) : (
            <View className="px-4">
              <Text variant="bodySemibold">{labels.emptyTitle}</Text>
              <Text variant="body" color="muted">
                {labels.emptyBody}
              </Text>
            </View>
          )}
          <Block title={labels.tips}>
            <TipRows items={stats.tips} empty={labels.tipsEmpty} />
          </Block>
        </>
      ) : null}
    </View>
  );
}
