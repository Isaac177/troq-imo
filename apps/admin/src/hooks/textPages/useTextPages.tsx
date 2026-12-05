import { cn } from '@mungini/ui-web';
import type { TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { formatDateTime } from '@mungini/utils';
import { useTextPageCopy } from '@/hooks/textPages/useTextPageCopy';
import { useTextPageEditor } from '@/hooks/textPages/useTextPageEditor';
import { useTextPageList } from '@/hooks/textPages/useTextPageList';
import type { TextPageView } from '@/types/textPages/textPages';

export const useTextPages = () => {
  const { translate, french, message } = useTextPageCopy();
  const list = useTextPageList(message, translate);
  const editor = useTextPageEditor(translate, message, list.refresh);

  const columns: TableColumn<TextPageView>[] = [
    {
      key: 'slug',
      header: translate('page'),
      cell: (row) => <span className={cn(textTones.identity, 'font-medium')}>{translate(`pages.${row.slug}`)}</span>,
    },
    {
      key: 'title',
      header: translate('titleColumn'),
      hideBelow: 'sm',
      cell: (row) => <span className="line-clamp-2 break-words">{french ? row.titleFr : row.titleEn}</span>,
    },
    {
      key: 'updatedAt',
      header: translate('updatedAt'),
      cell: (row) => <span className="whitespace-nowrap tabular-nums text-label text-muted-foreground">{formatDateTime(row.updatedAt, list.timezone)}</span>,
    },
  ];

  return {
    ...list,
    columns,
    editor,
    notice: editor.notice,
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      empty: translate('empty'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
    },
  };
};
