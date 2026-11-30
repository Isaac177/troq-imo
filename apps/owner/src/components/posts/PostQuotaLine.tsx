import { usePostQuota } from '@/hooks/posts/usePostQuota';

type Props = { ownerId: string };

export default function PostQuotaLine({ ownerId }: Props) {
  const line = usePostQuota(ownerId);
  return line ? <p className="text-label text-muted-foreground">{line}</p> : null;
}
