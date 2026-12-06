import { StatCard } from '@mungini/ui-web';
import DetailSectionTable from '@/components/detail/DetailSectionTable';
import DetailTabs from '@/components/detail/DetailTabs';
import type { EntityTabsView } from '@/hooks/entityTabs/useEntityTabs';

export default function EntityTabsPanel({ view }: { view: EntityTabsView }) {
  const t = view.t;
  if (view.error) return <p role="alert" className="text-label text-destructive">{view.error}</p>;
  if (!view.ready) return null;
  return (
    <div className="flex flex-col gap-4 border-t border-border pt-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6">
        {view.figures.map((figure) => <StatCard key={figure.key} label={figure.label} value={figure.value} />)}
      </div>
      <DetailTabs
        groups={view.groups}
        group={view.group}
        section={view.section}
        counts={view.counts}
        groupLabel={(key) => t(`groups.${key}`)}
        sectionLabel={(key) => t(`sections.${key}`)}
        onGroup={view.chooseGroup}
        onSection={view.chooseSection}
      />
      {view.def ? <DetailSectionTable key={view.def.key} base={view.base} def={view.def} labels={view.labels} title={t(`sections.${view.def.key}`)} empty={t('empty')} failure={view.failure} /> : null}
    </div>
  );
}
