import { Eye, BarChart3, BookOpen, CalendarDays, ListTree, MessageSquare, Settings2, Users, Wallet, Megaphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type NavGroup = { id: string; labelKey: string; icon: LucideIcon; modules: string[] };

export const navGroups: NavGroup[] = [
  { id: 'overview', labelKey: 'groupOverview', icon: BarChart3, modules: ['dashboard', 'stats', 'reports'] },
  { id: 'people', labelKey: 'groupPeople', icon: Users, modules: ['owners', 'users', 'guests', 'applications', 'sellerTrust'] },
  { id: 'listings', labelKey: 'groupListings', icon: Megaphone, modules: ['posts', 'postReports', 'listings', 'properties'] },
  { id: 'stays', labelKey: 'groupStays', icon: CalendarDays, modules: ['reservations', 'calendar', 'cases', 'claims', 'reviews', 'tasks'] },
  { id: 'money', labelKey: 'groupMoney', icon: Wallet, modules: ['planPayments', 'plans', 'assistantCredits', 'assistantPricing', 'assistantConsumption', 'credits', 'settlements'] },
  { id: 'insights', labelKey: 'groupInsights', icon: Eye, modules: ['insightsVisitors', 'insightsLive', 'insightsSearch', 'insightsFavourites'] },
  { id: 'messaging', labelKey: 'groupMessaging', icon: MessageSquare, modules: ['chat', 'chatReports', 'notifications'] },
  {
    id: 'catalog',
    labelKey: 'groupCatalog',
    icon: ListTree,
    modules: ['categories', 'attributeDefinitions', 'attributeGroups', 'optionSets', 'amenities', 'propertyTypes', 'documentTypes', 'catalog', 'locations', 'reportReasons', 'moderationSettings', 'searchRanking'],
  },
  { id: 'content', labelKey: 'groupContent', icon: BookOpen, modules: ['textPages', 'agreements'] },
  { id: 'system', labelKey: 'groupSystem', icon: Settings2, modules: ['trash', 'dataCleanup'] },
];

