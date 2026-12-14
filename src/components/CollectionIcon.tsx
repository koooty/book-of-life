import type { LucideProps } from 'lucide-react'
import { LibraryBig } from 'lucide-react'
import { collectionIcons } from '../game/collectionIcons'

interface Props extends LucideProps {
  icon: string
}

export default function CollectionIcon({
  icon,
  ...props
}: Props) {
  const Icon =
    collectionIcons[icon as keyof typeof collectionIcons]
    ?? LibraryBig

  return <Icon {...props} />
}