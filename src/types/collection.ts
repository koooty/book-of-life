export interface Collection {
  id: string
  name: string
  description: string
  icon: string
  color: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface CollectionItem {
  id: string
  experienceId: string
  collectionId: string
  name: string
  date: string
  description: string
  rating: number
  favorite: boolean
  tags: string[]
  imageId?: string
  customFields: Record<string, string>
  createdAt: string
  updatedAt: string
}