import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const maxSide = 1600;

export type PreparedPhoto = { uri: string; fileName: string; mimeType: string; contentBase64: string };

export const preparePhoto = async (asset: { uri: string; width: number; height: number }, index: number): Promise<PreparedPhoto> => {
  const context = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > maxSide) {
    context.resize(asset.width >= asset.height ? { width: maxSide } : { height: maxSide });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!saved.base64) throw new Error('IMAGE_UNREADABLE');
  return { uri: saved.uri, fileName: `photo-${Date.now()}-${index}.jpg`, mimeType: 'image/jpeg', contentBase64: saved.base64 };
};
