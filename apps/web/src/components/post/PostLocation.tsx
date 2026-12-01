import { ExternalLink, MapPin } from 'lucide-react';
import { Button } from '@mungini/ui-web';

type Props = { place: string; note: string; latitude: number | null | undefined; longitude: number | null | undefined; mapsLabel: string };

export default function PostLocation({ place, note, latitude, longitude, mapsLabel }: Props) {
  const mapped = latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined;

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="flex items-start gap-1.5 text-body">
        <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {place}
      </p>
      <p className="text-label text-muted-foreground">{note}</p>
      {mapped ? (
        <Button asChild variant="outline" size="sm">
          <a href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden="true" />
            {mapsLabel}
          </a>
        </Button>
      ) : null}
    </div>
  );
}
