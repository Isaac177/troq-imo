export const readBase64 = (file: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => {
    const value = typeof reader.result === 'string' ? reader.result : '';
    resolve(value.includes(',') ? value.slice(value.indexOf(',') + 1) : value);
  };
  reader.onerror = () => reject(new Error('read'));
  reader.readAsDataURL(file);
});

export const IMAGE_TYPES = ['image/jpeg', 'image/png'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
