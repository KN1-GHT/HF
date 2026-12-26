import {
  Briefcase,
  Dumbbell,
  Flame,
  Flower,
  Footprints,
  Gem,
  Heart,
  Leaf,
  Moon,
  Mountain,
  PartyPopper,
  Plane,
  Snowflake,
  Sun,
  Sunrise,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { WearId } from '../data/catalogDetails';
import type { FamilyOccasion } from '../data/families';

export const WEAR_ICONS: Record<WearId, LucideIcon> = {
  spring: Flower,
  summer: Sun,
  fall: Leaf,
  winter: Snowflake,
  day: Sunrise,
  night: Moon,
};

export const OCCASION_ICONS: Record<FamilyOccasion['kind'], LucideIcon> = {
  morning: Sunrise,
  day: Sun,
  evening: Moon,
  office: Briefcase,
  travel: Plane,
  gym: Dumbbell,
  dinner: Utensils,
  wedding: Gem,
  date: Heart,
  celebration: PartyPopper,
  festival: Flame,
  walk: Footprints,
  weekend: Mountain,
};
