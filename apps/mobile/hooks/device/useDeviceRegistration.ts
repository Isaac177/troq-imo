import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { registerDevice, saveDevicePreferences } from '@/services/device/device.api';
import { readDeviceId, writeDeviceId } from '@/storage/deviceId';

const timezone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
};

export const useDeviceRegistration = () => {
  const { client, city } = useSession();
  const { i18n } = useTranslation();
  const [deviceId, setDeviceId] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void readDeviceId()
      .then((existing) => registerDevice(client, { deviceId: existing ?? undefined, locale: i18n.language, timezone: timezone() }))
      .then(async (device) => {
        if (!live) return;
        writeDeviceId(device.deviceId);
        setDeviceId(device.deviceId);
        await saveDevicePreferences(client, device.deviceId, { language: i18n.language, city });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, i18n.language, city]);

  return deviceId;
};
