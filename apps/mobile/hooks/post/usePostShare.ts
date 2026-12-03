import { Share } from 'react-native';

export const usePostShare = (title: string, url: string) => ({
  share: () => {
    void Share.share({ title, message: `${title}\n${url}`, url }).catch(() => undefined);
  },
});
