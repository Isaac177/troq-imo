import { Button, Input, Num } from '@mungini/ui-web';
import { LocateFixed, MapPin } from 'lucide-react';
import { useLocationPicker } from '@/hooks/properties/useLocationPicker';

type Props = {
  city: string;
  latitude: string;
  longitude: string;
  onChange: (lat: string, lng: string) => void;
  labels: { map: string; hint: string; current: string; denied: string; latitude: string; longitude: string };
};

export default function LocationPicker({ city, latitude, longitude, onChange, labels }: Props) {
  const view = useLocationPicker(city, latitude, longitude, onChange);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-label text-muted-foreground">{labels.map}</p>
        <Button type="button" variant="outline" size="sm" icon={<LocateFixed />} loading={view.locating} onClick={view.useCurrent}>{labels.current}</Button>
      </div>
      <div
        role="button"
        tabIndex={0}
        aria-label={labels.map}
        onClick={view.pick}
        className="relative h-44 w-full overflow-hidden rounded-card border border-border bg-muted transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-56"
      >
        {view.marker ? (
          <span className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${view.marker.left}%`, top: `${view.marker.top}%` }}>
            <MapPin className="size-6 text-tone-problem" aria-hidden="true" />
          </span>
        ) : (
          <p className="absolute inset-0 flex items-center justify-center px-4 text-center text-label text-muted-foreground">{labels.hint}</p>
        )}
      </div>
      <p className="text-label text-muted-foreground">{labels.hint}</p>
      {view.status === 'denied' ? <p role="alert" className="text-label text-destructive">{labels.denied}</p> : null}
      {view.status === 'unavailable' ? <p role="alert" className="text-label text-destructive">{labels.denied}</p> : null}
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.latitude}
          <Input inputMode="decimal" value={latitude} onChange={(event) => onChange(event.target.value, longitude)} aria-label={labels.latitude} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.longitude}
          <Input inputMode="decimal" value={longitude} onChange={(event) => onChange(latitude, event.target.value)} aria-label={labels.longitude} />
        </label>
      </div>
      {latitude && longitude ? <p className="text-label text-muted-foreground"><Num value={Number(latitude)} />, <Num value={Number(longitude)} /></p> : null}
    </div>
  );
}
