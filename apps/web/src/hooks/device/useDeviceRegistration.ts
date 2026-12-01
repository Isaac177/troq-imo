import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { registerDevice, saveDevicePreferences } from '@/services/device/device.api';
import { deviceKindNow, deviceTimezone } from '@/utils/device/deviceInfo';
import { readDeviceId, writeDeviceId } from '@/utils/device/deviceStore';

export const useDeviceRegistration = () => {
  const { client, city } = useSession();
  const { i18n } = useTranslation();
  const [deviceId, setDeviceId] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const existing = readDeviceId();
    void registerDevice(client, { deviceId: existing ?? undefined, locale: i18n.language, timezone: deviceTimezone(), deviceKind: deviceKindNow() })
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
