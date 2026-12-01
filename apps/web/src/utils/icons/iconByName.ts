import { BedDouble, Building2, CalendarClock, Castle, DoorOpen, Hotel, House, LandPlot, MoonStar, Tag, type LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = { BedDouble, Building2, CalendarClock, Castle, DoorOpen, Hotel, House, LandPlot, MoonStar, Tag };

export const iconByName = (name: string): LucideIcon => icons[name] ?? House;
