import LoginView from '@/views/auth/LoginView';

type Props = { searchParams: Promise<{ returnTo?: string }> };

export default async function Page({ searchParams }: Props) {
  const { returnTo } = await searchParams;
  return <LoginView returnTo={returnTo} tab="register" />;
}
