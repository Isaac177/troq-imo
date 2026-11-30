import { Input } from '@mungini/ui-web';
import LocationPicker from '@/components/properties/LocationPicker';
import type { PropertyProfileFieldsView } from '@/hooks/properties/usePropertyProfileFields';

type Props = { profile: PropertyProfileFieldsView; city: string; labels: { city: string; neighborhood: string; addressLine: string; locationPrivacy: string; approximateMap: string; mapHint: string; useCurrentLocation: string; locationDenied: string; latitude: string; longitude: string } };

export default function PropertyLocationSection({ profile, city, labels }: Props) {
  const { values, set, setLocation } = profile;
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.city}
        <Input value={city} readOnly aria-label={labels.city} disabled />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.neighborhood}
          <Input value={values.neighborhood} onChange={(event) => set('neighborhood')(event.target.value)} aria-label={labels.neighborhood} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.addressLine}
          <Input value={values.addressLine} onChange={(event) => set('addressLine')(event.target.value)} aria-label={labels.addressLine} />
        </label>
      </div>
      <p className="text-label text-muted-foreground">{labels.locationPrivacy}</p>
      <LocationPicker
        city={city}
        latitude={values.latitude}
        longitude={values.longitude}
        onChange={setLocation}
        labels={{ map: labels.approximateMap, hint: labels.mapHint, current: labels.useCurrentLocation, denied: labels.locationDenied, latitude: labels.latitude, longitude: labels.longitude }}
      />
    </div>
  );
}
