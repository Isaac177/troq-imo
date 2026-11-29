import { Building2, CircleCheck, CircleHelp, Compass, FilePlus, ImagePlus, ListChecks, Megaphone, MessageSquareWarning, ScanEye, Search, Send, SquarePen, Tags, Wrench, type LucideIcon } from 'lucide-react';
import type { TextTone } from '@mungini/theme/tones';

type ToolLook = { icon: LucideIcon; tone: TextTone };

const looks: Record<string, ToolLook> = {
  get_creation_context: { icon: Compass, tone: 'place' },
  find_properties: { icon: Search, tone: 'place' },
  get_property: { icon: Building2, tone: 'place' },
  get_property_posts: { icon: Megaphone, tone: 'place' },
  get_property_type_catalog: { icon: Tags, tone: 'place' },
  get_post_readiness: { icon: ListChecks, tone: 'attention' },
  get_moderation_feedback: { icon: MessageSquareWarning, tone: 'attention' },
  analyze_photos: { icon: ScanEye, tone: 'people' },
  attach_photos: { icon: ImagePlus, tone: 'people' },
  create_property_draft: { icon: FilePlus, tone: 'count' },
  create_post_draft: { icon: FilePlus, tone: 'count' },
  update_post_draft: { icon: SquarePen, tone: 'count' },
  submit_post: { icon: Send, tone: 'positive' },
  ask_owner: { icon: CircleHelp, tone: 'attention' },
  finish: { icon: CircleCheck, tone: 'positive' },
};

export const toolLook = (tool: string): ToolLook => looks[tool] ?? { icon: Wrench, tone: 'identity' };
