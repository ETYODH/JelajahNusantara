import {
  BookOpen,
  Compass,
  Drum,
  Flame,
  Hand,
  Home,
  Landmark,
  Leaf,
  Music4,
  Palette,
  ScrollText,
  Ship,
  Shirt,
  Sparkles,
  Theater,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  "Alat Musik": Drum,
  Musik: Music4,
  Kerajinan: Hand,
  Kesenian: Palette,
  Kuliner: UtensilsCrossed,
  "Pakaian Adat": Shirt,
  "Rumah Adat": Home,
  Sastra: BookOpen,
  Tarian: Sparkles,
  Teater: Theater,
  Tradisi: Flame,
  "Upacara Adat": ScrollText,
  Transportasi: Ship,
  "Warisan Alam": Leaf,
  "Warisan Budaya": Landmark,
};

export function categoryIcon(kategori: string): LucideIcon {
  return icons[kategori] ?? Compass;
}
