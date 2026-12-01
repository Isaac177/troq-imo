import { useRouter } from 'next/navigation';
import { useSession } from '@mungini/session';

export const useRequireSignIn = () => {
  const router = useRouter();
  const { status } = useSession();
  const signedIn = status === 'authenticated';

  return {
    signedIn,
    require: () => {
      if (signedIn) return true;
      router.push('/login');
      return false;
    },
  };
};
