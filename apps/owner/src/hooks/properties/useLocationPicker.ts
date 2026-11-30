import { useMemo, useState } from 'react';

const CENTERS: Record<string, { lat: number; lng: number }> = {
  GOMA: { lat: -1.677, lng: 29.228 },
  KIN: { lat: -4.325, lng: 15.322 },
};

export const useLocationPicker = (city: string, latitude: string, longitude: string, onChange: (lat: string, lng: string) => void) => {
  const center = CENTERS[city] ?? { lat: -1.677, lng: 29.228 };
  const [status, setStatus] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const span = 0.08;
  const marker = useMemo(() => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return {
      left: Math.min(100, Math.max(0, ((lng - (center.lng - span / 2)) / span) * 100)),
      top: Math.min(100, Math.max(0, (((center.lat + span / 2) - lat) / span) * 100)),
    };
  }, [latitude, longitude, center.lat, center.lng]);

  const pick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const lng = center.lng - span / 2 + x * span;
    const lat = center.lat + span / 2 - y * span;
    onChange(lat.toFixed(6), lng.toFixed(6));
    setStatus(null);
  };

  const useCurrent = () => {
    if (!navigator.geolocation) {
      setStatus('unavailable');
      return;
    }
    setLocating(true);
    setStatus(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange(position.coords.latitude.toFixed(6), position.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setStatus('denied');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return { center, marker, pick, useCurrent, status, locating, city };
};
