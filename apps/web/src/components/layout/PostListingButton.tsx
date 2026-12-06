'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { useSiteHeader } from '@/hooks/layout/useSiteHeader';

export default function PostListingButton() {
  const header = useSiteHeader();

  return (
    <Button asChild className="hidden bg-gold text-gold-foreground hover:bg-gold-hover md:inline-flex md:h-10">
      <Link href="/post">
        <Plus aria-hidden="true" />
        {header.labels.postListing}
      </Link>
    </Button>
  );
}
