import Link from 'next/link';

type Props = { legal: { prefix: string; terms: string; and: string; privacy: string } };

export default function AuthLegalNote({ legal }: Props) {
  const link = 'text-foreground underline underline-offset-2 transition-colors duration-200 ease-in-out hover:text-primary';
  return (
    <p className="text-center text-label text-muted-foreground">
      {legal.prefix}{' '}
      <Link href="/terms" target="_blank" rel="noopener" className={link}>{legal.terms}</Link>{' '}
      {legal.and}{' '}
      <Link href="/privacy" target="_blank" rel="noopener" className={link}>{legal.privacy}</Link>.
    </p>
  );
}
