import { Flower, Leaf, Moon, Snowflake, Sun, Sunrise, type LucideIcon } from 'lucide-react';
import type { WearId } from '../data/catalogDetails';

export const WEAR_ICONS: Record<WearId, LucideIcon> = {
  spring: Flower,
  summer: Sun,
  fall: Leaf,
  winter: Snowflake,
  day: Sunrise,
  night: Moon,
};
