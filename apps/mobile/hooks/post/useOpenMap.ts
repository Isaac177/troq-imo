import { Linking } from 'react-native';

export const useOpenMap = (latitude: number | null, longitude: number | null) => ({
  mapped: latitude !== null && longitude !== null,
  open: () => void Linking.openURL(`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`),
});
