import { useCallback, useState } from 'react';
import { SaveFormat, ImageManipulator } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';
import type { ChatImageUpload } from '@mungini/hooks';

const maxSide = 1600;

export type ChatImageDraft = ChatImageUpload & { uri: string };

export const useChatImage = () => {
  const [image, setImage] = useState<ChatImageDraft | null>(null);
  const [failed, setFailed] = useState(false);

  const pick = useCallback(async () => {
    setFailed(false);
    try {
      const result = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      const asset = result.assets?.[0];
      if (result.canceled || !asset) return;
      const context = ImageManipulator.manipulate(asset.uri);
      if (Math.max(asset.width, asset.height) > maxSide) {
        context.resize(asset.width >= asset.height ? { width: maxSide } : { height: maxSide });
      }
      const rendered = await context.renderAsync();
      const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
      if (!saved.base64) throw new Error('IMAGE_UNREADABLE');
      setImage({ uri: saved.uri, mimeType: 'image/jpeg', content: saved.base64 });
    } catch {
      setFailed(true);
    }
  }, []);

  const clear = useCallback(() => {
    setImage(null);
    setFailed(false);
  }, []);

  return { image, failed, pick, clear };
};
