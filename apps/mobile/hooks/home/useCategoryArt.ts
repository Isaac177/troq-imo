import { useEffect, useState } from 'react';

export const useCategoryArt = (imageUrl: string | null) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    setFailedUrl(null);
  }, [imageUrl]);

  const showImage = imageUrl !== null && failedUrl !== imageUrl;
  return { showImage, onError: () => setFailedUrl(imageUrl) };
};
