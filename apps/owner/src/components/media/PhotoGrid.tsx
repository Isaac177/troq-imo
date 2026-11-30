import PhotoTile from '@/components/media/PhotoTile';
import type { PhotoManagerView } from '@/types/media/media';

type Props = { view: PhotoManagerView };

export default function PhotoGrid({ view }: Props) {
  if (view.items.length === 0) return <p className="text-label text-muted-foreground">{view.labels.empty}</p>;
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {view.items.map((item, index) => (
        <PhotoTile
          key={item.key}
          item={item}
          index={index}
          count={view.items.length}
          labels={view.labels}
          selected={view.selected.includes(item.key)}
          onToggle={() => view.toggleSelect(item.key)}
          onRemove={() => view.remove(item.key)}
          onSetCover={() => view.setCover(item.key)}
          onEditAlt={() => view.openAlt(item.key)}
          onMove={(delta) => view.move(item.key, delta)}
          onRetry={() => view.retry(item.key)}
          onCancel={() => view.cancel(item.key)}
          onDragStart={() => view.setDragKey(item.key)}
          onDrop={() => view.dropOn(item.key)}
        />
      ))}
    </ul>
  );
}
