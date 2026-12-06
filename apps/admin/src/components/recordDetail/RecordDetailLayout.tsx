import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, EmptyState, Skeleton, StatCard } from '@mungini/ui-web';
import DetailSectionTable from '@/components/detail/DetailSectionTable';
import DetailTabs from '@/components/detail/DetailTabs';
import FieldGrid, { type Field } from '@/components/detail/FieldGrid';
import type { RecordDetailState } from '@/hooks/recordDetail/useRecordDetail';

export type Figure = { label: string; value: string; icon: ReactNode };

type Props<R> = {
  view: RecordDetailState<R>;
  backTo: string;
  header: ReactNode;
  badges: ReactNode;
  figures: Figure[];
  fields: Field[];
};

export default function RecordDetailLayout<R>({ view, backTo, header, badges, figures, fields }: Props<R>) {
  const t = view.t;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={backTo}><ArrowLeft aria-hidden="true" />{t('back')}</Link></Button>
      {view.loading && !view.record ? <div aria-label={t('loading')} className="space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div> : null}
      {view.error ? <EmptyState title={view.error} /> : null}
      {view.record ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-0.5">{header}</div>
            <div className="flex flex-wrap items-center gap-2">{badges}</div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {figures.map((figure) => <StatCard key={figure.label} label={figure.label} value={figure.value} icon={figure.icon} />)}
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
          {view.group === 'overview' ? <FieldGrid fields={fields} /> : null}
          {view.def ? (
            <DetailSectionTable key={view.def.key} base={view.base} def={view.def} labels={view.labels} title={t(`sections.${view.def.key}`)} empty={t('empty')} failure={view.failure} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
