import {
  Armchair, Baby, BedDouble, Bike, BrickWall, Briefcase, BriefcaseBusiness, Building, Building2, Bus, Camera,
  Car, CarTaxiFront, CircleDot, CircleParking, Code, Cog, CookingPot, Cpu, Disc3, DoorClosed, DoorOpen,
  Droplets, Fan, FileUser, Filter, Flower2, Footprints, Gamepad2, GraduationCap, Hammer, HardHat, Headphones,
  HeartPulse, Hotel, House, KeyRound, Lamp, LandPlot, Laptop, Microwave, Monitor, Mouse, PartyPopper, Phone,
  Radio, Refrigerator, Router, Scale, Scissors, ShieldCheck, Ship, Shirt, ShoppingBag, Smartphone, Sofa,
  Sparkles, Speaker, SprayCan, Store, SunMedium, Table, Tablet, Tractor, Truck, Tv, Utensils, Warehouse,
  WashingMachine, Watch, Wrench, Zap, CalendarClock, Castle, MoonStar, Tag, LayoutGrid, Clock, Heart, MessageCircle,
  type LucideIcon,
} from 'lucide-react-native';

const icons: Record<string, LucideIcon> = {
  Armchair, Baby, BedDouble, Bike, BrickWall, Briefcase, BriefcaseBusiness, Building, Building2, Bus, Camera,
  Car, CarTaxiFront, CircleDot, CircleParking, Code, Cog, CookingPot, Cpu, Disc3, DoorClosed, DoorOpen,
  Droplets, Fan, FileUser, Filter, Flower2, Footprints, Gamepad2, GraduationCap, Hammer, HardHat, Headphones,
  HeartPulse, Hotel, House, KeyRound, Lamp, LandPlot, Laptop, Microwave, Monitor, Mouse, PartyPopper, Phone,
  Radio, Refrigerator, Router, Scale, Scissors, ShieldCheck, Ship, Shirt, ShoppingBag, Smartphone, Sofa,
  Sparkles, Speaker, SprayCan, Store, SunMedium, Table, Tablet, Tractor, Truck, Tv, Utensils, Warehouse,
  WashingMachine, Watch, Wrench, Zap, CalendarClock, Castle, MoonStar, Tag, LayoutGrid, Clock, Heart, MessageCircle,
};

export const iconByName = (name: string): LucideIcon => icons[name] ?? Tag;
