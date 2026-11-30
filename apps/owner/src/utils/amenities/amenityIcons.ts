import {
  Accessibility, Anchor, Apple, Armchair, Baby, Banana, Bath, BatteryCharging, Bed, BedDouble,
  BedSingle, Beef, Beer, Bell, BellRing, Bike, Binoculars, Blinds, Book, BriefcaseMedical,
  Brush, Bug, Building2, Bus, Camera, Candy, Car, Carrot, Castle, Cat,
  Cctv, Check, Cigarette, CigaretteOff, CircleParking, Clock, Cloud, Coffee, Compass, ConciergeBell,
  Cookie, CookingPot, CreditCard, Croissant, Crown, Dog, DoorClosed, DoorOpen, Droplet, Droplets,
  Drumstick, Dumbbell, Ear, Egg, EggFried, Eye, Fan, Fence, Fingerprint, FireExtinguisher,
  Fish, Flame, Flower2, Footprints, Fullscreen, Gamepad2, Gem, Gift, GlassWater, Globe,
  Grape, Hammer, Handshake, Heart, HeartPulse, Heater, House, IceCream, Key, KeyRound,
  Lamp, Laptop, Layers, Leaf, Library, Lightbulb, Lock, Lollipop, Luggage, Mailbox,
  MapPin, Mic, Microwave, Milk, Moon, Mountain, Music, Newspaper, Paintbrush, PawPrint,
  Phone, Pill, Pizza, Plane, Plug, PlugZap, Popcorn, Presentation, Printer, Puzzle,
  Radio, Rainbow, Recycle, Refrigerator, Rocket, Router, Sailboat, Salad, Sandwich, Satellite,
  ScanFace, Scissors, Shield, ShieldCheck, Ship, Shirt, ShowerHead, Siren, Smile, Snowflake,
  Sofa, Soup, Sparkle, Sparkles, Speaker, SprayCan, Sprout, Star, Stethoscope, Store,
  Sun, Sunrise, Sunset, Syringe, Tag, Tent, Thermometer, ThumbsUp, Ticket, Tickets,
  Toilet, Train, TreePalm, Trees, Tv, Umbrella, Users, Utensils, UtensilsCrossed, Wallet,
  Warehouse, WashingMachine, Waves, Wheat, Wifi, Wind, Wine, Wrench, Zap,
  type LucideIcon,
} from 'lucide-react';

export const amenityIcons: Record<string, LucideIcon> = {
  Accessibility, Anchor, Apple, Armchair, Baby, Banana, Bath, BatteryCharging, Bed, BedDouble,
  BedSingle, Beef, Beer, Bell, BellRing, Bike, Binoculars, Blinds, Book, BriefcaseMedical,
  Brush, Bug, Building2, Bus, Camera, Candy, Car, Carrot, Castle, Cat,
  Cctv, Check, Cigarette, CigaretteOff, CircleParking, Clock, Cloud, Coffee, Compass, ConciergeBell,
  Cookie, CookingPot, CreditCard, Croissant, Crown, Dog, DoorClosed, DoorOpen, Droplet, Droplets,
  Drumstick, Dumbbell, Ear, Egg, EggFried, Eye, Fan, Fence, Fingerprint, FireExtinguisher,
  Fish, Flame, Flower2, Footprints, Fullscreen, Gamepad2, Gem, Gift, GlassWater, Globe,
  Grape, Hammer, Handshake, Heart, HeartPulse, Heater, House, IceCream, Key, KeyRound,
  Lamp, Laptop, Layers, Leaf, Library, Lightbulb, Lock, Lollipop, Luggage, Mailbox,
  MapPin, Mic, Microwave, Milk, Moon, Mountain, Music, Newspaper, Paintbrush, PawPrint,
  Phone, Pill, Pizza, Plane, Plug, PlugZap, Popcorn, Presentation, Printer, Puzzle,
  Radio, Rainbow, Recycle, Refrigerator, Rocket, Router, Sailboat, Salad, Sandwich, Satellite,
  ScanFace, Scissors, Shield, ShieldCheck, Ship, Shirt, ShowerHead, Siren, Smile, Snowflake,
  Sofa, Soup, Sparkle, Sparkles, Speaker, SprayCan, Sprout, Star, Stethoscope, Store,
  Sun, Sunrise, Sunset, Syringe, Tag, Tent, Thermometer, ThumbsUp, Ticket, Tickets,
  Toilet, Train, TreePalm, Trees, Tv, Umbrella, Users, Utensils, UtensilsCrossed, Wallet,
  Warehouse, WashingMachine, Waves, Wheat, Wifi, Wind, Wine, Wrench, Zap,
};

export const amenityIconNames = Object.keys(amenityIcons);

export const amenityIcon = (name: string): LucideIcon => amenityIcons[name] ?? Sparkles;
