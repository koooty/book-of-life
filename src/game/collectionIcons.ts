import {
  CookingPot,
  Film,
  BookOpen,
  Map,
  Gamepad2,
  Music,
  Utensils,
  Sparkles,
  LibraryBig,
} from 'lucide-react'

export const collectionIcons = {
  cooking: CookingPot,
  film: Film,
  book: BookOpen,
  map: Map,
  game: Gamepad2,
  music: Music,
  food: Utensils,
  sparkles: Sparkles,
  default: LibraryBig,
}

export function getCollectionIcon(icon: string) {
  return collectionIcons[
    icon as keyof typeof collectionIcons
  ] ?? LibraryBig
}