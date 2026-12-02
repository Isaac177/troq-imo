import { ShieldAlert } from 'lucide-react';
import { Button, EmptyState, FadeIn, Section, Skeleton } from '@mungini/ui-web';
import RankingSettingRow from '@/components/searchRanking/RankingSettingRow';
import { useSearchRanking } from '@/hooks/searchRanking/useSearchRanking';

export default function SearchRankingView() {
  const view = useSearchRanking();
  const actions = view.dirty ? (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" disabled={view.saving} onClick={view.discard}>{view.labels.discard}</Button>
      <Button size="sm" loading={view.saving} onClick={() => void view.save()}>{view.labels.save}</Button>
    </div>
  ) : null;
  return (
    <Section title={view.labels.title} description={view.labels.subtitle} actions={actions}>
      {view.forbidden ? (
        <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
      ) : view.failed ? (
        <EmptyState title={view.labels.failed} description={view.labels.failedHint} />
      ) : view.loading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <FadeIn swapKey="settings">
          <div className="flex flex-col gap-6">
            {view.problem ? <p role="alert" className="text-body text-destructive">{view.problem}</p> : null}
            {view.groups.map((group) => (
              <div key={group.id} className="flex flex-col">
                <h2 className="text-title font-semibold">{view.labels.group(group.id)}</h2>
                <p className="text-label text-muted-foreground">{view.labels.groupHint(group.id)}</p>
                <div className="mt-2 flex flex-col divide-y divide-border">
                  {group.items.map((item) => <RankingSettingRow key={item.key} view={view} item={item} />)}
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      )}
    </Section>
  );
}
