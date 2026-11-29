import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getProduct } from '@/services/product/product.api';

export const useProduct = () => {
  const { client, city } = useSession();
  const [stays, setStays] = useState(false);

  useEffect(() => {
    let active = true;
    void getProduct(client).then((product) => {
      if (active) setStays(Boolean(product?.modules.stays));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  return { stays };
};
