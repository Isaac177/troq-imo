import { ArrowLeft, KeyRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button, EmptyState, Skeleton, StatCard, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import DetailSectionTable from '@/components/detail/DetailSectionTable';
import DetailTabs from '@/components/detail/DetailTabs';
import FieldGrid from '@/components/detail/FieldGrid';
import NameCell from '@/components/table/NameCell';
import UserAccessDrawer from '@/components/users/UserAccessDrawer';
import { useUserDetail } from '@/hooks/userDetail/useUserDetail';
import { useUserOverview } from '@/hooks/userDetail/useUserOverview';

export default function UserDetailView() {
  const { userId = '' } = useParams();
  const view = useUserDetail(userId);
  const overview = useUserOverview(view);
  const t = view.t;
  const record = view.record;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/users"><ArrowLeft aria-hidden="true" />{t('back')}</Link></Button>
      {view.loading && !record ? <div aria-label={t('loading')} className="space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div> : null}
      {view.error ? <EmptyState title={view.error} /> : null}
      {record ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-0.5">
              <NameCell name={overview.name} userId={record.id} className="text-title" />
              <p className="text-label text-muted-foreground">{record.email ?? record.phone ?? ''}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} />
              {view.canAccess ? <Button variant="outline" size="sm" icon={<KeyRound />} collapseLabel aria-label={t('access')} title={t('access')} onClick={() => view.setAccessOpen(true)}>{t('access')}</Button> : null}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {overview.figures.map((figure) => <StatCard key={figure.label} label={figure.label} value={figure.value} icon={figure.icon} />)}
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
          {view.group === 'overview' ? <FieldGrid fields={overview.fields} /> : null}
          {view.def ? <DetailSectionTable key={view.def.key} base={view.base} def={view.def} labels={view.labels} title={t(`sections.${view.def.key}`)} empty={t('empty')} failure={view.failure} /> : null}
        </div>
      ) : null}
      <UserAccessDrawer userId={view.accessOpen ? userId : null} onClose={() => view.setAccessOpen(false)} onSaved={view.refresh} />
    </div>
  );
}
