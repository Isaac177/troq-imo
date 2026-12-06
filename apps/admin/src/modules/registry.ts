import { MessageSquare, Activity, UserCog, Coins, Banknote, Tag, Layers, Megaphone, Flag, BarChart3, Bell, Building2, ClipboardList, FileCheck2, FileText, Gauge, Siren, UserCheck, FolderOpen, Group, ListTree, MapPin, Home, LayoutDashboard, LayoutTemplate, ListChecks, Network, SlidersHorizontal, ReceiptText, ScrollText, ShieldAlert, Star, Tags, Users, Wallet, CalendarDays, TrendingUp, Trash2, Eraser, MonitorSmartphone, Radio, Search, Heart } from 'lucide-react';
import ReportsView from '@/views/reports/ReportsView';
import DashboardView from '@/views/dashboard/DashboardView';
import ApplicationRoutes from '@/views/applications/ApplicationRoutes';
import OwnerRoutes from '@/views/owners/OwnerRoutes';
import UserRoutes from '@/views/users/UserRoutes';
import GuestRoutes from '@/views/guests/GuestRoutes';
import ReservationRoutes from '@/views/reservations/ReservationRoutes';
import CalendarView from '@/views/calendar/CalendarView';
import ReviewRoutes from '@/views/reviews/ReviewRoutes';
import CaseRoutes from '@/views/cases/CaseRoutes';
import ListingReviewsView from '@/views/listings/ListingReviewsView';
import ClaimRoutes from '@/views/claims/ClaimRoutes';
import PropertyRoutes from '@/views/properties/PropertyRoutes';
import ChatRoutes from '@/views/chat/ChatRoutes';
import ChatReportRoutes from '@/views/chat/ChatReportRoutes';
import NotificationsView from '@/views/notifications/NotificationsView';
import TaskRoutes from '@/views/tasks/TaskRoutes';
import CreditRoutes from '@/views/credits/CreditRoutes';
import AmenitiesView from '@/views/amenities/AmenitiesView';
import CatalogView from '@/views/catalog/CatalogView';
import AttributeDefinitionsView from '@/views/attributes/AttributeDefinitionsView';
import AttributeGroupsView from '@/views/attributeGroups/AttributeGroupsView';
import PropertyTypesView from '@/views/propertyTypes/PropertyTypesView';
import DocumentTypesView from '@/views/documentTypes/DocumentTypesView';
import ReportReasonsView from '@/views/reportReasons/ReportReasonsView';
import SearchRankingView from '@/views/searchRanking/SearchRankingView';
import TrustRoutes from '@/views/sellerTrust/TrustRoutes';
import ModerationSettingsView from '@/views/moderationSettings/ModerationSettingsView';
import LocationsView from '@/views/locations/LocationsView';
import OptionSetRoutes from '@/views/optionSets/OptionSetRoutes';
import CategoryRoutes from '@/views/categories/CategoryRoutes';
import AgreementsView from '@/views/agreements/AgreementsView';
import TextPagesView from '@/views/textPages/TextPagesView';
import SettlementRoutes from '@/views/settlements/SettlementRoutes';
import PostRoutes from '@/views/posts/PostRoutes';
import PostReportsView from '@/views/postReports/PostReportsView';
import PlanRoutes from '@/views/plans/PlanRoutes';
import PlanPaymentRoutes from '@/views/planPayments/PlanPaymentRoutes';
import StatsView from '@/views/stats/StatsView';
import AssistantCreditRoutes from '@/views/assistantCredits/AssistantCreditRoutes';
import AssistantPricingView from '@/views/assistantPricing/AssistantPricingView';
import AssistantConsumptionRoutes from '@/views/assistantConsumption/AssistantConsumptionRoutes';
import VisitorsView from '@/views/insights/VisitorsView';
import LiveView from '@/views/insights/LiveView';
import SearchInsightsView from '@/views/insights/SearchInsightsView';
import FavouritesInsightsView from '@/views/insights/FavouritesInsightsView';
import TrashView from '@/views/trash/TrashView';
import DataCleanupView from '@/views/dataCleanup/DataCleanupView';
import type { ModuleDefinition } from '@/types/modules/module';

export const moduleRegistry: ModuleDefinition[] = [
  {
    id: 'stats', component: StatsView,
    labelKey: 'navStats',
    section: 'sectionPlatform',
    route: '/stats',
    icon: Activity,
    permission: 'offers.moderate',
  },
  {
    id: 'dashboard', requires: 'stays',
    component: DashboardView,
    labelKey: 'navDashboard',
    section: 'sectionPlatform',
    route: '/',
    icon: LayoutDashboard,
    permission: 'properties.moderate',
  },
  {
    id: 'reports', requires: 'stays', component: ReportsView, labelKey: 'navReports',
    section: 'sectionPlatform', route: '/reports', icon: BarChart3,
    permission: 'properties.moderate',
  },
  {
    id: 'properties', component: PropertyRoutes, labelKey: 'navProperties',
    section: 'sectionOperations', route: '/properties', icon: Building2,
    permission: 'properties.moderate',
  },
  {
    id: 'posts', component: PostRoutes, labelKey: 'navPosts',
    section: 'sectionOperations', route: '/posts', icon: Megaphone,
    permission: 'offers.moderate',
  },
  {
    id: 'postReports', component: PostReportsView, labelKey: 'navPostReports',
    section: 'sectionOperations', route: '/post-reports', icon: Flag,
    permission: 'reports.read',
  },
  {
    id: 'plans', component: PlanRoutes, labelKey: 'navPlans',
    section: 'sectionOperations', route: '/plans', icon: Layers,
    permission: 'plans.manage',
  },
  {
    id: 'planPayments', component: PlanPaymentRoutes, labelKey: 'navPlanPayments',
    section: 'sectionOperations', route: '/plan-payments', icon: Banknote,
    permission: 'plans.approve',
  },
  {
    id: 'assistantCredits', component: AssistantCreditRoutes, labelKey: 'navAssistantCredits',
    section: 'sectionOperations', route: '/assistant-credits', icon: Coins,
    permission: 'plans.approve',
  },
  {
    id: 'assistantPricing', component: AssistantPricingView, labelKey: 'navAssistantPricing',
    section: 'sectionOperations', route: '/assistant-pricing', icon: Tag,
    permission: 'plans.manage',
  },
  {
    id: 'assistantConsumption', component: AssistantConsumptionRoutes, labelKey: 'navAssistantConsumption',
    section: 'sectionOperations', route: '/assistant-consumption', icon: Activity,
    permission: 'agent.consumption.read',
  },
  {
    id: 'applications',
    component: ApplicationRoutes,
    labelKey: 'navApplications',
    section: 'sectionOperations',
    route: '/applications',
    icon: ClipboardList,
    permission: 'owners.review_applications',
  },
  {
    id: 'users', component: UserRoutes, labelKey: 'navUsers',
    section: 'sectionOperations', route: '/users', icon: UserCog,
    permission: 'users.manage',
  },
  {
    id: 'owners',
    component: OwnerRoutes,
    labelKey: 'navOwners',
    section: 'sectionOperations',
    route: '/owners',
    icon: Building2,
    permission: 'owners.review_applications',
  },
  {
    id: 'textPages', component: TextPagesView, labelKey: 'navTextPages',
    section: 'sectionOperations', route: '/text-pages', icon: FileText,
    permission: 'pages.write',
  },
  {
    id: 'agreements', component: AgreementsView, labelKey: 'navAgreements',
    section: 'sectionOperations', route: '/agreements', icon: ScrollText,
    permission: 'owners.review_applications',
  },
  {
    id: 'guests', requires: 'stays',
    component: GuestRoutes,
    labelKey: 'navGuests',
    section: 'sectionOperations',
    route: '/guests',
    icon: Users,
    permission: 'properties.moderate',
  },
  {
    id: 'calendar', requires: 'stays', component: CalendarView, labelKey: 'navCalendar',
    section: 'sectionOperations', route: '/calendar', icon: CalendarDays,
    permission: 'properties.moderate',
  },
  {
    id: 'reservations', requires: 'stays', component: ReservationRoutes, labelKey: 'navReservations',
    section: 'sectionOperations', route: '/reservations', icon: CalendarDays,
    permission: 'properties.moderate',
  },
  {
    id: 'tasks', requires: 'stays', component: TaskRoutes, labelKey: 'navTasks',
    section: 'sectionOperations', route: '/tasks', icon: ListChecks,
    permission: 'properties.moderate',
  },
  {
    id: 'credits', requires: 'stays', component: CreditRoutes, labelKey: 'navCredits',
    section: 'sectionOperations', route: '/credits', icon: Wallet,
    permission: 'properties.moderate',
  },
  {
    id: 'settlements', requires: 'stays', component: SettlementRoutes, labelKey: 'navSettlements',
    section: 'sectionOperations', route: '/settlements', icon: ReceiptText,
    permission: 'billing.settlements',
  },
  {
    id: 'amenities', component: AmenitiesView, labelKey: 'navAmenities',
    section: 'sectionOperations', route: '/amenities', icon: Tags,
    permission: 'properties.moderate',
  },
  {
    id: 'catalog', component: CatalogView, labelKey: 'navCatalog',
    section: 'sectionOperations', route: '/catalog', icon: LayoutTemplate,
    permission: 'properties.moderate',
  },
  {
    id: 'categories', component: CategoryRoutes, labelKey: 'navCategories',
    section: 'sectionOperations', route: '/categories', icon: Network,
    permission: 'categories.read',
  },
  {
    id: 'attributeDefinitions', component: AttributeDefinitionsView, labelKey: 'navAttributes',
    section: 'sectionOperations', route: '/attributes', icon: SlidersHorizontal,
    permission: 'categories.read',
  },
  {
    id: 'attributeGroups', component: AttributeGroupsView, labelKey: 'navAttributeGroups',
    section: 'sectionOperations', route: '/attribute-groups', icon: Group,
    permission: 'categories.read',
  },
  {
    id: 'optionSets', component: OptionSetRoutes, labelKey: 'navOptionSets',
    section: 'sectionOperations', route: '/option-sets', icon: ListTree,
    permission: 'categories.read',
  },
  {
    id: 'locations', component: LocationsView, labelKey: 'navLocations',
    section: 'sectionOperations', route: '/locations', icon: MapPin,
    permission: 'locations.write',
  },
  {
    id: 'propertyTypes', component: PropertyTypesView, labelKey: 'navPropertyTypes',
    section: 'sectionOperations', route: '/property-types', icon: Home,
    permission: 'properties.moderate',
  },
  {
    id: 'documentTypes', component: DocumentTypesView, labelKey: 'navDocumentTypes',
    section: 'sectionOperations', route: '/property-document-types', icon: FileText,
    permission: 'properties.moderate',
  },
  {
    id: 'reportReasons', component: ReportReasonsView, labelKey: 'navReportReasons',
    section: 'sectionOperations', route: '/report-reasons', icon: Siren,
    permission: 'trust.manage',
  },
  {
    id: 'moderationSettings', component: ModerationSettingsView, labelKey: 'navModerationSettings',
    section: 'sectionOperations', route: '/moderation-settings', icon: Gauge,
    permission: 'trust.manage',
  },
  {
    id: 'searchRanking', component: SearchRankingView, labelKey: 'navSearchRanking',
    section: 'sectionOperations', route: '/search-ranking', icon: TrendingUp,
    permission: 'promotions.write',
  },
  {
    id: 'sellerTrust', component: TrustRoutes, labelKey: 'navSellerTrust',
    section: 'sectionOperations', route: '/seller-trust', icon: UserCheck,
    permission: 'trust.manage',
  },
  {
    id: 'reviews', requires: 'stays', component: ReviewRoutes, labelKey: 'navReviews',
    section: 'sectionOperations', route: '/reviews', icon: Star,
    permission: 'reviews.moderate',
  },
  {
    id: 'cases', requires: 'stays', component: CaseRoutes, labelKey: 'navCases',
    section: 'sectionOperations', route: '/cases', icon: FolderOpen,
    permission: 'properties.moderate',
  },
  {
    id: 'listings', component: ListingReviewsView, labelKey: 'navListings',
    section: 'sectionOperations', route: '/listings', icon: FileCheck2,
    permission: 'properties.moderate',
  },
  {
    id: 'claims', requires: 'stays', component: ClaimRoutes, labelKey: 'navClaims',
    section: 'sectionOperations', route: '/claims', icon: ShieldAlert,
    permission: 'properties.moderate',
  },
  {
    id: 'chat', component: ChatRoutes, labelKey: 'navChat',
    section: 'sectionOperations', route: '/messages', icon: MessageSquare,
    permission: 'chat.support',
  },
  {
    id: 'chatReports', component: ChatReportRoutes, labelKey: 'navChatReports',
    section: 'sectionOperations', route: '/message-reports', icon: Flag,
    permission: 'chat.support',
  },
  {
    id: 'trash', component: TrashView, labelKey: 'navTrash',
    section: 'sectionOperations', route: '/trash', icon: Trash2,
    permission: 'data.trash',
  },
  {
    id: 'insightsVisitors', component: VisitorsView, labelKey: 'navInsightsVisitors',
    section: 'sectionOperations', route: '/insights/visitors', icon: MonitorSmartphone,
    permission: 'analytics.read',
  },
  {
    id: 'insightsLive', component: LiveView, labelKey: 'navInsightsLive',
    section: 'sectionOperations', route: '/insights/live', icon: Radio,
    permission: 'analytics.read',
  },
  {
    id: 'insightsSearch', component: SearchInsightsView, labelKey: 'navInsightsSearch',
    section: 'sectionOperations', route: '/insights/search', icon: Search,
    permission: 'analytics.read',
  },
  {
    id: 'insightsFavourites', component: FavouritesInsightsView, labelKey: 'navInsightsFavourites',
    section: 'sectionOperations', route: '/insights/favourites', icon: Heart,
    permission: 'analytics.read',
  },
  {
    id: 'dataCleanup', component: DataCleanupView, labelKey: 'navDataCleanup',
    section: 'sectionOperations', route: '/data-cleanup', icon: Eraser,
    permission: 'data.purge',
  },
  {
    id: 'notifications', component: NotificationsView, labelKey: 'navNotifications',
    section: 'sectionOperations', route: '/notifications', icon: Bell,
  },
];
