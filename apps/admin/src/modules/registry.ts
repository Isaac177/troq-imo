import { BarChart3, Bell, Building2, ClipboardList, FileCheck2, FolderOpen, LayoutDashboard, LayoutTemplate, ListChecks, ReceiptText, ScrollText, ShieldAlert, Star, Tags, Users, Wallet, CalendarDays } from 'lucide-react';
import ReportsView from '@/views/reports/ReportsView';
import DashboardView from '@/views/dashboard/DashboardView';
import ApplicationsView from '@/views/applications/ApplicationsView';
import OwnersView from '@/views/owners/OwnersView';
import GuestsView from '@/views/guests/GuestsView';
import ReservationsView from '@/views/reservations/ReservationsView';
import CalendarView from '@/views/calendar/CalendarView';
import ReviewsView from '@/views/reviews/ReviewsView';
import CasesView from '@/views/cases/CasesView';
import ListingReviewsView from '@/views/listings/ListingReviewsView';
import ClaimsView from '@/views/claims/ClaimsView';
import PropertiesView from '@/views/properties/PropertiesView';
import NotificationsView from '@/views/notifications/NotificationsView';
import TasksView from '@/views/tasks/TasksView';
import CreditsView from '@/views/credits/CreditsView';
import AmenitiesView from '@/views/amenities/AmenitiesView';
import CatalogView from '@/views/catalog/CatalogView';
import AgreementsView from '@/views/agreements/AgreementsView';
import SettlementsView from '@/views/settlements/SettlementsView';
import type { ModuleDefinition } from '@/types/modules/module';

export const moduleRegistry: ModuleDefinition[] = [
  {
    id: 'dashboard',
    component: DashboardView,
    labelKey: 'navDashboard',
    section: 'sectionPlatform',
    route: '/',
    icon: LayoutDashboard,
    permission: 'properties.moderate',
  },
  {
    id: 'reports', component: ReportsView, labelKey: 'navReports',
    section: 'sectionPlatform', route: '/reports', icon: BarChart3,
    permission: 'properties.moderate',
  },
  {
    id: 'applications',
    component: ApplicationsView,
    labelKey: 'navApplications',
    section: 'sectionOperations',
    route: '/applications',
    icon: ClipboardList,
    permission: 'owners.review_applications',
  },
  {
    id: 'owners',
    component: OwnersView,
    labelKey: 'navOwners',
    section: 'sectionOperations',
    route: '/owners',
    icon: Building2,
    permission: 'owners.review_applications',
  },
  {
    id: 'agreements', component: AgreementsView, labelKey: 'navAgreements',
    section: 'sectionOperations', route: '/agreements', icon: ScrollText,
    permission: 'owners.review_applications',
  },
  {
    id: 'guests',
    component: GuestsView,
    labelKey: 'navGuests',
    section: 'sectionOperations',
    route: '/guests',
    icon: Users,
    permission: 'properties.moderate',
  },
  {
    id: 'calendar', component: CalendarView, labelKey: 'navCalendar',
    section: 'sectionOperations', route: '/calendar', icon: CalendarDays,
    permission: 'properties.moderate',
  },
  {
    id: 'reservations', component: ReservationsView, labelKey: 'navReservations',
    section: 'sectionOperations', route: '/reservations', icon: CalendarDays,
    permission: 'properties.moderate',
  },
  {
    id: 'tasks', component: TasksView, labelKey: 'navTasks',
    section: 'sectionOperations', route: '/tasks', icon: ListChecks,
    permission: 'properties.moderate',
  },
  {
    id: 'credits', component: CreditsView, labelKey: 'navCredits',
    section: 'sectionOperations', route: '/credits', icon: Wallet,
    permission: 'properties.moderate',
  },
  {
    id: 'settlements', component: SettlementsView, labelKey: 'navSettlements',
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
    id: 'reviews', component: ReviewsView, labelKey: 'navReviews',
    section: 'sectionOperations', route: '/reviews', icon: Star,
    permission: 'reviews.moderate',
  },
  {
    id: 'cases', component: CasesView, labelKey: 'navCases',
    section: 'sectionOperations', route: '/cases', icon: FolderOpen,
    permission: 'properties.moderate',
  },
  {
    id: 'listings', component: ListingReviewsView, labelKey: 'navListings',
    section: 'sectionOperations', route: '/listings', icon: FileCheck2,
    permission: 'properties.moderate',
  },
  {
    id: 'claims', component: ClaimsView, labelKey: 'navClaims',
    section: 'sectionOperations', route: '/claims', icon: ShieldAlert,
    permission: 'properties.moderate',
  },
  {
    id: 'properties', component: PropertiesView, labelKey: 'navProperties',
    section: 'sectionOperations', route: '/properties', icon: Building2,
    permission: 'properties.moderate',
  },
  {
    id: 'notifications', component: NotificationsView, labelKey: 'navNotifications',
    section: 'sectionOperations', route: '/notifications', icon: Bell,
  },
];
