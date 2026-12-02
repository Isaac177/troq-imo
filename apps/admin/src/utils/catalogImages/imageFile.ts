import { IMAGE_MAX_BYTES, IMAGE_MIME_TYPES, type ImageProblem } from '@/types/catalogImages/catalogImages';

export const checkImageFile = (file: File): ImageProblem | null => {
  if (!IMAGE_MIME_TYPES.includes(file.type)) return 'type';
  if (file.size > IMAGE_MAX_BYTES) return 'size';
  return null;
};

export const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('read'));
  reader.onload = () => {
    const value = typeof reader.result === 'string' ? reader.result : '';
    const comma = value.indexOf(',');
    resolve(comma >= 0 ? value.slice(comma + 1) : value);
  };
  reader.readAsDataURL(file);
});
