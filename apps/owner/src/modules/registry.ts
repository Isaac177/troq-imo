import { Activity, Coins, FilePen, Sparkles, BarChart3, BadgePercent, Bell, Megaphone, Layers, Building2, CalendarDays, CalendarRange, ClipboardCheck, FolderOpen, LayoutDashboard, LayoutTemplate, ListChecks, MessageSquare, ReceiptText, Settings, Star, Users, Wallet } from 'lucide-react';
import ReportsView from '@/views/reports/ReportsView';
import DashboardView from '@/views/dashboard/DashboardView';
import PropertyRoutes from '@/views/properties/PropertyRoutes';
import ReservationsView from '@/views/reservations/ReservationsView';
import MessagesView from '@/views/messages/MessagesView';
import CalendarView from '@/views/calendar/CalendarView';
import CreditsView from '@/views/credits/CreditsView';
import RatesView from '@/views/rates/RatesView';
import ReviewsView from '@/views/reviews/ReviewsView';
import TeamView from '@/views/team/TeamView';
import OnboardingView from '@/views/onboarding/OnboardingView';
import NotificationsView from '@/views/notifications/NotificationsView';
import SettingsView from '@/views/settings/SettingsView';
import TasksView from '@/views/tasks/TasksView';
import TemplatesView from '@/views/templates/TemplatesView';
import PostRoutes from '@/views/posts/PostRoutes';
import DraftsView from '@/views/drafts/DraftsView';
import AssistantRoutes from '@/views/assistant/AssistantRoutes';
import AssistantCreditsPage from '@/views/assistant/CreditsView';
import PlanView from '@/views/plans/PlanView';
import StatsView from '@/views/stats/StatsView';
import CasesView from '@/views/cases/CasesView';
import SettlementsView from '@/views/settlements/SettlementsView';
import type { ModuleDefinition } from '@/types/modules/module';

export const moduleRegistry: ModuleDefinition[] = [
  {
    id: 'stats', component: StatsView,
    labelKey: 'navStats',
    section: 'sectionWorkspace',
    route: '/stats',
    icon: Activity,
    permission: 'analytics.read',
  },
  {
    id: 'dashboard', requires: 'stays', component: DashboardView,
    labelKey: 'navDashboard',
    section: 'sectionWorkspace',
    route: '/',
    icon: LayoutDashboard,
    permission: 'analytics.read',
  },
  {
    id: 'reports', requires: 'stays', component: ReportsView, labelKey: 'navReports',
    section: 'sectionWorkspace', route: '/reports', icon: BarChart3, permission: 'analytics.read',
  },
  {
    id: 'properties', component: PropertyRoutes,
    labelKey: 'navProperties',
    section: 'sectionWorkspace',
    route: '/properties',
    icon: Building2,
    permission: 'properties.read',
  },
  {
    id: 'drafts', component: DraftsView,
    labelKey: 'navDrafts',
    section: 'sectionWorkspace',
    route: '/drafts',
    icon: FilePen,
    permission: 'offers.read',
  },
  {
    id: 'posts', component: PostRoutes,
    labelKey: 'navPosts',
    section: 'sectionWorkspace',
    route: '/posts',
    icon: Megaphone,
    permission: 'offers.read',
  },
  {
    id: 'assistant', component: AssistantRoutes,
    labelKey: 'navAssistant',
    section: 'sectionWorkspace',
    route: '/assistant',
    icon: Sparkles,
    permission: 'offers.read',
  },
  {
    id: 'assistantCredits', component: AssistantCreditsPage,
    labelKey: 'navAssistantCredits',
    section: 'sectionWorkspace',
    route: '/buy-credits',
    icon: Coins,
    permission: 'plans.purchase',
  },
  {
    id: 'plan', component: PlanView,
    labelKey: 'navPlan',
    section: 'sectionWorkspace',
    route: '/plan',
    icon: Layers,
    permission: 'plans.read',
  },
  {
    id: 'reservations', requires: 'stays', component: ReservationsView,
    labelKey: 'navReservations',
    section: 'sectionWorkspace',
    route: '/reservations',
    icon: CalendarDays,
    permission: 'reservations.read',
  },
  {
    id: 'tasks', requires: 'stays', component: TasksView,
    labelKey: 'navTasks',
    section: 'sectionWorkspace',
    route: '/tasks',
    icon: ListChecks,
    permissions: ['operations.checkin', 'operations.housekeeping', 'operations.maintenance'],
  },
  {
    id: 'cases', requires: 'stays', component: CasesView,
    labelKey: 'navCases',
    section: 'sectionWorkspace',
    route: '/cases',
    icon: FolderOpen,
    permission: 'reservations.read',
  },
  {
    id: 'templates', requires: 'stays', component: TemplatesView,
    labelKey: 'navTemplates',
    section: 'sectionWorkspace',
    route: '/accommodation-types',
    icon: LayoutTemplate,
    permission: 'properties.read',
  },
  {
    id: 'messages', requires: 'stays', component: MessagesView,
    labelKey: 'navMessages',
    section: 'sectionWorkspace',
    route: '/messages',
    icon: MessageSquare,
    permission: 'messages.write',
  },
  {
    id: 'calendar', requires: 'stays', component: CalendarView,
    labelKey: 'navCalendar',
    section: 'sectionWorkspace',
    route: '/calendar',
    icon: CalendarRange,
    permission: 'reservations.read',
  },
  {
    id: 'credits', requires: 'stays', component: CreditsView,
    labelKey: 'navCredits',
    section: 'sectionWorkspace',
    route: '/credits',
    icon: Wallet,
    permission: 'billing.read',
  },
  {
    id: 'settlements', requires: 'stays', component: SettlementsView,
    labelKey: 'navSettlements',
    section: 'sectionWorkspace',
    route: '/settlements',
    icon: ReceiptText,
    permission: 'billing.read',
  },
  {
    id: 'rates', requires: 'stays', component: RatesView,
    labelKey: 'navRates',
    section: 'sectionWorkspace',
    route: '/rates',
    icon: BadgePercent,
    permission: 'properties.read',
  },
  {
    id: 'reviews', requires: 'stays', component: ReviewsView,
    labelKey: 'navReviews',
    section: 'sectionWorkspace',
    route: '/reviews',
    icon: Star,
    permission: 'reviews.write',
  },
  {
    id: 'team', component: TeamView,
    labelKey: 'navTeam',
    section: 'sectionWorkspace',
    route: '/team',
    icon: Users,
    permission: 'owners.team',
  },
  {
    id: 'onboarding', component: OnboardingView,
    labelKey: 'navOnboarding',
    section: 'sectionAccount',
    route: '/onboarding',
    icon: ClipboardCheck,
  },
  {
    id: 'notifications', component: NotificationsView,
    labelKey: 'navNotifications',
    section: 'sectionAccount',
    route: '/notifications',
    icon: Bell,
  },
  {
    id: 'settings', component: SettingsView,
    labelKey: 'navSettings',
    section: 'sectionAccount',
    route: '/settings',
    icon: Settings,
  },
];
